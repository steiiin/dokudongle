import gzip
import importlib.util
from pathlib import Path
import unittest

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
        for word in ['Leberzirrhose', 'Leberzirrhosen', 'Schienung', 'Schienungen', 'Tremor', 'Reflux']:
            self.assertIn(word, words)
        self.assertFalse(any('/' in word for word in words))

    def test_keeps_german_vocabulary_and_synthesis(self):
        self.assertTrue(build.excluded('de/hunspell/de_AT.dict'))
        self.assertTrue(build.excluded('de/hunspell/de_CH.aff'))
        self.assertFalse(build.excluded('de/hunspell/de_DE.dic'))
        self.assertFalse(build.excluded('de/dictionaries/german_synth.dict'))


if __name__ == '__main__':
    unittest.main()
