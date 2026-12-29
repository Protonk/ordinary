import Std

namespace Ordinary.Precision

/- A signed integer numerator cannot square to twice the square of
   a positive denominator. Use descent so no coprimality is assumed. -/
private theorem evenOfSquare (m n : Int) (h : m*m = 2*n) : m % 2 = 0 := by
  have eq := Int.mul_emod m m 2
  have c : m % 2 = 0 ∨ m % 2 = 1 := by omega
  rcases c with e | e
  · exact e
  · rw [e] at eq
    omega

theorem irrational (m n : Int) (pos : 0 < n) : m*m ≠ 2*(n*n) := by
  intro h
  have hm := evenOfSquare m (n*n) h
  have half : n*n = 2*((m/2)*(m/2)) := by
    have a : m = 2*(m/2) := by omega
    rw [a] at h
    grind
  have hn := evenOfSquare n ((m/2)*(m/2)) half
  apply irrational (m/2) (n/2) (by omega)
  have a : n = 2*(n/2) := by omega
  rw [a] at half
  grind
termination_by n.toNat
decreasing_by omega

-- (a + b√2) / d. No reduction to lowest terms is needed.
structure Exact where
  a : Int
  b : Int
  d : Int

inductive Move where
  | inc | dec | half | double

def step (x : Exact) : Move → Exact
  | .inc => {x with a := x.a + x.d}
  | .dec => {x with a := x.a - x.d}
  | .half => {x with d := 2*x.d}
  | .double => {x with a := 2*x.a, b := 2*x.b}

def start : Exact := ⟨0, 1, 1⟩

theorem positive (w : List Move) (x : Exact) (hb : 0 < x.b) (hd : 0 < x.d) :
    0 < (w.foldl step x).b ∧ 0 < (w.foldl step x).d := by
  induction w generalizing x with
  | nil => exact ⟨hb, hd⟩
  | cons m w ih =>
    rw [List.foldl_cons]
    apply ih <;> cases m <;> simp [step] <;> omega

-- Equality with u/v requires (u*d − a*v)² = 2*(b*v)².
-- Even this necessary condition fails, for all positive denominators.
theorem noRational (w : List Move) (u v : Int) (hv : 0 < v) :
    let x := w.foldl step start
    (u*x.d - x.a*v)*(u*x.d - x.a*v) ≠ 2*((x.b*v)*(x.b*v)) := by
  have pos := positive w start (by decide) (by decide)
  exact irrational _ _ (Int.mul_pos pos.1 hv)

theorem noFiniteTail (w : List Move) (u : Int) (p : Nat) :
    let x := w.foldl step start
    let v := (2:Int)^p
    (u*x.d - x.a*v)*(u*x.d - x.a*v) ≠ 2*((x.b*v)*(x.b*v)) :=
  noRational w u _ (Int.pow_pos (by decide))

-- The absolute decimal mantissa discards both sign and decade.
-- Positive √2 coefficients forbid the sign ambiguity. Their ratios
-- are powers of two, forbidding every nontrivial decade shift.
def Dyadic (x : Exact) : Prop :=
  ∃ i j : Nat, x.b = 2^i ∧ x.d = 2^j

theorem dyadic (w : List Move) (x : Exact) (h : Dyadic x) :
    Dyadic (w.foldl step x) := by
  induction w generalizing x with
  | nil => exact h
  | cons m w ih =>
    obtain ⟨i,j,hi,hj⟩ := h
    rw [List.foldl_cons]
    apply ih
    cases m with
    | inc | dec => exact ⟨i,j,hi,hj⟩
    | half => exact ⟨i,j+1,hi,by simp [step, hj, Int.pow_succ, Int.mul_comm]⟩
    | double => exact ⟨i+1,j,by simp [step, hi, Int.pow_succ, Int.mul_comm],hj⟩

private theorem noFive (i : Nat) (z : Int) : (2:Int)^i ≠ 5*z := by
  induction i generalizing z with
  | zero => simp only [Int.pow_zero]; omega
  | succ i ih =>
    rw [Int.pow_succ]
    intro h
    exact ih (z/2) (by omega)

private theorem independent (a b : Int) (h : a*a = 2*(b*b)) :
    a = 0 ∧ b = 0 := by
  have hb : b = 0 := by
    by_cases pos : 0 < b
    · exact (irrational a b pos h).elim
    by_cases neg : b < 0
    · exact (irrational a (-b) (by omega) (by grind)).elim
    omega
  subst b
  simp_all
  exact (Int.mul_eq_zero.mp h).elim id id

-- Orient the two positions so the decade multiplier is integral. The
-- premise is obtained by squaring after clearing the denominators.
theorem sameMantissa (w v : List Move) (k : Nat) (s : Int) (hs : s = 1 ∨ s = -1) :
    let x := w.foldl step start
    let y := v.foldl step start
    let scale := s*10^k
    let a := x.a*y.d - scale*y.a*x.d
    let b := x.b*y.d - scale*y.b*x.d
    a*a = 2*(b*b) →
      k = 0 ∧ s = 1 ∧ x.a*y.d = y.a*x.d ∧ x.b*y.d = y.b*x.d := by
  intro x y scale a b h
  obtain ⟨ha,hb⟩ := independent a b h
  have eq : x.b*y.d = scale*y.b*x.d := Int.sub_eq_zero.mp hb
  have k0 : k = 0 := by
    cases k with
    | zero => rfl
    | succ k =>
      have init : Dyadic start := ⟨0,0,rfl,rfl⟩
      obtain ⟨i,_,hi,_⟩ := dyadic w start init
      obtain ⟨_,j,_,hj⟩ := dyadic v start init
      change x.b = 2^i at hi
      change y.d = 2^j at hj
      rw [hi,hj,← Int.pow_add] at eq
      apply (noFive (i+j) (2*s*10^k*y.b*x.d) ?_).elim
      rw [eq]
      dsimp [scale, Int.pow_succ]
      grind
  subst k
  have s1 : s = 1 := by
    rcases hs with e | e
    · exact e
    have px := positive w start (by decide) (by decide)
    have py := positive v start (by decide) (by decide)
    have p : 0 < x.b*y.d := Int.mul_pos px.1 py.2
    have q : 0 < y.b*x.d := Int.mul_pos py.1 px.2
    simp [scale,e,Int.neg_mul] at eq
    omega
  refine ⟨rfl,s1,?_,?_⟩
  · simpa [scale,s1] using (Int.sub_eq_zero.mp ha)
  · simpa [scale,s1] using eq

-- The last retained bit, guard, round and OR of the remaining bits.
def increment (last guard round sticky : Bool) : Bool :=
  guard && (round || sticky || last)

-- In units of 1/(4*d) of a last place, a remainder has the form
-- (2*g+r)*d + t. The midpoint is 2*d. Increment at the midpoint
-- precisely when the retained significand is odd.
theorem nearest (last g r : Bool) (t d : Nat) (ht : t < d) :
    let u := (2*g.toNat + r.toNat)*d + t
    increment last g r (decide (t ≠ 0)) = true ↔
      2*d < u ∨ (2*d = u ∧ last = true) := by
  cases last <;> cases g <;> cases r <;> simp [increment] <;> omega

theorem guardAlone (last guard round : Bool) :
    increment last guard round true = guard := by simp [increment]

-- With a possible tie, a reader of last, guard and round cannot always decide.
theorem stickyNeeded :
    ¬ ∃ f : Bool → Bool → Bool → Bool,
      ∀ l g r s, f l g r = increment l g r s := by
  rintro ⟨f,h⟩
  have a := h false true false false
  have b := h false true false true
  simp [increment] at a b
  simp [a] at b

end Ordinary.Precision
