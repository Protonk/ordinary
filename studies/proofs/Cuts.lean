import Std

/-! The usual size gate as a hypothesis on a time-indexed record. For
a shrink there is an adjacent large site on both sides of the change.
The same hypothesis holds for a reversed record, since the site that
allows a growth survives it. The metric only needs the edge inequality. -/
namespace Ordinary.Cuts

variable {Site : Type} (adj : Site → Site → Prop)
    (large : Nat → Site → Prop)

def Supported (n : Nat) : Prop :=
  ∀ t, t < n → ∀ i, large t i → ¬large (t+1) i →
    ∃ j, adj i j ∧ large t j ∧ large (t+1) j

-- Carry a witness forward. The count increases only on an actual
-- shrink at the current witness, never on unrelated changes or holds.
inductive Trail (origin : Site) : Nat → Site → Nat → Prop
  | start : large 0 origin → Trail origin 0 origin 0
  | stay {t i k} : Trail origin t i k → large (t+1) i → Trail origin (t+1) i k
  | pass {t i j k} : Trail origin t i k → ¬large (t+1) i →
      adj i j → large t j → large (t+1) j → Trail origin (t+1) j (k+1)

variable {adj large}

theorem carry {n : Nat} {i : Site} (law : Supported adj large n) (start : large 0 i) :
    ∃ j k, Trail adj large i n j k ∧ large n j := by
  induction n with
  | zero => exact ⟨i,0,.start start,start⟩
  | succ n ih =>
    obtain ⟨a,k,trail,now⟩ := ih (fun t h => law t (by omega))
    by_cases live : large (n+1) a
    · exact ⟨a,k,.stay trail live,live⟩
    · obtain ⟨b,link,prev,next⟩ := law n (by omega) a now live
      exact ⟨b,k+1,.pass trail live link prev next,next⟩

theorem distance (d : Site → Nat) (edge : ∀ i j, adj i j → d j ≤ d i + 1)
    {t i a k} (h : Trail adj large i t a k) :
    d a ≤ d i + k ∧ k ≤ t := by
  induction h with
  | start => simp
  | stay _ _ ih => omega
  | pass _ _ link _ _ ih =>
    have := edge _ _ link
    omega

-- Apply with d i = 1 to the witness at the time of a new absence.
-- Run in reverse from d i = 0 for the price of filling that absence.
theorem clear {n r : Nat} {i : Site} (d : Site → Nat)
    (edge : ∀ a b, adj a b → d b ≤ d a + 1)
    (law : Supported adj large n) (start : large 0 i)
    (empty : ∀ j, large n j → r ≤ d j) :
    ∃ j k, Trail adj large i n j k ∧ r ≤ d i + k ∧ k ≤ n := by
  obtain ⟨j,k,h,live⟩ := carry law start
  have bounds := distance d edge h
  have := empty j live
  exact ⟨j,k,h,by omega,by omega⟩

-- A step made while a site carries a large mark. Normalise the live
-- mass in a row to S and write C for the extra price of a closed gate.
-- O is the price when open. Assume O,C are in a common integer scale.
-- For a closed gate let the mass opening it be a. For an open gate
-- let b exit, h reclose, and the rest leave it open. The products below
-- are the decrease in expected remaining time, before dividing by S.
theorem closedDrift (S O C a : Int) :
    S*(O+C) - ((S-a)*(O+C) + a*O) = a*C := by grind

theorem openDrift (S O C b h : Int) :
    S*O - ((S-b-h)*O + h*(O+C)) = b*O - h*C := by grind

-- After rescaling, a ≥ A, b ≥ B and h ≤ L. The potential
-- (O,C) = (A+L,B) pays at least A*B in either row.
theorem payment (a b h A B L : Int)
    (ha : A ≤ a) (hb : B ≤ b) (hh : h ≤ L)
    (hB : 0 ≤ B) (hO : 0 ≤ A+L) :
    A*B ≤ a*B ∧ A*B ≤ b*(A+L) - h*B := by
  have := Int.mul_nonneg (show 0 ≤ a-A by omega) hB
  have p := Int.mul_nonneg (show 0 ≤ b-B by omega) hO
  have q := Int.mul_nonneg (show 0 ≤ L-h by omega) hB
  grind

-- Change in normalised extension X plus change in support reaction R
-- balances the signed population change. A passive brace gives like signs.
theorem spill (X R step : Int) (balance : X+R = step)
    (passive : (0 ≤ X ∧ 0 ≤ R) ∨ (X ≤ 0 ∧ R ≤ 0)) :
    X.natAbs + R.natAbs = step.natAbs := by omega

end Ordinary.Cuts
