import Std

namespace Ordinary.Carry

/- An actual next slip and adding the two continuations leave
   different obligations at the preceding cut. -/
theorem signNeeded :
    ¬ ∃ f : Int → Int, ∀ x : Int, x = 1 ∨ x = -1 → f (x*x) = (x+1)*(x+1) := by
  rintro ⟨f,h⟩
  have a := h 1 (Or.inl rfl)
  have b := h (-1) (Or.inr rfl)
  change f 1 = 4 at a
  change f 1 = 0 at b
  omega

-- Integer weights after clearing denominators. Each pair gives the weight
-- at zero and the weight at each of the two signed branches respectively.
abbrev Factor := Int × Int

def brute : List Factor → Int → Int
  | [], x => x*x
  | (h,a)::rest, x =>
      h * brute rest x + a * (brute rest (x-1) + brute rest (x+1))

def mass : List Factor → Int
  | [] => 1
  | (h,a)::rest => (h+2*a) * mass rest

def second : List Factor → Int
  | [] => 0
  | (h,a)::rest => (h+2*a) * second rest + 2*a * mass rest

theorem register (w : List Factor) (x : Int) :
    brute w x = mass w * (x*x) + second w := by
  induction w generalizing x with
  | nil => simp [brute, mass, second]
  | cons p w ih =>
    obtain ⟨h,a⟩ := p
    simp only [brute, mass, second, ih]
    grind

theorem freeRow (n : Nat) (x : Int) :
    brute (List.replicate n (0,1)) x = (2:Int)^n * (x*x + n) := by
  induction n generalizing x with
  | zero => simp [brute]
  | succ n ih =>
    simp only [List.replicate_succ, brute, ih, Int.natCast_succ, Int.pow_succ]
    grind

/- For one fixed suffix, the projected accounts get nonnegative integer
   credits adding to d. Charge a maximizing account d. -/
def total (f : Nat → Int) : Nat → Int
  | 0 => 0
  | n+1 => total f n + f n

def charge (f : Nat → Int) (d : Int) (j i : Nat) := f i - (if i = j then d else 0)

theorem charged (f : Nat → Int) (d : Int) (j n : Nat) :
    total (charge f d j) n = total f n - (if j < n then d else 0) := by
  induction n with
  | zero => simp [total]
  | succ n ih =>
    rw [total, total, ih, charge]
    split <;> split <;> split <;> omega

theorem addTotal (b p : Nat → Int) (n : Nat) :
    total (fun i => b i + p i) n = total b n + total p n := by
  induction n with
  | zero => rfl
  | succ n ih =>
    simp only [total, ih]
    omega

theorem nonpositive (f : Nat → Int) (n : Nat) (h : ∀ i, i < n → f i ≤ 0) :
    total f n ≤ 0 := by
  induction n with
  | zero => simp [total]
  | succ n ih =>
    have := ih (fun i hi => h i (by omega))
    have := h n (by omega)
    rw [total]
    omega

theorem ceiling (b : Nat → Int) (d : Int) (n j : Nat) (hj : j < n)
    (h : ∀ i, i < n → -d < b i) :
    b j ≤ total b n + ((n:Int)-1)*d := by
  induction n with
  | zero => omega
  | succ n ih =>
    have step : (((n+1:Nat):Int)-1)*d = ((n:Int)-1)*d + d := by
      rw [Int.natCast_succ]
      grind
    rw [total, step]
    by_cases e : j = n
    · subst j
      suffices lb : ∀ m, m ≤ n → 0 ≤ total b m + (m:Int)*d by
        have := lb n (by omega)
        rw [Int.sub_mul, Int.one_mul]
        omega
      intro m
      induction m with
      | zero => simp [total]
      | succ m prev =>
        intro hm
        have := prev (by omega)
        have := h m (by omega)
        rw [total, Int.natCast_succ, Int.add_mul, Int.one_mul]
        omega
    · have := ih (by omega) (fun i hi => h i (by omega))
      have := h n (by omega)
      omega

theorem accountStep (n j : Nat) (d : Int) (b p : Nat → Int)
    (hd : 0 < d) (hj : j < n)
    (hb : total b n = 0) (hp : total p n = d)
    (lower : ∀ i, i < n → -d < b i) (positive : ∀ i, i < n → 0 ≤ p i)
    (winner : ∀ i, i < n → b i + p i ≤ b j + p j) :
    let after := charge (fun i => b i + p i) d j
    total after n = 0 ∧ ∀ i, i < n → -d < after i ∧ after i ≤ ((n:Int)-1)*d := by
  let f := fun i => b i + p i
  have sum : total f n = d := by rw [addTotal, hb, hp, Int.zero_add]
  have win : 0 < f j := by
    apply Int.lt_of_not_ge
    intro h
    have := nonpositive f n (fun i hi => Int.le_trans (winner i hi) h)
    omega
  have balance : total (charge f d j) n = 0 := by rw [charged, if_pos hj, sum, Int.sub_self]
  have bound : ∀ i, i < n → -d < charge f d j i := by
    intro i hi
    have := lower i hi
    have := positive i hi
    unfold charge
    split
    · subst i
      omega
    · dsimp [f]
      omega
  refine ⟨balance, fun i hi => ⟨bound i hi, ?_⟩⟩
  have := ceiling _ _ _ i hi bound
  rw [balance, Int.zero_add] at this
  exact this

end Ordinary.Carry
