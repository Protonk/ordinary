"""Replay the inspection claims and export their eight + four paths."""

from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run, PIPE, STDOUT
import json
import re
import shutil

root = Path(__file__).resolve().parents[1]
source = root / 'site/studies/proofs/Inspection.v'
readout = """
Require Import Inspection.
From Stdlib Require Import List NArith.
Import ListNotations.
Definition both {A} (f : bool -> list A) := f false ++ f true.
Definition trials :=
  both (fun b => both (fun a => both (fun f => [trail b a f]))) ++
  both (fun b => both (fun a => [newTrail b a])).
Set Printing Width 100000.
Set Printing Depth 100000.
Eval vm_compute in
  map (map (fun x => [N.to_nat x;count x;shifted x;contacts x;energy12 x])) trials.
"""

with TemporaryDirectory() as work:
    shutil.copy(source, work)
    run(['rocq', 'compile', '-q', source.name], cwd=work, check=True)
    context = run(['rocq', 'check', '-silent', '-o', 'Inspection'], cwd=work,
                  check=True, stdout=PIPE, stderr=STDOUT, text=True).stdout
    for check in ['Axioms', 'Constants/Inductives relying on type-in-type',
                  'Constants/Inductives relying on unsafe (co)fixpoints',
                  'Inductives whose positivity is assumed']:
        if f'* {check}: <none>' not in context:
            raise ValueError(context)
    Path(work, 'Reader.v').write_text(readout)
    answer = run(['rocq', 'compile', '-q', 'Reader.v'], cwd=work,
                 check=True, stdout=PIPE, text=True).stdout
    rows = json.loads(re.search(r'= (\[.*\])\s*:', answer, re.S)[1].replace(';', ','))
    run(['deno', 'run', 'experiments/word-check.mjs'], input=json.dumps(rows),
        text=True, cwd=root, check=True)
