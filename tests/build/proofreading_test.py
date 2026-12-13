import gzip
import importlib.util
import io
from pathlib import Path
import unittest
import zipfile

spec = importlib.util.spec_from_file_location('proofreading', Path(__file__).parents[2] / 'scripts/proofreading.py')
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)


class ProofreadingBuildTests(unittest.TestCase):
    def test_round_trip_and_reproducibility(self):
        resources = {'de/a': b'abc', 'de/b': 'Ä'.encode(), 'de/empty': b''}
        packed = build.write_pack(resources)
        self.assertEqual(build.read_pack(packed), resources)
        self.assertEqual(packed, build.write_pack(dict(reversed(list(resources.items())))))
        self.assertEqual(build.compress(packed), build.compress(packed))
        self.assertEqual(gzip.decompress(build.compress(packed)), packed)
        with self.assertRaises(ValueError):
            build.read_pack(packed[:-1])

    def test_pruning_preserves_entities_and_required_rules(self):
        original = b'<!DOCTYPE rules [<!ENTITY example "Beispiel">]><rules><category id="GRAMMAR"><rule id="yes">&example;</rule><rule id="no" tags="picky"><example>wrong</example></rule><rulegroup id="style" type="style"><rule/></rulegroup></category><category id="STYLE"><rule/></category></rules>'
        result, counts = build.prune_rules(original)
        self.assertIn(b'<!DOCTYPE rules', result)
        self.assertIn(b'<rule id="yes">&example;</rule>', result)
        self.assertNotIn(b'wrong', result)
        self.assertNotIn(b'id="STYLE"', result)
        self.assertEqual(sum(counts.values()), 3)

    def test_medical_affixes_are_expanded_not_reinterpreted_as_lt_flags(self):
        words = build.medical_forms()
        for word in ['Leberzirrhose', 'Leberzirrhosen', 'Schienung', 'Schienungen', 'Schmerzen', 'Tremor', 'Reflux']:
            self.assertIn(word, words)
        self.assertFalse(any('/' in word for word in words))

    def test_keeps_german_vocabulary_and_synthesis(self):
        self.assertTrue(build.excluded('de/hunspell/de_AT.dict'))
        self.assertTrue(build.excluded('de/hunspell/de_CH.aff'))
        self.assertFalse(build.excluded('de/hunspell/de_DE.dic'))
        self.assertFalse(build.excluded('de/dictionaries/german_synth.dict'))


class ProofreadingApkTests(unittest.TestCase):
    def setUp(self):
        self.manifest = {'schemaVersion': 1, 'version': build.VERSION, 'language': 'de-DE'}
        self.files = {}
        self.raw = {'pack': build.write_pack({'de/test': b'example'}), 'wasm': b'\x00asm\x01\x00\x00\x00'}
        for key in ('pack', 'wasm', 'notices'):
            raw = self.raw.get(key, b'License notices')
            body = build.compress(raw) if key in self.raw else raw
            extension = f'{key}.bin' if key in self.raw else 'txt'
            url = f'proofreading/{build.VERSION}/{key}.{build.sha(body)[:16]}.{extension}'
            asset = {'url': url, 'bytes': len(body), 'sha256': build.sha(body)}
            if key in self.raw:
                asset.update(compression='gzip', uncompressedBytes=len(raw), uncompressedSha256=build.sha(raw))
            self.manifest[key] = asset
            self.files['assets/public/' + url] = body

    def apk(self):
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
            archive.writestr('assets/public/proofreading/manifest.json', build.json_bytes(self.manifest))
            for path, body in self.files.items():
                archive.writestr(path, body)
        buffer.seek(0)
        return buffer

    def test_packaged_assets_match_manifest_and_keep_gzip_content(self):
        build.check_apk(self.apk())

    def test_rejects_android_gzip_renaming_regression(self):
        for key in self.raw:
            asset = self.manifest[key]
            old_path = 'assets/public/' + asset['url']
            asset['url'] = asset['url'].removesuffix('.bin') + '.gz'
            del self.files[old_path]
            self.files['assets/public/' + asset['url'].removesuffix('.gz')] = self.raw[key]
        with self.assertRaisesRegex(ValueError, 'Missing APK asset: .*pack.gz'):
            build.check_apk(self.apk())

    def test_requires_every_referenced_asset(self):
        for key in ('pack', 'wasm', 'notices'):
            with self.subTest(asset=key):
                path = 'assets/public/' + self.manifest[key]['url']
                body = self.files.pop(path)
                with self.assertRaisesRegex(ValueError, 'Missing APK asset'):
                    build.check_apk(self.apk())
                self.files[path] = body

    def test_rejects_uncompressed_content_even_with_matching_file_checksum(self):
        for key, raw in self.raw.items():
            with self.subTest(asset=key):
                asset = self.manifest[key]
                path = 'assets/public/' + asset['url']
                body = self.files[path]
                self.files[path] = raw
                asset.update(bytes=len(raw), sha256=build.sha(raw))
                with self.assertRaisesRegex(ValueError, 'Expected gzip content'):
                    build.check_apk(self.apk())
                self.files[path] = body
                asset.update(bytes=len(body), sha256=build.sha(body))

    def test_checks_packaged_sizes_and_checksums(self):
        for key in ('pack', 'wasm', 'notices'):
            for field, invalid in [('bytes', 0), ('sha256', '0' * 64)]:
                with self.subTest(asset=key, field=field):
                    asset = self.manifest[key]
                    original = asset[field]
                    asset[field] = invalid
                    with self.assertRaisesRegex(ValueError, 'APK asset size or SHA-256 mismatch'):
                        build.check_apk(self.apk())
                    asset[field] = original

    def test_checks_uncompressed_sizes_and_checksums(self):
        for key in self.raw:
            for field, invalid in [('uncompressedBytes', 0), ('uncompressedSha256', '0' * 64)]:
                with self.subTest(asset=key, field=field):
                    asset = self.manifest[key]
                    original = asset[field]
                    asset[field] = invalid
                    with self.assertRaisesRegex(ValueError, 'Uncompressed APK asset size or SHA-256 mismatch'):
                        build.check_apk(self.apk())
                    asset[field] = original


if __name__ == '__main__':
    unittest.main()
