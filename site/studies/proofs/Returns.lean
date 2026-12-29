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
an assumption on the weights. The Python search for the weaker promise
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
