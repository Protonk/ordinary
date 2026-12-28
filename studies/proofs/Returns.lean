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
