import Std

/-!
The local experiment of "The second rose". Work in prefix coordinates,
with the common anchor at 0. The reading at j is the sum through piece j
at the current step. In the example the interior rule is
  (a,b,c) ↦ ρa + (1-2ρ)b + ρc.
The proofs work for every rule injective in the third argument. No
assumption on the evolution of the distant boundary at k is needed.
-/
namespace Ordinary.Prefix

abbrev Film (α : Type) := Nat → Nat → α

variable {α : Type} {k m t : Nat} {X Y : Film α}

structure Pair (k : Nat) (X Y : Film α) where
  F : α → α → α → α
  cancel : ∀ {a b c d}, F a b c = F a b d → c = d
  anchor : ∀ s, X s 0 = Y s 0
  xStep : ∀ s j, 1 ≤ j → j < k →
    X (s+1) j = F (X s (j-1)) (X s j) (X s (j+1))
  yStep : ∀ s j, 1 ≤ j → j < k →
    Y (s+1) j = F (Y s (j-1)) (Y s j) (Y s (j+1))

-- A change beyond the last observed mark cannot propagate faster
-- than one piece per step, even if the boundary law itself changes.
theorem cone (p : Pair k X Y) (initial : ∀ j, j < k → X 0 j = Y 0 j)
    (s j : Nat) (h : j + s < k) : X s j = Y s j := by
  induction s generalizing j with
  | zero => exact initial j h
  | succ s ih =>
    by_cases z : j = 0
    · simpa [z] using p.anchor (s+1)
    rw [p.xStep _ _ (by omega) (by omega), p.yStep _ _ (by omega) (by omega),
        ih (j-1) (by omega), ih j (by omega), ih (j+1) (by omega)]

-- Equality on an m by (t+1) rectangle gives the first m+t sums at step 0.
theorem expand (p : Pair k X Y) (positive : 1 ≤ m) (room : m + t ≤ k)
    (obs : ∀ s, s ≤ t → ∀ j, j ≤ m → X s j = Y s j) :
    ∀ j, j ≤ m + t → X 0 j = Y 0 j := by
  induction t generalizing m with
  | zero => exact obs 0 (by omega)
  | succ t ih =>
    have wider : ∀ s, s ≤ t → ∀ j, j ≤ m+1 → X s j = Y s j := by
      intro s hs j hj
      by_cases inside : j ≤ m
      · exact obs s (by omega) j inside
      have h := obs (s+1) (by omega) m (by omega)
      rw [p.xStep _ _ positive (by omega), p.yStep _ _ positive (by omega),
          obs s (by omega) (m-1) (by omega), obs s (by omega) m (by omega)] at h
      rw [show j = m+1 by omega]
      exact p.cancel h
    intro j hj
    exact ih (m := m+1) (by omega) (by omega) wider j (by omega)

-- In fact one needs the entire visible prefix only on the first exposure.
theorem through (p : Pair k X Y) (positive : 1 ≤ m) (room : m + t ≤ k)
    (initial : ∀ j, j ≤ m → X 0 j = Y 0 j)
    (last : ∀ s, s ≤ t → X s m = Y s m) :
    ∀ j, j ≤ m + t → X 0 j = Y 0 j := by
  have obs : ∀ s, s ≤ t → ∀ j, j ≤ m → X s j = Y s j := by
    intro s
    induction s with
    | zero => exact fun _ => initial
    | succ s ih =>
      intro hs j hj
      by_cases z : j = 0
      · simpa [z] using p.anchor (s+1)
      by_cases edge : j = m
      · simpa [edge] using last (s+1) hs
      rw [p.xStep _ _ (by omega) (by omega), p.yStep _ _ (by omega) (by omega),
          ih (by omega) (j-1) (by omega), ih (by omega) j (by omega),
          ih (by omega) (j+1) (by omega)]
  exact expand p positive room obs

theorem recover (p : Pair k X Y) (positive : 1 ≤ m) (room : m ≤ k)
    (initial : ∀ j, j ≤ m → X 0 j = Y 0 j)
    (last : ∀ s, s ≤ k-m → X s m = Y s m) :
    ∀ j, j ≤ k → X 0 j = Y 0 j := by
  intro j hj
  exact through p positive (by omega : m + (k-m) ≤ k) initial last j (by omega)

-- If m marks can supply r exposures each, m*r ≥ k suffices. Use marks
-- at 1, r+1, 2r+1, ... through k. Even a partial last block works.
theorem layout (p : Pair k X Y) (r : Nat) (frames : 1 ≤ r) (enough : k ≤ m*r)
    (obs : ∀ b, b < m → b*r < k → ∀ s, s < r → X s (b*r+1) = Y s (b*r+1)) :
    ∀ j, j ≤ k → X 0 j = Y 0 j := by
  have block : ∀ n, n ≤ m → ∀ j, j ≤ min k (n*r) → X 0 j = Y 0 j := by
    intro n
    induction n with
    | zero =>
      intro _ j hj
      simp at hj
      simpa [hj] using p.anchor 0
    | succ n ih =>
      intro hn j hj
      rw [Nat.succ_mul] at hj
      by_cases known : j ≤ n*r
      · exact ih (by omega) j (by omega)
      have read := obs n (by omega) (by omega)
      apply through (m := n*r+1) (t := j - (n*r+1)) p (by omega) (by omega) _ _ j (by omega)
      · intro i hi
        by_cases edge : i = n*r+1
        · rw [edge]
          exact read 0 (by omega)
        exact ih (by omega) i (by omega)
      · exact fun s hs => read s (by omega)
  intro j hj
  exact block m (by omega) j (by omega)

-- If only the last sum differs initially, this bound is sharp.
theorem first (p : Pair k X Y) (positive : 1 ≤ m) (room : m ≤ k)
    (initial : ∀ j, j < k → X 0 j = Y 0 j) (different : X 0 k ≠ Y 0 k) :
    (∀ s, s < k-m → ∀ j, j ≤ m → X s j = Y s j) ∧
    X (k-m) m ≠ Y (k-m) m := by
  constructor
  · intro s hs j hj
    exact cone p initial s j (by omega)
  intro same
  by_cases edge : m = k
  · subst m
    exact different (by simpa using same)
  apply different
  apply recover p positive room (fun j hj => initial j (by omega)) _ k (by omega)
  intro s hs
  by_cases early : s < k-m
  · exact cone p initial s m (by omega)
  rw [show s = k-m by omega]
  exact same

end Ordinary.Prefix
