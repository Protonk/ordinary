import Std

/-!
A seam records whether each of its two columns has EVER been occupied
since the beginning of the outward walk. Keep one ordered pair per seam.
In a ring each marked column supplies exactly one head and one tail.
No hypotheses about the motion on previously visited columns are needed.
-/
namespace Ordinary.Frontier

abbrev Seam := Bool × Bool
def score (f : Seam → Nat) (xs : List Seam) := (xs.map f).sum
def cut (s : Seam) : Nat := if s.1 == s.2 then 0 else 1
def heads (s : Seam) := s.1.toNat
def tails (s : Seam) := s.2.toNat

theorem reorder (f : Seam → Nat) {xs ys : List Seam} (p : xs.Perm ys) :
    score f xs = score f ys := by
  induction p with
  | nil => rfl
  | cons a _ ih => simp [score] at ih ⊢; omega
  | swap a b xs => simp [score]; omega
  | trans _ _ ih jk => exact ih.trans jk

theorem initial (xs : List Seam) :
    score cut xs ≤ score heads xs + score tails xs := by
  induction xs with
  | nil => simp [score]
  | cons a _ ih =>
    have h : cut a ≤ heads a + tails a := by
      obtain ⟨x,y⟩ := a
      cases x <;> cases y <;> decide
    simp [score] at ih ⊢
    omega

-- Grow the record only on first entry. The two incident seams may be
-- anywhere on the list (including across the chosen start of the ring).
inductive Entry : List Seam → List Seam → Prop
  | visit {before after rest : List Seam} {l r : Bool}
    (license : l = true ∨ r = true)
    (old : before.Perm ((l, false) :: (false, r) :: rest))
    (new : after.Perm ((l, true) :: (true, r) :: rest)) : Entry before after

theorem no_increase {xs ys : List Seam} (e : Entry xs ys) :
    score cut ys ≤ score cut xs := by
  cases e with
  | @visit rest l r license old new =>
    rw [reorder cut old, reorder cut new]
    cases l <;> cases r <;> simp [score, cut] at license ⊢ <;> omega

inductive Seen (start : List Seam) : List Seam → Prop
  | same : Seen start start
  | next {xs ys} : Seen start xs → Entry xs ys → Seen start ys

theorem frontier {start now : List Seam} {k : Nat}
    (left : score heads start ≤ k) (right : score tails start ≤ k)
    (seen : Seen start now) : score cut now ≤ 2*k := by
  induction seen with
  | same => have := initial start; omega
  | next _ visit ih => exact Nat.le_trans (no_increase visit) ih

end Ordinary.Frontier
