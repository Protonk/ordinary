import Std

/-!
One question announced in advance. Counts are paths ending at p and q.
The finite support calculation and the equiprobability argument on the
reading page give these two update rules. This file takes them as input.
No floating-point values enter the exact forecast comparison.
-/
namespace Ordinary.Reading

abbrev Counts := Nat × Nat
def diagonal (extra : Bool) : Nat := if extra then 2 else 4

def advance (extra : Bool) (x : Counts) : Bool → Counts
  | false => (x.1, 16*x.2)
  | true => (diagonal extra * x.1 + x.2, x.1 + diagonal extra * x.2)

-- The most recent block is at the head of the list.
def counts (extra : Bool) (initial : Counts) : List Bool → Counts
  | [] => initial
  | digit :: past => advance extra (counts extra initial past) digit

def valid (x : Counts) := 0 < x.2 ∧ x.1 ≤ x.2
def sameRatio (x y : Counts) := x.1 * y.2 = y.1 * x.2

theorem good (extra : Bool) {initial : Counts} (initialGood : valid initial) (w : List Bool) :
    valid (counts extra initial w) := by
  induction w with
  | nil => exact initialGood
  | cons digit past ih =>
    cases digit <;> cases extra <;>
      simp only [valid, counts, advance, diagonal, Bool.false_eq_true, if_false, if_true] at * <;>
      omega

private theorem disjoint {a b c d : Nat}
    (hb : 0 < b) (hc : 0 < c) (h : 16*a ≤ b) (g : d ≤ 4*c)
    (e : a*d=c*b) : False := by
  have u := Nat.mul_le_mul_left a g
  have v := Nat.mul_le_mul_right c h
  have w := Nat.mul_pos hb hc
  grind

-- Disjoint images on the invariant interval and cancellation on each image.
theorem recover {x y : Counts} {extra i j : Bool} (hx : valid x) (hy : valid y)
    (e : sameRatio (advance extra x i) (advance extra y j)) :
    i = j ∧ sameRatio x y := by
  rcases x with ⟨a,b⟩
  rcases y with ⟨c,d⟩
  simp only [valid] at hx hy
  cases i <;> cases j <;> cases extra <;>
    simp only [sameRatio, advance, diagonal, Bool.false_eq_true, if_false, if_true] at e ⊢
  · grind
  · grind
  · exact (disjoint (by omega) (by omega) (by omega) (by omega) e).elim
  · exact (disjoint (by omega) (by omega) (by omega) (by omega) e).elim
  · exact (disjoint (by omega) (by omega) (by omega) (by omega) e.symm).elim
  · exact (disjoint (by omega) (by omega) (by omega) (by omega) e.symm).elim
  · grind
  · grind

theorem decode {extra : Bool} {initial : Counts} (initialGood : valid initial)
    {w v : List Bool} (len : w.length = v.length)
    (e : sameRatio (counts extra initial w) (counts extra initial v)) : w = v := by
  induction w generalizing v with
  | nil => cases v <;> simp_all
  | cons i past ih =>
    cases v with
    | nil => simp at len
    | cons j rest =>
      have k := recover (i := i) (j := j) (extra := extra) (good extra initialGood past)
        (good extra initialGood rest) e
      rw [k.1, ih (by simpa using len) k.2]

-- A rational number represented by numerator and positive denominator.
def forecast (x : Counts) : Counts := (x.1 + 2*x.2, 18*(x.1 + x.2))

theorem sameForecast {x y : Counts} (e : sameRatio (forecast x) (forecast y)) :
    sameRatio x y := by
  simp only [sameRatio, forecast] at e ⊢
  grind

-- Any deterministic forecaster with a state and a final readout must
-- distinguish every pair of binary words of equal length, even if the
-- readout can also depend on this length.
theorem separate {S : Type} (extra : Bool) {initial : Counts} (initialGood : valid initial)
    (state : List Bool → S)
    (readout : Nat → S → Counts)
    (exactAnswer : ∀ w, 0 < (readout w.length (state w)).2 ∧
      sameRatio (forecast (counts extra initial w)) (readout w.length (state w)))
    {w v : List Bool} (len : w.length = v.length) (same : state w = state v) : w = v := by
  have ew := (exactAnswer w).2
  rw [len, same] at ew
  have ev := (exactAnswer v).2
  have h := (exactAnswer v).1
  apply decode (extra := extra) initialGood len
  apply sameForecast
  unfold sameRatio at *
  apply Nat.eq_of_mul_eq_mul_right h
  rw [Nat.mul_right_comm, ew, Nat.mul_right_comm (forecast (counts extra initial v)).1, ev]
  grind

end Ordinary.Reading
