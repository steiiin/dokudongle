#!/usr/bin/env python3
"""Reproducible, offline de-DE medical profile of LingoTweaker 0.2.8 (Python stdlib only)."""
import argparse
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import struct
import sys
from xml.parsers import expat
import zipfile

ROOT = Path(__file__).resolve().parents[1]
VERSION = "0.2.8"
SOURCE_SHA = "25f6618e45a0bce2686e7bd96a1e0097f0a61c6a33e838d604780cc84f8e131c"
DATA = ROOT / "node_modules/lingotweaker-data-de"
WASM = ROOT / "node_modules/lingotweaker-wasm"
OUT = ROOT / "public/proofreading"
MEDICAL = ROOT / "src/assets/dictionaries/medical.de.dic"
FORMS = ROOT / "src/assets/dictionaries/medical-forms.json"
AFF = ROOT / "node_modules/dictionary-de/index.aff"
SUFFIXES = {"S": "s", "T": "es", "E": "e", "P": "en", "N": "n"}
CATEGORIES = {"STYLE", "REDUNDANCY", "CORRESPONDENCE", "APRIL", "WIKIPEDIA"}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def json_bytes(value):
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2) + "\n").encode()


def compress(data):
    buffer = io.BytesIO()
    with gzip.GzipFile(fileobj=buffer, mode="wb", filename="", mtime=0, compresslevel=9) as stream:
        stream.write(data)
    return buffer.getvalue()


def read_pack(data):
    if data[:5] != b"LTPK1" or len(data) < 9:
        raise ValueError("Invalid LTPK1 header")
    count, = struct.unpack_from("<I", data, 5)
    cursor, entries = 9, []
    if count > 100_000:
        raise ValueError("Invalid pack entry count")
    for _ in range(count):
        size, = struct.unpack_from("<H", data, cursor)
        cursor += 2
        if cursor + size + 16 > len(data):
            raise ValueError("Truncated pack entry")
        name = data[cursor:cursor + size].decode("utf-8")
        cursor += size
        offset, length = struct.unpack_from("<QQ", data, cursor)
        cursor += 16
        entries.append((name, offset, length))
    result, spans = {}, []
    for name, offset, length in entries:
        if not name or name in result or name.startswith("/") or "\\" in name or ".." in name.split("/"):
            raise ValueError(f"Invalid/duplicate resource: {name}")
        if offset < cursor or offset + length > len(data):
            raise ValueError(f"Invalid resource extent: {name}")
        result[name] = data[offset:offset + length]
        if length:
            spans.append((offset, offset + length))
    spans.sort()
    if any(right[0] < left[1] for left, right in zip(spans, spans[1:])):
        raise ValueError("Overlapping pack resources")
    return result


def write_pack(resources):
    names = sorted(resources)
    encoded = [name.encode("utf-8") for name in names]
    offset = 9 + sum(2 + len(name) + 16 for name in encoded)
    index = [b"LTPK1", struct.pack("<I", len(names))]
    for name, encoded_name in zip(names, encoded):
        body = resources[name]
        index.extend((struct.pack("<H", len(encoded_name)), encoded_name,
                      struct.pack("<QQ", offset, len(body))))
        offset += len(body)
    return b"".join(index + [resources[name] for name in names])


def tag_end(data, start):
    quote = None
    for pos in range(start, len(data)):
        char = data[pos]
        if quote is not None:
            if char == quote:
                quote = None
        elif char in (34, 39):
            quote = char
        elif char == 62:
            return pos + 1
    raise ValueError("Unterminated XML tag")


def prune_rules(data):
    """Expat selects nodes; delete original byte ranges, preserving DTD/entity spelling."""
    parser = expat.ParserCreate()
    parser.SetParamEntityParsing(expat.XML_PARAM_ENTITY_PARSING_NEVER)
    parser.ExternalEntityRefHandler = lambda *_: 1
    parser.DefaultHandler = lambda _: None
    stack, removals, counts = [], [], {}

    def start(name, attrs):
        local = name.rsplit(":", 1)[-1]
        selected = local in {"category", "rulegroup", "rule"} and (
            attrs.get("type", "").lower() == "style"
            or "picky" in re.split(r"[\s,;]+", attrs.get("tags", "").lower())
            or (local == "category" and attrs.get("id", "").upper() in CATEGORIES))
        offset = parser.CurrentByteIndex
        end = tag_end(data, offset)
        inherited = bool(stack and stack[-1][3])
        stack.append((offset, end, data[offset:end].rstrip().endswith(b"/>"),
                      inherited or selected, selected and not inherited, local))

    def end(_):
        offset, opening_end, empty, _, selected, local = stack.pop()
        if selected:
            closing_end = opening_end if empty else tag_end(data, parser.CurrentByteIndex)
            removals.append((offset, closing_end))
            counts[local] = counts.get(local, 0) + 1

    parser.StartElementHandler = start
    parser.EndElementHandler = end
    parser.Parse(data, True)
    chunks, cursor = [], 0
    for start_offset, end_offset in sorted(removals):
        chunks.append(data[cursor:start_offset])
        cursor = end_offset
    return b"".join(chunks + [data[cursor:]]), counts


def medical_forms():
    # Fail closed when somebody adds an affix requiring a more complete expander.
    rules, declared = {}, {}
    for line in AFF.read_text(encoding="utf-8-sig").splitlines():
        fields = line.split()
        if not fields or fields[0].startswith("#"):
            continue
        if fields[0] == "FLAG" and fields[1] not in {"UTF-8", "UTF8"}:
            raise ValueError("Unsupported Hunspell FLAG encoding")
        if fields[0] != "SFX" or len(fields) < 4 or fields[1] not in SUFFIXES:
            continue
        flag = fields[1]
        if len(fields) == 4:
            declared[flag] = int(fields[3])
        else:
            strip, addition, condition = fields[2:5]
            if strip != "0" or addition != SUFFIXES[flag]:
                raise ValueError(f"Unsupported medical suffix rule: {line}")
            rules.setdefault(flag, []).append((addition, re.compile(condition + "$")))
    lines = [line.strip() for line in MEDICAL.read_text(encoding="utf-8-sig").splitlines()
             if line.strip() and not line.lstrip().startswith("#")]
    if lines and lines[0].isdigit():
        expected = int(lines.pop(0))
        if expected != len(lines):
            raise ValueError("Medical dictionary entry count does not match header")
    forms = set()
    for entry in lines:
        if any(char.isspace() for char in entry) or entry.count("/") > 1:
            raise ValueError(f"Unsupported medical dictionary entry: {entry}")
        word, _, flags = entry.partition("/")
        if not word or set(flags) - SUFFIXES.keys():
            raise ValueError(f"Unsupported medical flags: {entry}")
        forms.add(word)
        for flag in flags:
            if not rules.get(flag) or declared.get(flag) != len(rules[flag]):
                raise ValueError(f"Missing/incomplete suffix rules: {flag}")
            for addition, condition in rules[flag]:
                if condition.search(word):
                    forms.add(word + addition)
    return sorted(forms, key=lambda word: (word.casefold(), word))


def excluded(name):
    return name.startswith(("de/hunspell/de_AT", "de/hunspell/de_CH")) or (
        name.startswith("de/") and Path(name).name in {"spelling-de-AT.txt", "spelling-de-CH.txt"})


def check_apk(apk):
    """Verify the assets after Android's asset merger and APK packaging ran."""
    with zipfile.ZipFile(apk) as archive:
        def read_asset(url):
            path = "assets/public/" + url
            try:
                return archive.read(path)
            except KeyError as error:
                raise ValueError(f"Missing APK asset: {path}") from error

        manifest = json.loads(read_asset("proofreading/manifest.json"))
        for key in ("pack", "wasm", "notices"):
            asset = manifest[key]
            body = read_asset(asset["url"])
            if len(body) != asset["bytes"] or sha(body) != asset["sha256"]:
                raise ValueError(f"APK asset size or SHA-256 mismatch: {asset['url']}")
            if key in ("pack", "wasm"):
                if asset["compression"] != "gzip" or body[:2] != b"\x1f\x8b":
                    raise ValueError(f"Expected gzip content in APK asset: {asset['url']}")
                raw = gzip.decompress(body)
                if len(raw) != asset["uncompressedBytes"] or sha(raw) != asset["uncompressedSha256"]:
                    raise ValueError(f"Uncompressed APK asset size or SHA-256 mismatch: {asset['url']}")


def main(command):
    pack_path = DATA / "packs/de.pack.gz"
    wasm_path = WASM / "web/lt_wasm_bg.wasm"
    inputs = [Path(__file__).resolve(), DATA / "manifest.json", pack_path, wasm_path, MEDICAL, AFF,
              DATA / "package.json", WASM / "package.json"]
    inputs += sorted((ROOT / "scripts/proofreading-licenses").glob("*"))
    contents = {path: path.read_bytes() for path in inputs if path.is_file()}
    fingerprint = hashlib.sha256()
    for path in sorted(contents):
        fingerprint.update(path.relative_to(ROOT).as_posix().encode() + b"\0")
        fingerprint.update(hashlib.sha256(contents[path]).digest())
    input_sha = fingerprint.hexdigest()
    for package in (DATA, WASM):
        if json.loads(contents[package / "package.json"])["version"] != VERSION:
            raise ValueError(f"{package.name} must be pinned to {VERSION}")
    source = json.loads(contents[DATA / "manifest.json"])
    if source["languages"]["de"]["pack"]["sha256"] != SOURCE_SHA or sha(contents[pack_path]) != SOURCE_SHA:
        raise ValueError("German source pack checksum does not match pinned release")
    manifest_path = OUT / "manifest.json"
    if manifest_path.exists():
        cached = json.loads(manifest_path.read_bytes())
        artifacts = cached.get("artifacts", [])
        if cached.get("buildInputSha256") == input_sha and artifacts and all(
            (ROOT / item["path"]).is_file() and sha((ROOT / item["path"]).read_bytes()) == item["sha256"]
            for item in artifacts):
            print("Proofreading assets are up to date.")
            return
    resources = read_pack(gzip.decompress(contents[pack_path]))
    notice_parts = [f"LingoTweaker {VERSION}\nhttps://github.com/fiduswriter/LingoTweaker/tree/v{VERSION}\n"
                    "Local profile: de-DE; medical vocabulary; style/picky rules removed.\n"
                    "Full German spelling/POS/synthesis dictionaries retained.\n"]
    for name, body in sorted(resources.items()):
        if any(part in Path(name).name.upper() for part in ("README", "COPYING", "LICENSE", "NOTICE")):
            notice_parts.append(f"\n===== {name} =====\n" + body.decode("utf-8", errors="replace"))
    for path in inputs:
        if path.parent.name == "proofreading-licenses":
            notice_parts.append(f"\n===== {path.name} =====\n" + contents[path].decode("utf-8"))
    removed = sorted(name for name in resources if excluded(name))
    for name in removed:
        del resources[name]
    counts = {}
    for name in sorted(resources):
        if "/rules/" in name and name.endswith(".xml"):
            resources[name], deleted = prune_rules(resources[name])
            for kind, count in deleted.items():
                counts[kind] = counts.get(kind, 0) + count
    forms = medical_forms()
    custom = "de/hunspell/spelling_custom.txt"
    resources[custom] = resources[custom].rstrip(b"\r\n") + (
        "\n\n# DokuDongle medical vocabulary: explicit forms, expanded from medical.de.dic\n"
        + "\n".join(forms) + "\n").encode()
    raw_pack = write_pack(resources)
    generated, artifacts = {}, []

    def artifact(stem, extension, body, raw=None):
        path = OUT / VERSION / f"{stem}.{sha(body)[:16]}.{extension}"
        generated[path] = body
        entry = {"path": path.relative_to(ROOT).as_posix(), "sha256": sha(body), "bytes": len(body)}
        artifacts.append(entry)
        public = {key: value for key, value in entry.items() if key != "path"}
        public["url"] = path.relative_to(ROOT / "public").as_posix()
        if raw is not None:
            public.update(uncompressedSha256=sha(raw), uncompressedBytes=len(raw), compression="gzip")
        return public

    manifest = {"schemaVersion": 1, "version": VERSION, "language": "de-DE", "buildInputSha256": input_sha,
                "sourcePackSha256": SOURCE_SHA, "medicalWordCount": len(forms), "excludedResources": removed,
                "prunedElements": counts, "resourceCount": len(resources)}
    # Android's asset merger decompresses *.gz and strips the extension, which
    # breaks manifest URLs. Keep gzip bytes under neutral names on all platforms.
    manifest["pack"] = artifact("de-DE-medical", "pack.bin", compress(raw_pack), raw_pack)
    manifest["wasm"] = artifact("lt_wasm_bg", "wasm.bin", compress(contents[wasm_path]), contents[wasm_path])
    manifest["notices"] = artifact("notices", "txt", "\n".join(notice_parts).encode())
    generated[FORMS] = json_bytes(forms)
    artifacts.append({"path": FORMS.relative_to(ROOT).as_posix(), "sha256": sha(generated[FORMS]), "bytes": len(generated[FORMS])})
    manifest["artifacts"] = artifacts
    generated[manifest_path] = json_bytes(manifest)
    differences = [path for path, body in generated.items() if not path.exists() or path.read_bytes() != body]
    if command == "check":
        if differences:
            raise ValueError("Assets differ; run npm run proofreading:prepare:\n" + "\n".join(str(p.relative_to(ROOT)) for p in differences))
    else:
        for path in differences:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(generated[path])
        for path in (OUT / VERSION).glob("*"):
            if path not in generated and path.is_file():
                path.unlink()
    print(f"Proofreading {command}: {len(forms)} medical forms; {len(removed)} resources excluded; {sum(counts.values())} XML elements pruned.")
    print(f"Pack: {manifest['pack']['bytes']:,} bytes gzip; WASM: {manifest['wasm']['bytes']:,} bytes gzip")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("command", choices=("prepare", "check", "check-apk"))
    cli.add_argument("apk", nargs="?", type=Path, help="Built APK to verify with check-apk")
    args = cli.parse_args()
    if (args.command == "check-apk") != (args.apk is not None):
        cli.error("check-apk requires an APK path; prepare/check do not accept one")
    try:
        if args.command == "check-apk":
            check_apk(args.apk)
            print(f"Proofreading APK check passed: {args.apk}")
        else:
            main(args.command)
    except (OSError, ValueError, KeyError, EOFError, zipfile.BadZipFile, expat.ExpatError, struct.error) as error:
        print(f"Proofreading build failed: {error}", file=sys.stderr)
        sys.exit(1)
