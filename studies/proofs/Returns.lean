import Std

/-! Little-endian state numbers of the original strip. The path omits the
common start. Neither the sampler nor numerical thermal comparisons enter
this support calculation. -/
namespace Ordinary

def cell (s i : Nat) := (s / 2^i) % 2
def right (i : Nat) := if i%4 = 3 then i-3 else i+1
def left (i : Nat) := if i%4 = 0 then i+3 else i-1

def gate (s i : Nat) : Bool :=
  cell s (left i) + cell s (right i) +
    (if i < 8 then cell s (i+4) else 0) +
    (if i ≥ 4 then cell s (i-4) else 0) > 0

def flip (s i : Nat) :=
  if cell s i = 1 then s - 2^i else s + 2^i

def allowed (s t : Nat) : Bool :=
  (List.range 12).any fun i => gate s i && flip s i == t

def legal (s : Nat) : List Nat → Bool
  | [] => true
  | t::rest => allowed s t && legal t rest

def same (s i j : Nat) := if cell s i = cell s j then 1 else 0
def rows (s : Nat) := (List.range 3).map fun r =>
  ((List.range 4).map fun c => cell s (4*r+c)).sum

abbrev Record := List Nat × Nat × Nat × Nat × List Bool
def record (s : Nat) : Record :=
  (rows s, ((List.range 12).map fun i => same s i (right i)).sum,
    ((List.range 8).map fun i => same s i (i+4)).sum,
    ((List.range 8).map fun i => same s i (right i+4)).sum,
    (List.range 12).map (gate s))

def mobile (s : Nat) := (rows s).contains 4
def ordered (s : Nat) : Bool :=
  let n := ((List.range 12).map fun i =>
    if cell s i = (i + i/4) % 2 then 1 else 0).sum
  n ≤ 2 ∨ 10 ≤ n

abbrev Letter := Bool × Bool
def fork (b : Bool) : Nat := if b then 2938 else 3450
def block (a : Letter) := [fork a.1, 3962, 3930, 3962, fork a.2, 2426]
def printout := (block (false,false)).map record
def route (w : List Letter) := w.flatMap block

theorem preview : mobile 2426 = false ∧ ordered 2426 = false := by decide

theorem checkBlock (a : Letter) :
    legal 2426 (block a) = true ∧ (block a).getLast? = some 2426 ∧
    (block a).map record = printout ∧
    (block a).map mobile = [false,true,true,true,false,false] ∧
    (block a).map ordered = [a.1,false,true,false,a.2,false] := by
  rcases a with ⟨a,b⟩
  cases a <;> cases b <;> decide +kernel

-- The varying states are the only licensed next states at each fork.
def options (s target : Nat) :=
  (((List.range 12).filter (gate s)).map (flip s)).filter fun t => record t == record target

set_option maxRecDepth 4096 in
theorem choices :
    options 2426 2938 = [2938,3450] ∧
    options 2938 3962 = [3962] ∧ options 3450 3962 = [3962] ∧
    options 3962 3930 = [3930] ∧ options 3930 3962 = [3962] ∧
    options 3962 2938 = [3450,2938] ∧
    options 2938 2426 = [2426] ∧ options 3450 2426 = [2426] := by
  decide +kernel

theorem legalRoute (w : List Letter) : legal 2426 (route w) = true := by
  induction w with
  | nil => rfl
  | cons a w ih =>
    have h := (checkBlock a).1
    simp only [route, List.flatMap_cons, block, List.cons_append, List.nil_append, legal,
      Bool.and_eq_true, and_true] at h ih ⊢
    exact ⟨h.1,h.2.1,h.2.2.1,h.2.2.2.1,h.2.2.2.2.1,h.2.2.2.2.2,ih⟩

theorem sameTape (w : List Letter) :
    (route w).map record = (List.replicate w.length printout).flatten := by
  induction w with
  | nil => rfl
  | cons a w ih =>
    have h := (checkBlock a).2.2.1
    unfold route at *
    simp [h, ih, List.replicate_succ]

theorem duration (w : List Letter) : (route w).length = 6*w.length := by
  induction w with
  | nil => rfl
  | cons a w ih =>
    unfold route at *
    simp only [List.flatMap_cons, List.length_append, ih, List.length_cons]
    have ha : (block a).length = 6 := rfl
    omega

theorem joined (w : List Letter) : (2426 :: route w).getLast? = some 2426 := by
  induction w with
  | nil => rfl
  | cons a w ih =>
    have h : 2426 :: route (a::w) =
        [2426, fork a.1,3962,3930,3962,fork a.2] ++ (2426 :: route w) := rfl
    rw [h, List.getLast?_append, ih]
    rfl

def readBack : List Bool → List Letter
  | x::_::_::_::y::_::rest => (x,y) :: readBack rest
  | _ => []

theorem recover (w : List Letter) : readBack ((route w).map ordered) = w := by
  induction w with
  | nil => rfl
  | cons a w ih =>
    have h := (checkBlock a).2.2.2.2
    unfold route at *
    simp [h, readBack, ih]

theorem distinct (u v : List Letter) (e : route u = route v) : u = v := by
  simpa only [recover] using congrArg (fun p : List Nat => readBack (p.map ordered)) e

-- A receipt for all late queries must distinguish the whole word.
theorem late {R : Type} (save : List Letter → R)
    (answer : List Record → R → Nat → Option Letter)
    (rightAnswer : ∀ w i, answer ((route w).map record) (save w) i = w[i]?)
    (u v : List Letter) (n : u.length = v.length) (e : save u = save v) : u = v := by
  apply List.ext_getElem?
  intro i
  rw [← rightAnswer u, ← rightAnswer v, sameTape, sameTape, n, e]

end Ordinary


/-!
Use the definitions of legality and order from ordinary. This theorem
covers every finite concatenation of the four words. It does not need
an assumption on the weights. The Python search for the strain-only record
and the seed census are separate computations.
-/
namespace Ordinary.Astra

-- a says the early fork ordered. b says the late fork ordered.
def fork (x : Bool) := if x then 634 else 1146
def six (x : Letter) :=
  [fork x.1, fork x.1 + 128, fork x.1, 1658, fork x.2, 122]
def contact (s : Nat) : Bool := cell s 9 == 1 && cell s 10 == 0
def view (s : Nat) := ((record s).1, (record s).2.1, (record s).2.2.1, (record s).2.2.2.1)
def path (w : List Letter) := 122 :: w.flatMap six

-- In particular, the two instantaneous tests need not agree at step two.
theorem tape (x : Letter) :
    legal 122 (six x) = true ∧ (six x).getLast? = some 122 ∧
    (six x).map view = (six (false,false)).map view ∧
    (six x).map ordered = [x.1,false,x.1,false,x.2,false] ∧
    (six x).map contact = [x.1,x.1,x.1,false,x.2,false] := by
  rcases x with ⟨a,b⟩
  cases a <;> cases b <;> decide +kernel

def latch (seen : Bool) : List Bool → List Bool
  | [] => []
  | x::xs => (seen || x) :: latch (seen || x) xs

theorem agree (w : List Letter) (seen : Bool) :
    latch seen ((w.flatMap six).map contact) =
    latch seen ((w.flatMap six).map ordered) := by
  induction w generalizing seen with
  | nil => rfl
  | cons x w ih =>
    simp only [List.flatMap_cons, List.map_append, (tape x).2.2.2.2,
      (tape x).2.2.2.1, List.cons_append, List.nil_append, latch]
    rcases x with ⟨a,b⟩
    cases a <;> cases b <;> cases seen <;> simp [ih]

-- Equality after every attempt, including the initial preparation.
theorem everyReading (w : List Letter) :
    latch false ((path w).map contact) = latch false ((path w).map ordered) := by
  change false :: latch false ((w.flatMap six).map contact) =
         false :: latch false ((w.flatMap six).map ordered)
  rw [agree]

-- The equal-time pairs agree even with complete anonymous snapshots.
def framePair (x y : Letter) :=
  (List.zip (six x) (six y)).map fun (s,t) => (min s t, max s t)
def visits (x : Letter) := ((six x).filter ordered).length
def ever (x : Letter) : Nat := if (six x).any ordered then 1 else 0

theorem swap :
    framePair (false,true) (true,false) = framePair (false,false) (true,true) ∧
    visits (false,true) + visits (true,false) = 3 ∧
    visits (false,false) + visits (true,true) = 3 ∧
    ever (false,true) + ever (true,false) = 2 ∧
    ever (false,false) + ever (true,true) = 1 := by
  decide +kernel

-- Distinguish a first arrival (634) from two prefixes of the AA
-- trajectory before its first arrival (initial 122 and fourth 1658).
theorem forceTwo (i : Nat) (hi : i < 12) :
    cell 634 i = cell 122 i ∨ cell 634 i = cell 1658 i := by
  have h : ∀ j : Fin 12, cell 634 j.val = cell 122 j.val ∨
      cell 634 j.val = cell 1658 j.val := by decide +kernel
  exact h ⟨i,hi⟩

-- Count a visit in either part of the actual material word.
def seen (w : List Letter) : Bool := (w.flatMap six).any ordered

theorem joinSeen (past future : List Letter) :
    seen (past ++ future) = (seen past || seen future) := by
  simp [seen]

theorem silent (w : List Letter) :
    seen w = false ↔ w = List.replicate w.length (false,false) := by
  induction w with
  | nil => decide
  | cons x w ih =>
    have localTest : (six x).any ordered = (x.1 || x.2) := by
      rcases x with ⟨a,b⟩
      cases a <;> cases b <;> decide +kernel
    have h : seen (x :: w) = ((six x).any ordered || seen w) := by simp [seen]
    rw [h, localTest]
    rcases x with ⟨a,b⟩
    cases a <;> cases b <;> simp [ih, List.replicate_succ]

-- If a single clear continuation remains possible, any correct mark must
-- separate pasts on the two sides of the threshold.
theorem distinguish {Tag : Type} (save : List Letter → Tag) (read : Tag → List Letter → Bool)
    (admit promise : List Letter → Prop)
    (correct : ∀ p f, admit p → promise f → read (save p) f = seen (p ++ f))
    {p q f : List Letter} (hp : admit p) (hq : admit q)
    (hf : promise f) (clear : seen f = false) (diff : seen p ≠ seen q) :
    save p ≠ save q := by
  intro same
  have h := correct p f hp hf
  rw [same, correct q f hq hf, joinSeen, joinSeen, clear] at h
  exact diff (by simpa using h.symm)

-- Exact zero-bit bargain on arbitrary sets of pasts and continuations.
-- If all promised futures order, always say yes. Otherwise all admitted
-- pasts must already agree about order.
theorem withoutTag (admit promise : List Letter → Prop) :
    (∃ read : List Letter → Bool, ∀ p f, admit p → promise f → read f = seen (p ++ f)) ↔
    (∀ f, promise f → seen f = true) ∨ (∃ v, ∀ p, admit p → seen p = v) := by
  constructor
  · rintro ⟨read, h⟩
    by_cases hf : ∃ f, promise f ∧ seen f = false
    · obtain ⟨f, ok, clear⟩ := hf
      right
      refine ⟨read f, fun p hp => ?_⟩
      simpa [joinSeen, clear] using (h p f hp ok).symm
    · left
      intro f ok
      cases hcase : seen f with
      | true => rfl
      | false => exact (hf ⟨f,ok,hcase⟩).elim
  · rintro (all | ⟨v,h⟩)
    · exact ⟨fun _ => true, fun p f _ hf => by simp [joinSeen, all f hf]⟩
    · exact ⟨fun f => v || seen f, fun p f hp _ => by rw [joinSeen, h p hp]⟩

end Ordinary.Astra

/-! Hold fixed the two exact inputs to the window. In this record the
population changes by one at every attempt, so a hold or slip cannot
account for any step. Paths omit the fixed preparation, 122. -/
namespace Ordinary.Optical

def reading (s : Nat) : Nat × Nat :=
  let (r,h,v,_,_) := record s
  (r.sum, h + v)

def tape := [(6,7), (7,9), (6,7), (7,8), (6,7), (5,8)]

theorem reference :
    reading 122 = (5,8) ∧ (Astra.six (false,true)).map reading = tape := by
  decide +kernel

def Admitted (p : List Nat) : Prop :=
  legal 122 p = true ∧ p.map reading = tape ∧ (122 :: p).getLast? = some 122

def successors (s : Nat) :=
  ((List.range 12).filter (gate s)).map (flip s)

def paths (s : Nat) : List (Nat × Nat) → List (List Nat)
  | [] => if s == 122 then [[]] else []
  | r :: rs => ((successors s).filter fun t => reading t == r).flatMap fun t =>
      (paths t rs).map (t :: ·)

theorem mem_successors (s t : Nat) : t ∈ successors s ↔ allowed s t = true := by
  simp [successors, allowed, List.any_eq_true, and_assoc]

theorem mem_paths (s : Nat) (rs : List (Nat × Nat)) (p : List Nat) :
    p ∈ paths s rs ↔
    legal s p = true ∧ p.map reading = rs ∧ (s :: p).getLast? = some 122 := by
  induction rs generalizing s p with
  | nil =>
    cases p <;> by_cases h : s = 122 <;> simp [paths, h, legal]
  | cons r rs ih =>
    cases p <;> simp [paths, List.mem_flatMap, mem_successors, legal, ih, and_assoc]
    grind

def eight : List (List Nat) := [
  [378,506,378,890,634,122], [378,506,378,890,378,122],
  [634,762,634,890,634,122], [634,762,634,890,378,122],
  Astra.six (true,false), Astra.six (true,true),
  Astra.six (false,false), Astra.six (false,true)]

set_option maxRecDepth 8192 in
set_option maxHeartbeats 4000000 in
theorem enumeration : paths 122 tape = eight := by decide +kernel

theorem census :
    eight.Nodup ∧ eight.length = 8 ∧
    eight.map (fun p => (122 :: p).findIdx? ordered) =
      [some 5, none, some 1, some 1, some 1, some 1, none, some 5] := by
  decide +kernel

theorem complete (p : List Nat) : Admitted p ↔ p ∈ eight := by
  rw [← enumeration, mem_paths]
  rfl

-- Adding the three row counts and the separate h,v,d readings is a
-- stronger admission. One reading of d at move four already suffices.
def ledger := (Astra.six (false,true)).map Astra.view

def WithDiagonals (p : List Nat) : Prop :=
  legal 122 p = true ∧ p.map Astra.view = ledger ∧ (122 :: p).getLast? = some 122

theorem stronger {p} (h : WithDiagonals p) : Admitted p := by
  refine ⟨h.1, ?_, h.2.2⟩
  have e := congrArg (List.map (fun v => (v.1.sum, v.2.1 + v.2.2.1))) h.2.1
  rw [ledger, List.map_map, List.map_map] at e
  exact e.trans reference.2

def fourthDiagonal (p : List Nat) := (p.map (fun s => (record s).2.2.2.1))[3]?

theorem diagonal {p} (hp : Admitted p) :
    (WithDiagonals p ↔ fourthDiagonal p = some 6) ∧
    (fourthDiagonal p = some 6 ∨ fourthDiagonal p = some 4) := by
  have h : WithDiagonals p ↔ p.map Astra.view = ledger :=
    ⟨fun g => g.2.1, fun g => ⟨hp.1,g,hp.2.2⟩⟩
  rw [h]
  rw [complete] at hp
  simp only [eight, List.mem_cons, List.not_mem_nil, or_false] at hp
  rcases hp with rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl <;> decide +kernel

theorem four (p) : WithDiagonals p ↔ ∃ x, p = Astra.six x := by
  constructor
  · intro h
    have hp := stronger h
    have d := (diagonal hp).1.mp h
    rw [complete] at hp
    simp only [eight, List.mem_cons, List.not_mem_nil, or_false] at hp
    rcases hp with rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl
    all_goals first | exact ⟨_,rfl⟩ | exact absurd d (by decide +kernel)
  · rintro ⟨x,rfl⟩
    rcases x with ⟨a,b⟩
    cases a <;> cases b <;> unfold WithDiagonals <;> decide +kernel

-- The record restricts admission. Only the current tapped sites can
-- influence the trigger. Compare the marks from preparation onwards.
def ReadsOnly (f : Nat → Bool) (sites : List (Fin 12)) : Prop :=
  ∀ s t, (∀ i ∈ sites, cell s i = cell t i) → f s = f t

def marks (f : Nat → Bool) (p : List Nat) :=
  Astra.latch false ((122 :: p).map f)

def Correct (admit : List Nat → Prop) (f : Nat → Bool) : Prop :=
  ∀ p, admit p → marks f p = marks ordered p

def three (s : Nat) : Bool := cell s 8 == 0 && Astra.contact s

theorem blockMarks {p} (hp : Admitted p) (seen : Bool) :
    Astra.latch seen (p.map three) = Astra.latch seen (p.map ordered) := by
  rw [complete] at hp
  simp only [eight, List.mem_cons, List.not_mem_nil, or_false] at hp
  rcases hp with rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl <;> cases seen <;> decide +kernel

theorem works : Correct Admitted three := by
  intro p hp
  change false :: Astra.latch false (p.map three) =
         false :: Astra.latch false (p.map ordered)
  rw [blockMarks hp]

def reflected := [378,506,378,890,378,122]

theorem falseAlarm :
    Admitted reflected ∧
    marks ordered reflected = [false,false,false,false,false,false,false] ∧
    marks Astra.contact reflected = [false,false,false,false,true,true,true] := by
  rw [complete]
  decide +kernel

-- A first arrival on A forces the response to 634, 122 and 1658.
theorem responses {f} (ok : Correct WithDiagonals f) :
    f 634 = true ∧ f 122 = false ∧ f 1658 = false := by
  have h := ok _ ((four _).mpr ⟨(false,true),rfl⟩)
  have e : marks ordered (Astra.six (false,true)) =
      [false,false,false,false,false,true,true] := by decide +kernel
  rw [e] at h
  simp [marks, Astra.six, Astra.fork, Astra.latch] at h
  grind

private theorem force {f sites} (read : ReadsOnly f sites) {s t : Nat}
    (diff : f s ≠ f t) (j : Fin 12)
    (only : ∀ i : Fin 12, cell s i ≠ cell t i → i = j) : j ∈ sites := by
  apply Decidable.byContradiction
  intro miss
  apply diff
  apply read
  intro i hi
  apply Decidable.byContradiction
  intro ne
  exact miss ((only i ne) ▸ hi)

theorem forceTwo {f sites} (ok : Correct WithDiagonals f) (read : ReadsOnly f sites) :
    9 ∈ sites ∧ 10 ∈ sites := by
  obtain ⟨yes, a, b⟩ := responses ok
  exact ⟨force read (show f 634 ≠ f 122 by simp [yes,a]) 9 (by decide +kernel),
         force read (show f 634 ≠ f 1658 by simp [yes,b]) 10 (by decide +kernel)⟩

theorem forceThree {f sites} (ok : Correct Admitted f) (read : ReadsOnly f sites) :
    8 ∈ sites ∧ 9 ∈ sites ∧ 10 ∈ sites := by
  have old : Correct WithDiagonals f := fun p hp => ok p (stronger hp)
  have yes := (responses old).1
  have h := ok _ falseAlarm.1
  rw [falseAlarm.2.1] at h
  simp [marks, reflected, Astra.latch] at h
  have no : f 890 = false := by grind
  exact ⟨force read (show f 634 ≠ f 890 by simp [yes,no]) 8 (by decide +kernel),
         forceTwo old read⟩

theorem twoTaps (sites : List (Fin 12)) :
    (∃ f, Correct WithDiagonals f ∧ ReadsOnly f sites) ↔ 9 ∈ sites ∧ 10 ∈ sites := by
  constructor
  · rintro ⟨_,ok,read⟩
    exact forceTwo ok read
  · rintro ⟨a,b⟩
    refine ⟨Astra.contact, ?_, ?_⟩
    · intro p hp
      obtain ⟨x,rfl⟩ := (four p).mp hp
      simpa [marks, Astra.path] using Astra.everyReading [x]
    · intro s t h
      unfold Astra.contact
      erw [h 9 a, h 10 b]
      rfl

theorem threeTaps (sites : List (Fin 12)) :
    (∃ f, Correct Admitted f ∧ ReadsOnly f sites) ↔
    8 ∈ sites ∧ 9 ∈ sites ∧ 10 ∈ sites := by
  constructor
  · rintro ⟨_,ok,read⟩
    exact forceThree ok read
  · rintro ⟨a,b,c⟩
    refine ⟨three, works, ?_⟩
    intro s t h
    unfold three Astra.contact
    erw [h 8 a, h 9 b, h 10 c]
    rfl

-- The odd/even input is an extra wire. Index zero is preparation.
theorem withParity {p} (hp : Admitted p) :
    Astra.latch false ((122 :: p).zipIdx.map
      (fun (s,i) => i % 2 == 1 && cell s 9 == 1)) = marks ordered p := by
  rw [complete] at hp
  simp only [eight, List.mem_cons, List.not_mem_nil, or_false] at hp
  rcases hp with rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl <;> decide +kernel

-- No reset of the bit at a boundary. Each block must actually come
-- home to 122. Repetition of the optical readings alone is weaker.
private theorem latch_append {a b c d : List Bool} {seen : Bool}
    (h : Astra.latch seen a = Astra.latch seen b)
    (rest : ∀ mark, Astra.latch mark c = Astra.latch mark d) :
    Astra.latch seen (a ++ c) = Astra.latch seen (b ++ d) := by
  induction a generalizing b seen with
  | nil =>
    cases b with
    | nil => exact rest seen
    | cons => simp [Astra.latch] at h
  | cons x xs ih =>
    cases b with
    | nil => simp [Astra.latch] at h
    | cons y ys =>
      simp only [Astra.latch, List.cons.injEq] at h
      simp only [List.cons_append, Astra.latch, h.1]
      rw [h.1] at h
      rw [ih h.2]

theorem everyReading (blocks : List (List Nat)) (ha : ∀ p ∈ blocks, Admitted p) :
    marks three blocks.flatten = marks ordered blocks.flatten := by
  have go (seen : Bool) :
      Astra.latch seen (blocks.flatten.map three) =
      Astra.latch seen (blocks.flatten.map ordered) := by
    induction blocks generalizing seen with
    | nil => rfl
    | cons p ps ih =>
      simp only [List.forall_mem_cons] at ha
      rw [List.flatten_cons, List.map_append, List.map_append]
      exact latch_append (blockMarks ha.1 seen) (ih ha.2)
  change false :: Astra.latch false (blocks.flatten.map three) =
         false :: Astra.latch false (blocks.flatten.map ordered)
  rw [go]

-- Fixing the two counts happens to fix both neighbours on this tape.
-- They are not observations included in Admitted.
def neighbours (s : Nat) := (cell s 5, cell s 7)
def guide : List (Nat × Nat) := [(1,0),(1,1),(1,0),(1,0),(1,0),(1,0)]

theorem commonGuide {p} (hp : Admitted p) : p.map neighbours = guide := by
  rw [complete] at hp
  simp only [eight, List.mem_cons, List.not_mem_nil, or_false] at hp
  rcases hp with rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl <;> decide +kernel

theorem guides (blocks : List (List Nat)) (ha : ∀ p ∈ blocks, Admitted p) :
    blocks.flatten.map neighbours = (List.replicate blocks.length guide).flatten := by
  induction blocks with
  | nil => rfl
  | cons p ps ih =>
    simp only [List.forall_mem_cons] at ha
    rw [List.flatten_cons, List.map_append, commonGuide ha.1, ih ha.2,
      List.length_cons, List.replicate_succ, List.flatten_cons]

end Ordinary.Optical

/-! The one-way mounting. The preparation is flat in these separate
experiments. The display and the thermal weights are outside this proof. -/
namespace Ordinary.Lead

-- Twice the cost, all lengths expressed on one common integer scale.
def cost (old k x : Int) := x*x + 2*k*x + 31*(x-old)*(x-old)

theorem minimum {a k b x : Int}
    (solution : 32*b = max 0 (31*a-k)) (feasible : 0 ≤ x) (other : x ≠ b) :
    cost a k b < cost a k x := by
  have factor : cost a k x - cost a k b = (x-b)*(32*(x+b)+2*k-62*a) := by
    unfold cost
    grind
  have pos : 0 < (x-b)*(32*(x+b)+2*k-62*a) := by
    rcases Int.lt_or_gt_of_ne other with h | h
    · apply Int.mul_pos_of_neg_of_neg <;> omega
    · apply Int.mul_pos <;> omega
  omega

-- In units of 1/(2D), k = (1+2d)D. Refine by 32 to take the step.
def step (n k : Int) := max 0 (31*n-k)

theorem unique {n k x : Int} (trial : 0 ≤ x) (diff : x ≠ step n k) :
    cost (32*n) (32*k) (step n k) < cost (32*n) (32*k) x := by
  apply minimum _ trial diff
  unfold step
  omega

theorem bounded {n D d : Int} (old : 0 ≤ n ∧ n ≤ D) (lo : -1 ≤ d) :
    0 ≤ step n ((1+2*d)*D) ∧ step n ((1+2*d)*D) ≤ 32*D := by
  have h := Int.mul_nonneg (show 0 ≤ d+1 by omega) (show 0 ≤ D by omega)
  have he : (1+2*d)*D = 2*((d+1)*D)-D := by grind
  unfold step
  omega

def drive (s : Nat) : Int := (cell s 5 : Int) - cell s 7

-- n initially denotes q = n/(2D). Leave every denominator unreduced.
-- After t steps the denominator is 2D times 32^t.
def run (n D : Int) : List Int → Int
  | [] => n
  | d::ds => run (step n ((1+2*d)*D)) (32*D) ds

def excursion (b : Bool) :=
  if b then [475,411,475,347] else [379,315,379,347]

def short (b : Bool) := [if b then 475 else 379, 347]

theorem home (b : Bool) :
    legal 347 (excursion b) = true ∧ (excursion b).getLast? = some 347 ∧
    (excursion b).map record = (excursion true).map record ∧
    legal 347 (short b) = true ∧
    run 0 1 ((short b).map drive) = 0 ∧
    run 0 1 ((excursion b).map drive) = (if b then 59519 else 0) := by
  cases b <;> decide +kernel

theorem choices :
    options 347 475 = [379,475] ∧
    options 379 411 = [315] ∧ options 475 411 = [411] ∧
    options 315 475 = [379] ∧ options 411 475 = [475] ∧
    options 379 347 = [347] ∧ options 475 347 = [347] := by
  decide +kernel

theorem twoTrips (a b : Bool) :
    legal 347 (excursion a ++ short b) = true ∧
    (excursion a ++ short b).map record = (excursion true ++ short true).map record ∧
    run 0 1 ((excursion a ++ short b).map drive) = (if a && b then 56149183 else 0) := by
  cases a <;> cases b <;> decide +kernel

-- Stretch the middle visit. Even the less favourable of the two endings
-- now preserves a positive remainder, with no clipping on either route.
def trip (b : Bool) := [475,411,475,411,475,411,475,347] ++ short b

def letter (b : Bool) : List Int := [-1,-1,-1,-1,-1,-1,-1,0,if b then -1 else 1,0]

theorem route (b : Bool) :
    legal 347 (trip b) = true ∧ (trip b).getLast? = some 347 ∧
    (trip b).map record = (trip true).map record ∧
    (trip b).map drive = letter b := by
  cases b <;> decide +kernel

def offset (b : Bool) : Int := if b then 169863458540863 else 33524016696639

set_option maxHeartbeats 800000 in
theorem affine (n D : Int) (nn : 0 ≤ n) (dd : 0 < D) (b : Bool) :
    run n D (letter b) = 31^10*n + offset b * D := by
  cases b <;> simp [letter, run, step, offset] <;> omega

theorem last (n m D : Int) (hd : D % 31 = 1) (a b : Bool)
    (eq : 31^10*n + offset a * D = 31^10*m + offset b * D) : a = b ∧ n = m := by
  cases a <;> cases b <;> simp [offset] at * <;> omega

def scale (k : Nat) : Int := (32^10)^k
theorem scale_ok (k : Nat) : 0 < scale k ∧ scale k % 31 = 1 := by
  induction k with
  | zero => decide
  | succ k ih =>
    have eq : scale (k+1) = scale k * 1125899906842624 := by unfold scale; rw [Int.pow_succ]; rfl
    rw [eq]
    omega

-- Most recent trip first. Each comparison fixes the number of trips.
def finish : List Bool → Int
  | [] => 0
  | b::bs => run (finish bs) (scale bs.length) (letter b)

theorem ge (w) : 0 ≤ finish w := by
  induction w with
  | nil => decide
  | cons b bs ih =>
    have dd := (scale_ok bs.length).1
    rw [finish, affine _ _ ih dd]
    cases b <;> simp [offset] <;> omega

theorem recover (v w : List Bool) (len : v.length = w.length)
    (same : finish v = finish w) : v = w := by
  induction v generalizing w with
  | nil => cases w <;> simp_all
  | cons a as ih =>
    cases w with
    | nil => simp at len
    | cons b bs =>
      have dd := scale_ok bs.length
      simp only [List.length_cons, Nat.succ.injEq] at len
      rw [finish,finish,len,affine _ _ (ge as) dd.1, affine _ _ (ge bs) dd.1] at same
      obtain ⟨rfl,e⟩ := last _ _ _ dd.2 a b same
      rw [ih bs len e]
private theorem splitRun (n D : Int) (p t : List Int) :
    run n D (p ++ t) = run (run n D p) (32^p.length * D) t := by
  induction p generalizing n D with
  | nil => simp [run]
  | cons d ds ih =>
    rw [List.cons_append,run,ih,run,List.length_cons,Int.pow_succ]
    congr 1
    grind

def film (w : List Bool) := w.reverse.flatMap trip

theorem licensed (w : List Bool) : legal 347 (film w) = true := by
  unfold film
  induction w.reverse with
  | nil => rfl
  | cons b bs ih =>
    rw [List.flatMap_cons]
    cases b <;> simp only [trip, short, List.cons_append, List.nil_append, legal, ih] <;>
      decide +kernel

theorem correspondence (w : List Bool) :
    (film w).length = 10*w.length ∧
    run 0 1 ((film w).map drive) = finish w ∧
    (film w).map record = (List.replicate w.length ((trip true).map record)).flatten := by
  induction w with
  | nil => decide
  | cons b bs ih =>
    obtain ⟨len,eq,printed⟩ := ih
    have extend : film (b::bs) = film bs ++ trip b := by simp [film]
    have ten : (trip b).length = 10 := by cases b <;> decide
    rw [extend,List.length_append,ten,len,List.length_cons,List.map_append,splitRun,
        List.length_map,len,eq,(route b).2.2.2,finish,Int.mul_one,Int.pow_mul,
        List.map_append,printed,(route b).2.2.1,List.replicate_succ',List.flatten_append]
    exact ⟨by omega, rfl, by simp⟩

-- The two denominators agree at equal length.
theorem readBack (v w : List Bool) (len : v.length = w.length)
    (h : run 0 1 ((film v).map drive) = run 0 1 ((film w).map drive)) : v = w := by
  rw [(correspondence v).2.1, (correspondence w).2.1] at h
  exact recover v w len h

-- The two prefixes end at 475. They agree at eight places, then
-- the common legal move to 411 distinguishes them at the very same precision.
def before (b : Bool) := film (List.replicate 9 true ++ [b]) ++ [475]
def chop (p : List Nat) (k : Nat) :=
  (run 0 1 (p.map drive) * 2^k) / (2 * 32^p.length)

set_option maxRecDepth 4096 in
theorem eightPlaces (b : Bool) :
    legal 347 (before b ++ [411]) = true ∧
    (before b).getLast? = some 475 ∧
    chop (before b) 8 = 69 ∧
    chop (before b) 9 = (if b then 139 else 138) ∧
    chop (before b ++ [411]) 8 = (if b then 71 else 70) := by
  cases b <;> decide +kernel

end Ordinary.Lead

/-! Start at 90 with the bottom row small. A circuit omits its initial
state. Require the actual return of the twelve sizes. -/
namespace Ordinary.Fossil
open Optical

def tape90 := [(5,5),(6,4),(5,3),(6,4),(5,5),(4,6)]

def paths90 (s : Nat) : List (Nat × Nat) → List (List Nat)
  | [] => if s == 90 then [[]] else []
  | r :: rs => ((successors s).filter fun t => reading t == r).flatMap fun t =>
      (paths90 t rs).map (t :: ·)

theorem admissions (s : Nat) (rs : List (Nat × Nat)) (p : List Nat) :
    p ∈ paths90 s rs ↔
    legal s p = true ∧ p.map reading = rs ∧ (s :: p).getLast? = some 90 := by
  induction rs generalizing s p with
  | nil =>
    cases p <;> by_cases h : s = 90 <;> simp [paths90, h, legal]
  | cons r rs ih =>
    cases p <;> simp [paths90, List.mem_flatMap, mem_successors, legal, ih, and_assoc]
    grind

-- Choices of first visitor, impression and second visitor.
def circuit (a b c : Bool) : List Nat :=
  let v := if a then 1024 else 256
  let j := if b then 2048 else 512
  let w := if c then 1024 else 256
  [90+v,90+v+j,90+j,90+j+w,90+w,90]

def allEight := [false,true].flatMap fun a =>
  [false,true].flatMap fun b => [false,true].map (circuit a b)

set_option maxRecDepth 8192 in
set_option maxHeartbeats 4800000 in
theorem census90 :
    paths90 90 tape90 = allEight ∧ allEight.Nodup ∧ allEight.length = 8 := by
  decide +kernel

def energy12 (s : Nat) : Nat :=
  let (n,h) := reading s
  12*h + 3*(record s).2.2.2.1 + n*(12-n)

theorem film (a b c : Bool) :
    let p := circuit a b c
    legal 90 p = true ∧ p.getLast? = some 90 ∧
    p.map energy12 = [110,102,92,102,110,122] ∧
    p.map neighbours = List.replicate 6 (0,0) ∧
    p.map Astra.view = (circuit false false false).map Astra.view ∧
    (p.map record = (circuit false true false).map record ↔ a = false ∧ c = false) := by
  cases a <;> cases b <;> cases c <;> decide +kernel

-- When 11 grows, the price of shrinking 8 drops from 12 to -10
-- twelfths. At 2138 the direct reversal of 11 no longer exists.
theorem lossOfAccess :
    gate 90 11 = false ∧ gate 346 11 = true ∧
    gate 2138 11 = false ∧ allowed 2138 90 = false ∧
    energy12 90 = energy12 346 + 12 ∧ energy12 2394 = energy12 2138 + 10 ∧
    legal 2138 [2394,346,90] = true := by decide +kernel

def shut (s : Nat) := !(gate s 9 || gate s 11)
theorem readings :
    legal 602 [730] = true ∧ legal 2138 [2266] = true ∧
    reading 730 = (6,5) ∧ reading 2266 = (6,7) ∧
    gate 730 11 = true ∧ gate 2266 11 = true ∧
    legal 602 [603,587,603,602] = true ∧ legal 2138 [2139,2123,2139,2138] = true ∧
    [602,603,587,2138,2139,2123].all shut = true ∧
    [602,603,587].map reading = [2138,2139,2123].map reading ∧
    energy12 587 = energy12 603 + 17 ∧ energy12 2123 = energy12 2139 + 23 := by
  decide +kernel

-- Both gates shut forces 5,7,8,10 small. The remaining addresses
-- outside the marks are 0..4 and 6. Enumerate all 64 backgrounds,
-- including the one that cannot be reached from the preparation.
def backgrounds : List Nat := List.range 32 ++ (List.range 32).map (64 + ·)
def plate (s : Nat) := (reading s, neighbours s)

set_option maxHeartbeats 2000000 in
theorem screened (x : Nat) (h : x ∈ backgrounds) :
    shut (x+512) ∧ shut (x+2048) ∧ plate (x+512) = plate (x+2048) := by
  have test : backgrounds.all (fun t =>
      shut (t+512) && shut (t+2048) && decide (plate (t+512) = plate (t+2048))) = true := by
    decide +kernel
  simpa [Bool.and_eq_true, and_assoc] using List.all_eq_true.mp test x h

theorem screenedFilm (p : List Nat) (h : ∀ x ∈ p, x ∈ backgrounds) :
    p.map (fun x => plate (x+512)) = p.map (fun x => plate (x+2048)) := by
  apply List.map_congr_left
  intro x hx
  exact (screened x (h x hx)).2.2

theorem firstProbe :
    (successors 602).filter shut = [603,606] ∧
    (successors 2138).filter shut = [2139,2142] ∧
    [602,603,606].map energy12 = [2138,2139,2142].map energy12 := by
  decide +kernel

end Ordinary.Fossil

-- Feed the finite comparison in experiments/optical.mjs with lean --run.
-- No theorem depends on this export or on the JavaScript calculation.
open Ordinary in
def main : IO Unit := do
  for s in [:4096] do
    let (n,h) := Optical.reading s
    let (r,a,b,d,gates) := record s
    IO.println ([s,n,h,a,b,d,(ordered s).toNat,(Astra.contact s).toNat,
      (Optical.three s).toNat,cell s 5,cell s 7] ++ r ++ gates.map Bool.toNat ++ Optical.successors s)
  for p in Optical.paths 122 Optical.tape do
    IO.println (122 :: p)
  for x in [(true,false), (true,true), (false,false), (false,true)] do
    IO.println (122 :: Astra.six x)
  for b in [false,true] do
    for p in [Lead.excursion b, Lead.excursion b ++ Lead.short false,
        Lead.excursion b ++ Lead.short true, Lead.trip b] do
      IO.println ((Lead.run 0 1 (p.map Lead.drive)).toNat :: 347 :: p)
  for p in Fossil.paths90 90 Fossil.tape90 do
    IO.println (90 :: p)
