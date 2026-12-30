# DokuDongle

Ionic-/Vue-App mit Android-Anbindung zur Dokumentation und Übertragung an einen Bluetooth-USB-Dongle.

## Verzeichnisübersicht

| Verzeichnis | Inhalt |
| --- | --- |
| `src/` | App-Code; Komponenten nach Aufgabe, Ansichten nach Dokumentation und Einstellungen gruppiert |
| `src/assets/` | Beim Build eingebundene Wörterbücher und Textassistenz-Vorgaben |
| `hardware/keyboard-case/` | CAD-Quelle des Dongle-Gehäuses |
| `hardware/keyboard-sender/` | XIAO- und Arduino-Firmware, Bootloader und Hardware-Anleitungen |
| `resources/` | Logo und Splashscreen als Vorlagen für die native Asset-Erzeugung |
| `public/firmware/` | Mit der App ausgeliefertes Firmware-Paket und Laufzeitmanifest |
| `android/` | Natives Capacitor-Projekt und Android-Plugins |
| `scripts/` | Firmware-Build und Dongle-Initialisierung |
| `tests/` | Unit-, Browser-, Build- und Firmwaretests |

`firmware-version.json` hält den Build-Stand fest; `public/firmware/manifest.json` ist dessen ausgelieferte Kopie. Beide werden durch das Firmware-Skript gemeinsam gepflegt. Generierte Webdateien liegen in `dist/`; Browser-Testausgaben werden nicht versioniert.

## Entwicklung

Node.js 22 oder neuer verwenden und Abhängigkeiten mit `npm ci` installieren.

```sh
npm run dev
npm run typecheck
npm run lint
npm run test:unit -- --run
npm run test:firmware-build
npm run test:dongle-init
python3 tests/firmware/test_xiao_config.py
```

Für `npm run test:e2e` muss der Entwicklungsserver unter `http://localhost:5173` laufen. Cypress prüft auch die HTML-Testseiten unter `tests/e2e/fixtures/`. Der Python-Firmwaretest benötigt zusätzlich `g++`.

## Firmware und Android

Toolchain, Vorbereitung und Geräteinitialisierung sind in der [Firmware-Anleitung](hardware/keyboard-sender/README.md) beschrieben. Firmware wird offline mit der App ausgeliefert. Der Android-Build benötigt ein vollständiges JDK 21; dafür kann `JAVA_HOME` auf die mit Android Studio gelieferte JBR zeigen. Eine reine Java-Laufzeit ohne `javac` genügt nicht.

```sh
npm run firmware:prepare
npm run firmware:check
npm run build
npx cap sync android
cd android
./gradlew assembleDebug testDebugUnitTest
cd ..
npm run test:proofreading-apk -- android/app/build/outputs/apk/debug/app-debug.apk
```

`firmware:prepare` aktualisiert Paket und Manifeste zusammen. Auch Änderungen an den Quellpfaden oder am Build-Skript ändern den Fingerprint und können eine neue Firmware-Version auslösen. Pakete und Prüfsummen nicht manuell anpassen.

Grafikvorlagen in `resources/` werden mit `npx capacitor-assets generate --android` verarbeitet. Sie gehören nicht in `public/`, da dort Dateien unverändert mit der App ausgeliefert werden.

## Schnelle Traumauntersuchung (STU)

Bei aktivem Trauma-Flavor steht die STU zwischen C und D. Sieben Regionsmodale erfassen die Untersuchungsbefunde nach Berliner SOP A 17 und U 02 (Freigabe 24.10.2025; [Handbuch 2026](https://www.berliner-feuerwehr.de/fileadmin/bfw/dokumente/Publikationen/Rettungsdienst/Medizinische_Handlungsanweisungen_Berliner_Notfallrettung_2026.pdf#page=128)). Das Kopfmodal enthält ausschließlich Untersuchungsbefunde: Ohren links/rechts, eine gemeinsame Nasenauswahl, Hämatom-Chips und Schädeldeformität/Stufenbildung. Die SHT-Anamnese und -Bewertung stehen in der direkt sichtbaren Karte „Kopf“ unter SAMPLER → Symptome vor „Wirbelsäule“. Beide Bereiche sind nur im Trauma-Modus verfügbar. Die Kopfkarte enthält „Hinweis auf Kopftrauma?“, Kopfschmerzen mit Quickie-Zugang und Wundbereich-Auswahl, initiale Bewusstlosigkeit, Amnesie und bei nonverbalen Patienten Anisokorie. Ihre Eingaben verändern weder den Untersuchungsstatus noch die Zusammenfassung der STU. Der Gruppentrenner „SHT“ erscheint bei plausibler Verletzung vor den zusätzlichen Abfragen. Blut oder Liquor an Ohren/Nase, periorbitale Hämatome und Schädeldeformität machen die Verletzung weiterhin implizit plausibel: Der manuelle Toggle in der Kopfkarte wird ausgeblendet und die SHT-Abfragen bleiben zugänglich. Beim Zurücknehmen der Befunde erscheint der Toggle mit seiner vorherigen Einstellung wieder. Explizite SHT-Negativbefunde werden im Kopftext unter SAMPLER ausgegeben; gespeicherte Negativkennzeichen aus der STU werden beim Laden übernommen, ohne neue Werte zu überschreiben. „Schädeldeformität/Stufenbildung“ ist als normaler Toggle immer direkt bedienbar. „Hinweis auf Kopftrauma?“ und „Kopfschmerzen?“ verwenden die bestehenden grauen Aktivierungszeilen mit Toggle im aktiven Zustand. Kopfschmerzen werden bei einem manuellen oder impliziten Hinweis auf Kopftrauma in der Kopfkarte erfasst, ansonsten regulär unter D. Angaben und Quickie-Details bleiben beim Wechsel erhalten. Bei aktiven Kopfschmerzen schaltet „Schmerzen nur im Wundbereich“ den gleichnamigen Quickie-Chip; bei ausgewähltem „Gesamter Kopf“ entfällt dieser Toggle. „Initial bewusstlos?“ verwendet einen normalen Toggle. Verletzungen werden in SAMPLER unter Symptome als direkt sichtbare Liste geführt. „Verletzungen hinzufügen“ öffnet den Eingabedialog; vorhandene Einträge lassen sich dort bearbeiten oder entfernen. In der STU gibt es keine Verletzungsdialoge mehr. Bei einem Kopftrauma-Hinweis erscheinen die Beispielchips „Hämatom“ und „KoPlaWu“ an einer leeren Beschreibung ohne Regionszuordnung oder mit Region Kopf/Gesicht. Die Auswahl setzt Text und Kopfzuordnung und fokussiert das Feld zum Ergänzen. Abbrechen verwirft den Entwurf, bereits erfasste Verletzungen bleiben erhalten. Rücken/Wirbelsäule enthält direkt bedienbare Toggles für lokalen Druckschmerz (NRS ≥ 5), sichtbare Verletzung, Deformität/Stufenbildung und Muskelhartspann. Bei aktiven Befunden stehen die Höhenchips unmittelbar darunter; ihre Auswahl bleibt beim Ausschalten erhalten. Untersuchungsstatus und optionale Befundaktivierung entfallen im Rückenformular. Auskultation und paradoxe Atmung bleiben unter B.

Auch Hals/HWS zeigt alle fünf Befunde direkt ohne Untersuchungsauswahl oder optionale Aktivierungszeilen: vier Schalter und eine gemeinsame Chip-Auswahl für Hautemphysem mit Lokalisation. „Hals“ und „Thorax“ sind kombinierbar; ohne Auswahl zeigt das Feld „Nein“ und erfasst bei Abwahl der letzten Lokalisation kein Hautemphysem. Änderungen erheben den jeweiligen Befund und setzen Hals/HWS auf untersucht. Das bloße Öffnen verändert keine gespeicherten Werte. „Lokaler Druckschmerz (NRS ≥ 5)“ an Hals/HWS und Rücken/Wirbelsäule aktiviert zusätzlich „Wirbelsäulenschmerz (NRS ≥ 5)“ unter SAMPLER → Symptome. Ausschalten oder Entfernen eines STU-Befunds lässt dieses Symptom bestehen; Änderungen unter Symptome wirken nicht auf STU zurück. Auch das erneute Hinzufügen eines gespeicherten positiven Rückenbefunds aktiviert das Symptom, das bloße Laden jedoch nicht. Im STU-Protokoll erscheint ein positiver Befund kurz als „Druckschmerz NRS ≥ 5“; negative Befunde entfallen. Die Höhenangaben für Rückenbefunde bleiben erhalten. In der Wirbelsäulen-Karte setzt die Aktivierung eines höher priorisierten Kriteriums alle nachfolgenden Kriterien zurück: Schwerverletzt → Wirbelsäulenschmerz → Sturz > 3m → supraklavikuläre Verletzung → schwere thorakoabdominelle Verletzung. Das gilt auch bei Aktivierung des Schmerz-Kriteriums aus der STU. Zurückgesetzte Kriterien bleiben nach dem Ausschalten des höheren Kriteriums inaktiv. Immobilisierung und Extraktion sind bei roter oder gelber ImmoAmpel auswählbar; bereits gewählte Methoden bleiben beim Kriterienwechsel erhalten.

Positive STU-Befunde erzeugen einen Absatz nach C und vor D im Telegramstil. Nur betroffene Regionen und Positivbefunde werden ausgegeben; Negativbefunde, Untersuchungslücken und lange Platzhalter für fehlende Lokalisationen entfallen. Ohne strukturierte Positivbefunde entfällt der gesamte STU-Abschnitt. Gewöhnliche Verletzungseinträge, auch ohne Regionszuordnung und aus älteren Datensätzen, stehen im Symptome-Block als regionsbeschriftete Zeilen. Kopfverletzungen werden dort unter „Kopf:“ mit der SHT-Anamnese zusammengeführt; „Kopfverletzungsbefunde siehe STU“ verweist ausschließlich auf tatsächlich ausgegebene strukturierte Kopfbefunde. Verletzungseinträge allein erzeugen keinen STU-Abschnitt, behalten aber die bisherige Ausführlichkeit der übrigen Protokollausgabe bei. Untersuchungsstatus und gespeicherte Befunde bleiben erhalten. Seiten, Höhen, Schmerzstärke und Freitextdetails bleiben im Text enthalten. Verschobene ABCDE-Befunde und Bauchschmerzdetails werden einmalig ausgegeben. S-KIPS erscheint nur bei positivem Ergebnis: Schock und mindestens ein passender Befund aus Kinematik, Inspektion/Palpation oder Schmerz. Bei aktiven verletzten Extremitäten stehen die Verletzungen mit Lokalisation sowie intakte oder gestörte pDMS mit Defizit und Extremitätenzuordnung einmalig im Symptome-Block. Die bestehenden Block-IDs und gespeicherten Aktivierungseinstellungen bleiben erhalten. Andere pDMS-Statusangaben werden nicht ausgegeben. Explizite SHT-Negativangaben unter SAMPLER bleiben davon unberührt.

`Protocol.stu` speichert neue Befunde, Untersuchungsstatus und Lokalisationen; bereits bestehende Befunde bleiben an ihren bisherigen Datenpfaden. Eine kompatible Migration erhält ältere Verletzungstexte und Beckenschmerzen. Historisch fehlende neue Befunde werden nicht als unauffällig ergänzt. Unit-Tests liegen in `tests/unit/stu.spec.ts`, der mobile Browserdurchlauf in `tests/e2e/specs/stu.cy.ts`.

## Debug-Protokolle

Unter **Einstellungen → Debug → Protokolle als JSONL herunterladen** lässt sich das lokale Debug-Log exportieren. Bei jedem manuellen oder automatischen Zurücksetzen wird das ausgehende Protokoll erfasst, auch bei leerer Eingabe. Das aktuell bearbeitete Protokoll wird erst beim Zurücksetzen aufgenommen. Die Erfassung ist in allen Builds aktiv.

Jeder neue Eintrag enthält eine eindeutige `id`, `schemaVersion`, den UTC-Zeitstempel `resetAt`, den vollständigen `protocolText` einschließlich Vorschauänderungen, die benannten Freitextfelder sowie einen unabhängigen `doku`-Snapshot aller gespeicherten Protokolleingaben. Bestehende Einträge bleiben erhalten und erhalten vor dem Export fehlende IDs; historische Eingabe-Snapshots werden nicht nachträglich ergänzt.

Die Einträge bleiben bis zum Download im lokalen App-Speicher. Erst beim Export entsteht `dokudongle-audit-<Zeitstempel>.jsonl`: UTF-8, ein JSON-Objekt pro Zeile, maskierte Zeilenumbrüche innerhalb der Texte und ein abschließender Zeilenumbruch. Die Datei lässt sich zeilenweise mit `JSON.parse` einlesen.

Nach dem Export werden nur die darin enthaltenen Debug-Einträge entfernt. Währenddessen neu erfasste Einträge bleiben für den nächsten Download erhalten; das Protokollarchiv und das aktive Protokoll werden durch die Bereinigung nicht verändert. Android bereinigt erst nach bestätigtem Speichern; Abbruch oder Exportfehler behalten die Daten. Im Browser erfolgt die Bereinigung nach dem Start des Downloads, da ein späterer Abbruch im Browser nicht erkennbar ist. Scheitert die Bereinigung, meldet die App dies gesondert; die Einträge bleiben gespeichert und können beim nächsten Download erneut enthalten sein. Ein leeres Log erzeugt keine Datei.

## Lokale Textprüfung

Unter **Eingabeunterstützung → Grammatik & Rechtschreibprüfung** schaltet ein Toggle zwischen App-Prüfung (ein: Deutsch mit medizinischem Wörterbuch) und Betriebssystem-/Tastaturprüfung (aus) um. Neue und bestehende Installationen verwenden standardmäßig die App. Die separate Einstellung `proofreading_settings_v1` verändert keine bestehenden Wörterbücher, Shortcuts oder Lernstände. Im Systemmodus werden Worker und Markierungen beendet und die nativen Tastaturfunktionen freigegeben. Ihre Verfügbarkeit hängt von der Tastaturkonfiguration ab. Ein Moduswechsel während einer IME-Komposition wird nach deren Ende wirksam.

Die App verwendet **LingoTweaker 0.2.8** in einem gemeinsamen Web Worker. Nach dem Laden der gespeicherten Einstellung startet er im App-Modus bereits beim Öffnen der App im Hintergrund, unabhängig vom ersten Feldfokus. App-Start und Eingabe warten nicht auf die Engine. Der Worker bleibt beim Schließen eines Editors und beim Wechseln zwischen Ansichten verfügbar; im Systemmodus wird er nicht geladen. Protokolltexte verlassen das Gerät nicht. Die leichte Textassistenz lädt unabhängig davon. Eingaben, Shortcuts, Ortsbausteine, Vorlagen und Benutzerwortvervollständigung bleiben auch bei einem langsamen oder ausgefallenen Worker verfügbar. Die Statusanzeige bietet bei Ladefehlern einen erneuten Versuch.

Sobald die Engine bereit ist, prüft sie den gesamten aktuellen Text des fokussierten, geprüften Feldes. Auch während des Ladens eingegebener oder geänderter Text wird ohne weiteren Tastendruck markiert und erhält Korrekturvorschläge; diese nachgeholte Prüfung schreibt den Text nicht automatisch um. Dasselbe gilt nach einem erfolgreichen erneuten Laden und beim erneuten Fokussieren eines gefüllten Feldes. Eine laufende IME-Komposition wird zuerst abgeschlossen.

Freitext-Textareas und bisher assistierte Textfelder werden geprüft. `DodoInputText` sowie die Text-/Auswahl-Wrapper bieten eine unabhängige optionale `proofreading`-Prop. Ohne Angabe gilt die bisherige Assistenzkonfiguration. Telefon-, Zahlen-, E-Mail-, URL- und reine Ortsfelder behalten ihre spezialisierte Verarbeitung.

Nach Shortcut-/Snippet-Ersetzung und Feldformatierung prüft die App bei Leerzeichen, Interpunktion oder Zeilenumbruch den betroffenen Bereich zwischen Punkt, Semikolon, Umbruch und Textgrenzen. Abkürzungen, Datumsangaben, Dezimalzahlen und Initialen werden zusammengehalten. Paste, Löschen und bereits vorhandener Text werden zunächst nur markiert. Jeder Editor hält eine laufende und eine zusammengefasste Folgeprüfung; Textrevision, Feldkennung und Einstellungsgeneration verhindern das Anwenden überholter Ergebnisse. Engine-Positionen werden von UTF-8-Bytes nach UTF-16 umgerechnet.

Automatische Schreibkorrekturen benötigen einen eindeutigen besten Kandidaten mit Distanz 1 und mindestens fünf Zeichen oder eine eindeutige Änderung der Groß-/Kleinschreibung. Grammatik-Automatik beschränkt sich auf ausdrücklich freigegebene, getestete Regeln; Kontextkorrekturen setzen einen abgeschlossenen Bereich voraus. Zahlen, Einheiten, Negationen, Kürzel und akzeptierte Fachwörter sind geschützt. Gleich gute Kandidaten bleiben Vorschläge. Diese Entscheidung ist eine App-Heuristik, keine Wahrscheinlichkeit der Engine.

Markierte Stellen lassen sich antippen. Der Vorschlagsdialog bietet Ersetzungen, Ignorieren und bei Schreibfehlern „Zum Wörterbuch“. Mit **Alt+P**, Pfeiltasten, Enter und Escape lässt er sich bei erhaltenem Eingabefokus bedienen. Mehrere kompatible Änderungen bilden eine rücknehmbare Transaktion; Strg/Cmd+Z, unmittelbare Rücktaste und die Undo-Schaltfläche des Freitexteditors berücksichtigen sie. Wiederholt zurückgewiesene Schreibkorrekturen werden weiterhin gelernt.

### Reproduzierbares Sprachpaket

Python 3 und die per `npm ci` installierten Pakete genügen:

```sh
npm run proofreading:prepare
npm run proofreading:check
npm run test:proofreading-build
npm run proofreading:benchmark
```

`predev` und `prebuild` erstellen das Paket automatisch. `scripts/proofreading.py` prüft Versionen und SHA-256 des deutschen Ursprungspakets, entfernt AT-/CH-Ressourcen sowie Stil-/Picky-Regeln und erhält die vollständigen de-DE-, POS- und Synthesewörterbücher. Die medizinischen Hunspell-Flags aus `medical.de.dic` werden anhand der gepinnten Affixdatei explizit aufgelöst: derzeit 78 Einträge und 86 Formen. Unbekannte Affixregeln brechen den Build ab. `medical-forms.json` speist auch Vorschläge und Fachwortschutz. Benutzerwörter und Wortgruppen bleiben im bisherigen lokalen Speicher und benötigen keinen Engine-Neustart.

Die erzeugten, nach Inhalt benannten Assets liegen unter `public/proofreading/0.2.8/`; `manifest.json` enthält Prüfsummen, Größen und Eingabefingerprint. Beide werden vor der Auslieferung erzeugt, nicht eingecheckt. Der Worker lädt ausschließlich diese App-Assets und prüft die unkomprimierten SHA-256-Werte. Der Vite-Loader entfernt die ungenutzte Standard-WASM-URL, damit kein zweites WASM-Binary ausgeliefert wird.

Die gzip-komprimierten Sprach- und WASM-Daten tragen die neutralen Endungen `.pack.bin` und `.wasm.bin`. Android würde Dateien mit `.gz` beim Zusammenführen der Assets entpacken und umbenennen; die Manifestpfade wären dann ungültig. `test:proofreading-apk -- <APK-Pfad>` prüft deshalb die fertige APK auf exakte Manifestpfade, gzip-Inhalt, Größen und komprimierte sowie unkomprimierte SHA-256-Werte. Dieser Test benötigt eine gebaute APK und ergänzt die unabhängigen Buildtests.

Quellen: [LingoTweaker v0.2.8](https://github.com/fiduswriter/LingoTweaker/tree/v0.2.8), npm `lingotweaker-wasm@0.2.8`, `lingotweaker-data-de@0.2.8`, medizinische App-Wortliste und `dictionary-de@3.0.0` für deren Affixauflösung. Ursprungspaket-SHA-256: `25f6618e45a0bce2686e7bd96a1e0097f0a61c6a33e838d604780cc84f8e131c`.

Die Engine steht unter LGPL-2.1-or-later; die deutschen Wörterbuchdaten behalten ihre eigenen Bedingungen, unter anderem GPL-2.0-or-later/GPL-3.0-or-later für igerman98/frami, CC-BY-SA-4.0 für die Morphy-basierten POS-Daten und Apache-2.0 für jWordSplitter. Die unveränderten upstream-Hinweise und Lizenztexte liegen unter `scripts/proofreading-licenses/` und werden mit den READMEs/COPYING-Dateien des Datenpakets als `notices.*.txt` ausgeliefert. Dort erwähnte upstream-Freigaben beziehen sich auf das upstream-Projekt.

### Messung und Geräteabnahme

Lokale Referenzmessung auf Linux x64 mit Node 24 (synthetische Texte, keine Gerätemessung):

| Kennzahl | LingoTweaker-Protokollprofil | Bisheriges Hunspell |
| --- | --- | --- |
| Deutsche Daten | 11.52 MB gzip, upstream 21.97 MB gzip | 0.84 MB unkomprimierte Wörterbuch-/Affixdateien |
| WASM-Asset | 4.43 MB gzip | 0.44 MB gzip |
| Initialisierung | ca. 6.1 s + 31 ms WASM-Instanziierung | ca. 68 ms |
| Warme kurze Textprüfung | ca. 5–14 ms | ca. 37 ms für einen Vorschlagsaufruf |
| WASM-Speicher nach Testfällen | ca. 420 MiB | ca. 17.4 MiB |

Die Verfahren prüfen unterschiedlich viel; diese Zahlen sind kein identischer Funktionsvergleich. Eine weitere Messung bei parallel laufenden Tests und Build ergab 11.8 s Initialisierung. LingoTweaker startet hier deutlich langsamer und benötigt erheblichen Speicher. Verbindlich bleibt die sofortige Editierbarkeit unabhängig vom Worker. `proofreading:benchmark` prüft gleichzeitig echte Engine-Treffer, medizinische Flexionsformen und Regelkompilierung.

Die historische Hunspell-Implementierung und ihre Tests bleiben als explizit injizierte Vergleichsbasis erhalten. Der normale App-Dienst importiert sie nicht zur Laufzeit. Vollständiges Entfernen folgt erst nach Android-Geräteabnahme: reale Tastaturen, Komposition, Fokus/Selektion, Popover bei Scrollen und Zoom, Moduswechsel bei laufender Prüfung sowie kalter/warmer Start und Speicher auf Zielgeräten. Automatisierte Java-Tests ersetzen diese Abnahme nicht.
