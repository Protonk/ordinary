"""Two cuts across exactly the same six physical changes."""
from pathlib import Path
import unittest

from parley.__main__ import run
from parley.syntax import parse


class Fossil(unittest.TestCase):
    def test_who_came_home(self):
        studies = parse(Path("parley/examples/fossil.lisp").read_text())
        receipts, ok = run(studies, quiet=True)
        self.assertTrue(ok)
        self.assertTrue(run(studies, receipt=receipts, quiet=True)[1])
        first, second, third = [r["requests"] for r in receipts]
        self.assertEqual([r["evidence"]["bits"] for r in first[:2]], [1,3])
        self.assertEqual(first[2]["verdict"], "unmet")
        self.assertEqual([r["evidence"]["bits"] for r in second], [0,1])
        self.assertEqual(third[0]["evidence"]["terms"], [[30,4,8]])
