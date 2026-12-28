import Std

/- j 0 is the seam, j (i+1) is the edge leaving place i. A ring of
   width w identifies j w with j 0. d is the change of occupancy. -/
namespace Ordinary

def total (f : Nat → Int) : Nat → Int
  | 0 => 0
  | n+1 => total f n + f n

variable (d j : Nat → Int) (w : Nat)
def balances (d j : Nat → Int) (w : Nat) :=
  ∀ i, i < w → d i = j i - j (i+1)

theorem prefixCurrent (h : balances d j w) :
    total d w = j 0 - j w := by
  induction w with
  | zero => simp [total]
  | succ n ih =>
    have e := ih (fun i hi => h i (by omega))
    rw [total, e, h n (by omega)]
    omega

theorem conserve (h : balances d j w) (ring : j w = j 0) :
    total d w = 0 := by rw [prefixCurrent d j w h, ring, Int.sub_self]

theorem moment (h : balances d j w) :
    total (fun i => j (i+1)) w =
    total (fun i => (i : Int)*d i) w + (w : Int) * j w := by
  induction w with
  | zero => simp [total]
  | succ n ih =>
    have e := ih (fun i hi => h i (by omega))
    rw [total, total, e, h n (by omega)]
    simp only [Int.natCast_succ, Int.add_mul, Int.one_mul, Int.mul_sub]
    omega

theorem oneSection (k : Nat → Int) (h : balances d j w)
    (g : balances d k w) (same : j 0 = k 0) (i : Nat) (hi : i ≤ w) :
    j i = k i := by
  have hj := prefixCurrent d j i (fun r hr => h r (by omega))
  have hk := prefixCurrent d k i (fun r hr => g r (by omega))
  omega

theorem reunion (h : balances (fun _ => 0) j w) (i : Nat) (hi : i ≤ w) :
    j i = j 0 := by
  exact oneSection (fun _ => 0) j w (fun _ => j 0) h
    (fun _ _ => by simp) rfl i hi

end Ordinary
