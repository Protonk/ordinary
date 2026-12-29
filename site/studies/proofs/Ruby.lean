import Std

/-! A single growth between consecutive readings. Bits run along each
row, starting at the low end. Count unlike neighbours with exclusive or.
The optical calibration that supplies the readings is a separate test. -/
namespace Ordinary.Ruby

def count (r : Nat) := r%2 + (r/2)%2 + (r/4)%2 + (r/8)%2
def large (s : Nat) := count s + count (s/16) + count (s/256)
def across (r : Nat) := count (r ^^^ (r/2 % 8 + r%2 * 8))
def contacts (s : Nat) :=
  20 - (across s + across (s/16) + across (s/256) +
        count (s ^^^ s/16) + count (s/16 ^^^ s/256))
def score (s : Nat) :=
  let mismatches := large (s ^^^ 0xA5A)
  (2 * mismatches - 12) + (12 - 2 * mismatches)

def gate (s i : Nat) : Bool :=
  let bit := fun j => s / 2^j % 2
  let row := i/4 * 4
  bit (row + (i+1)%4) + bit (row + (i+3)%4) +
    (if i ≥ 4 then bit (i-4) else 0) + (if i < 8 then bit (i+4) else 0) > 0

def pairs (s : Nat) : List (Nat × Nat) :=
  if large s == 7 && contacts s == 6 then
    (List.range 12).filterMap fun i =>
      let t := s ^^^ (2^i)
      if gate s i && large t == 8 && contacts t == 6 then some (s,t) else none
  else []

def allPairs := (List.range 16).flatMap fun a =>
  (List.range 16).flatMap fun b =>
    (List.range 16).flatMap fun c => pairs (256*a + 16*b + c)

theorem fromReadings {s i t : Nat} (bounded : s < 4096) (site : i < 12)
    (enabled : gate s i) (change : t = s ^^^ (2^i))
    (before : large s = 7) (after : large t = 8)
    (left : contacts s = 6) (right : contacts t = 6) :
    (s,t) ∈ allPairs := by
  unfold allPairs
  refine List.mem_flatMap.mpr ⟨s/256, List.mem_range.mpr (by omega), ?_⟩
  refine List.mem_flatMap.mpr ⟨s/16%16, List.mem_range.mpr (by omega), ?_⟩
  refine List.mem_flatMap.mpr ⟨s%16, List.mem_range.mpr (by omega), ?_⟩
  rw [show 256*(s/256) + 16*(s/16%16) + s%16 = s by omega]
  simp only [pairs, before, left, beq_self_eq_true, Bool.and_self, if_true]
  refine List.mem_filterMap.mpr ⟨i, List.mem_range.mpr site, ?_⟩
  simp [← change, enabled, after, right]

set_option maxHeartbeats 3000000 in
set_option maxRecDepth 8192 in
theorem four : allPairs = [(1927,1959),(2891,2907),(3373,3501),(3614,3678)] := by
  decide +kernel

theorem order (s t : Nat) (h : (s,t) ∈ allPairs) : score s = 6 ∧ score t = 8 := by
  rw [four] at h
  simp only [List.mem_cons, List.not_mem_nil, or_false, Prod.mk.injEq] at h
  rcases h with ⟨rfl,rfl⟩ | ⟨rfl,rfl⟩ | ⟨rfl,rfl⟩ | ⟨rfl,rfl⟩ <;> decide

end Ordinary.Ruby
