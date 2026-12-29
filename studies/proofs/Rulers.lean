import Std

namespace Ordinary.Rulers

def step (N x : Nat) := if 4*N ≤ 3*x then 3*x/4 else 3*x/2

/-- Ranks run from zero through n-1. The union need not include every
cycle of the grid. The lookup functions are used only at valid ranks. -/
structure Union (N n : Nat) where
  pos : 0 < n
  key : Nat → Nat
  next : Nat → Nat
  grid : ∀ i, i < n → N ≤ key i ∧ key i < 2*N
  sorted : ∀ i j, i < j → j < n → key i < key j
  lands : ∀ i, i < n → next i < n ∧ key (next i) = step N (key i)
  unique : ∀ i j, i < n → j < n → next i = next j → i = j

namespace Union

variable {N n : Nat} (u : Union N n)

def liftRank (i : Nat) := u.next i + if 4*N ≤ 3*u.key i then n else 0

private theorem increasing {i j : Nat} (h : i < j) (b : j < n) :
    u.liftRank i < u.liftRank j ∧ u.liftRank j < u.liftRank i + n := by
  have a := Nat.lt_trans h b
  have gi := u.grid i a
  have gj := u.grid j b
  have ord := u.sorted i j h b
  obtain ⟨bi,ei⟩ := u.lands i a
  obtain ⟨bj,ej⟩ := u.lands j b
  have ne : u.next i ≠ u.next j := fun e => absurd (u.unique i j a b e) (by omega)
  have fwd : u.next j < u.next i → u.key (u.next j) < u.key (u.next i) :=
    fun t => u.sorted _ _ t bi
  have rev : u.next i < u.next j → u.key (u.next i) < u.key (u.next j) :=
    fun t => u.sorted _ _ t bj
  unfold liftRank
  unfold step at ei ej
  split <;> split <;> split at ei <;> split at ej <;> omega

private theorem climb {i j : Nat} (h : i ≤ j) (b : j < n) :
    u.liftRank i + (j-i) ≤ u.liftRank j := by
  induction j with
  | zero => simp [show i = 0 by omega]
  | succ j ih =>
    by_cases e : i = j+1
    · subst i
      simp
    have := ih (by omega) (by omega)
    have := (u.increasing (i := j) (j := j+1) (by omega) b).1
    omega

theorem rotation (i : Nat) (hi : i < n) :
    u.liftRank i = u.liftRank 0 + i := by
  have a := u.climb (Nat.zero_le i) hi
  have b := u.climb (i := i) (j := n-1) (by omega) (by omega)
  by_cases h : 0 < n-1
  · have := (u.increasing h (by omega)).2
    omega
  have : i = 0 := by omega
  simp [this]

theorem nextRank (i : Nat) (hi : i < n) :
    u.next i = (u.liftRank 0 + i) % n := by
  rw [← u.rotation i hi]
  have h := Nat.mod_eq_of_lt (u.lands i hi).1
  unfold liftRank
  split
  · rw [Nat.add_mod_right, h]
  · simp [h]

end Union

/-- A rotation started at slot a, observed at tick t. -/
def slot (n w a t : Nat) := (w*t + a) % n

theorem slot_succ (n w a t : Nat) :
    slot n w a (t+1) = (w + slot n w a t) % n := by
  unfold slot
  rw [Nat.add_mod_mod, Nat.mul_succ]
  congr 1
  omega

theorem residue (n w a t : Nat) :
    slot n w a t % n.gcd w = a % n.gcd w := by
  unfold slot
  rw [Nat.mod_mod_of_dvd _ (Nat.gcd_dvd_left n w)]
  obtain ⟨k,hk⟩ := Nat.gcd_dvd_right n w
  have e : w*t = n.gcd w * (k*t) := by rw [← Nat.mul_assoc, ← hk]
  rw [e, Nat.add_comm, Nat.add_mul_mod_self_left]

theorem distinctTicks {n w a t s : Nat} (hn : 0 < n) (lt : t < s)
    (hs : s < n / n.gcd w) : slot n w a t ≠ slot n w a s := by
  intro e
  have g := Nat.gcd_pos_of_pos_left w hn
  have co := Nat.coprime_div_gcd_div_gcd g
  obtain ⟨u,v,h⟩ := Nat.mod_eq_mod_iff.mp e
  have dvd : n ∣ w*(s-t) := by
    rw [Nat.mul_sub]
    have d := Nat.dvd_sub (Nat.dvd_mul_left n u) (Nat.dvd_mul_left n v)
    have ord := Nat.mul_le_mul_left w (Nat.le_of_lt lt)
    rwa [show w*s - w*t = u*n - v*n by omega]
  have small := Nat.dvd_of_mul_dvd_mul_left g
    (show n.gcd w * (n / n.gcd w) ∣ n.gcd w * (w / n.gcd w * (s-t)) by
      rw [← Nat.mul_assoc, Nat.mul_div_cancel' (Nat.gcd_dvd_left n w),
        Nat.mul_div_cancel' (Nat.gcd_dvd_right n w)]
      exact dvd)
  have := Nat.le_of_dvd (show 0 < s-t by omega) (co.dvd_of_dvd_mul_left small)
  omega

private theorem covers {p : Nat} (f : Nat → Nat)
    (lt : ∀ i, i < p → f i < p)
    (inj : ∀ i j, i < j → j < p → f i ≠ f j) (k : Nat) (hk : k < p) :
    ∃ i, i < p ∧ f i = k := by
  by_cases h : k ∈ (List.range p).map f
  · simpa using h
  have nd : ((List.range p).map f).Nodup := by
    apply List.pairwise_map.mpr
    exact List.pairwise_lt_range.imp_of_mem fun {i j} _ hj e => inj i j e (List.mem_range.mp hj)
  have sub : k :: (List.range p).map f ⊆ List.range p := by
    intro x hx
    apply List.mem_range.mpr
    rcases List.mem_cons.mp hx with rfl | ha
    · exact hk
    obtain ⟨i,hi,rfl⟩ := List.mem_map.mp ha
    exact lt i (List.mem_range.mp hi)
  have := (List.nodup_cons.mpr ⟨h,nd⟩).length_le_of_subset sub
  simp at this
  omega

/-- In a single tour from a, the visited ranks are exactly its residue
class, in some order. Each rank appears once by distinctTicks. -/
theorem interlace {n w a r : Nat} (hn : 0 < n) (hr : r < n) :
    (∃ t, t < n / n.gcd w ∧ slot n w a t = r) ↔ r % n.gcd w = a % n.gcd w := by
  constructor
  · rintro ⟨t,_,rfl⟩
    exact residue n w a t
  intro e
  have g := Nat.gcd_pos_of_pos_left w hn
  have bound : ∀ i, i < n → i / n.gcd w < n / n.gcd w := by
    intro i hi
    rw [Nat.div_lt_iff_lt_mul g, Nat.div_mul_cancel (Nat.gcd_dvd_left n w)]
    exact hi
  have inj : ∀ i j, i < j → j < n / n.gcd w →
      slot n w a i / n.gcd w ≠ slot n w a j / n.gcd w := by
    intro i j h b eq
    apply distinctTicks hn h b (w := w) (a := a)
    have hi := Nat.div_add_mod (slot n w a i) (n.gcd w)
    have hj := Nat.div_add_mod (slot n w a j) (n.gcd w)
    rw [eq, residue] at hi
    rw [residue] at hj
    omega
  obtain ⟨i,hi,he⟩ := covers (fun i => slot n w a i / n.gcd w)
    (fun i _ => bound _ (Nat.mod_lt _ hn)) inj _ (bound r hr)
  refine ⟨i,hi,?_⟩
  have d := Nat.div_add_mod (slot n w a i) (n.gcd w)
  rw [he, residue, ← e] at d
  exact d.symm.trans (Nat.div_add_mod r (n.gcd w))

namespace Union

variable {N n : Nat} (u : Union N n)

/-- The tour is an actual native walk, including at the seam. -/
theorem walk (a t : Nat) :
    u.key (slot n (u.liftRank 0) a (t+1)) =
    step N (u.key (slot n (u.liftRank 0) a t)) := by
  have h : slot n (u.liftRank 0) a t < n := Nat.mod_lt _ u.pos
  rw [slot_succ, ← u.nextRank _ h]
  exact (u.lands _ h).2

theorem returns (a : Nat) (ha : a < n) :
    slot n (u.liftRank 0) a (n / n.gcd (u.liftRank 0)) = a := by
  let w := u.liftRank 0
  let g := n.gcd w
  have e : w * (n / g) = w / g * n := by
    calc
      _ = (w / g * g) * (n / g) := by rw [Nat.div_mul_cancel (Nat.gcd_dvd_right n w)]
      _ = _ := by rw [Nat.mul_assoc, Nat.mul_div_cancel' (Nat.gcd_dvd_left n w)]
  change (w * (n / g) + a) % n = a
  rw [e, Nat.add_comm, Nat.add_mul_mod_self_right, Nat.mod_eq_of_lt ha]

end Union

/-- Strict reading, in slip units, of a cut with k keys below it
in the union. Label a is the minimum rank of its lap. -/
def reading (m a k : Nat) := k / m + if a < k % m then 1 else 0

theorem countPrefix {m a : Nat} (ha : a < m) (k : Nat) :
    ((List.range k).filter fun i => decide (i % m = a)).length = reading m a k := by
  induction k with
  | zero => simp [reading]
  | succ k ih =>
    rw [List.range_succ, List.filter_append, List.length_append, ih]
    unfold reading
    have b := Nat.mod_lt k (show 0 < m by omega)
    by_cases h : k % m + 1 < m
    · have e : (k+1)%m = k%m+1 := by rw [← Nat.mod_add_mod, Nat.mod_eq_of_lt h]
      have d : (k+1)/m = k/m := by
        have := Nat.div_add_mod k m
        have := Nat.div_add_mod (k+1) m
        apply Nat.mul_left_cancel (show 0 < m by omega)
        omega
      rw [d,e]
      simp only [List.filter_cons, List.filter_nil, decide_eq_true_eq]
      by_cases x : k % m = a
      · simp [x]
      by_cases y : a < k % m
      · simp [x,y,show a < k % m + 1 by omega]
      simp [x,y,show ¬ a < k % m + 1 by omega]
    have e : (k+1)%m = 0 := by
      rw [← Nat.mod_add_mod, show k%m+1 = m by omega, Nat.mod_self]
    have d : (k+1)/m = k/m+1 := by
      apply Nat.mul_left_cancel (show 0 < m by omega)
      rw [Nat.mul_succ]
      have := Nat.div_add_mod k m
      have := Nat.div_add_mod (k+1) m
      omega
    rw [d,e]
    simp only [List.filter_cons, List.filter_nil, decide_eq_true_eq]
    by_cases x : k % m = a <;> simp [x] <;> omega

def answers (m a : Nat) (cuts : List Nat) := cuts.map (reading m a)

def code (m a : Nat) (cuts : List Nat) :=
  (cuts.filter fun k => decide (a < k % m)).length

private theorem nested (m a b : Nat) (h : a ≤ b) (cuts : List Nat) :
    code m b cuts ≤ code m a cuts ∧
    (code m b cuts = code m a cuts → answers m a cuts = answers m b cuts) := by
  induction cuts with
  | nil => simp [answers,code]
  | cons k ks ih =>
    obtain ⟨le,eq⟩ := ih
    simp only [answers,code,List.filter_cons,List.map_cons,decide_eq_true_eq,
      List.cons.injEq] at *
    unfold reading
    by_cases x : a < k % m <;> by_cases y : b < k % m <;>
      simp only [x,y,if_true,if_false,List.length_cons] <;> exact ⟨by omega, fun e => ⟨by first | trivial | omega, eq (by omega)⟩⟩

theorem decode (m a b : Nat) (cuts : List Nat) (e : code m a cuts = code m b cuts) :
    answers m a cuts = answers m b cuts := by
  rcases Nat.le_total a b with h | h
  · exact (nested m a b h cuts).2 e.symm
  exact ((nested m b a h cuts).2 e).symm

/-- Any family of labels separated by the same list of probes. -/
def Separated (m : Nat) (cuts labels : List Nat) :=
  labels.Pairwise fun a b => answers m a cuts ≠ answers m b cuts

theorem upper {m : Nat} {cuts labels : List Nat}
    (valid : ∀ a ∈ labels, a < m) (sep : Separated m cuts labels) :
    labels.length ≤ min m (cuts.length+1) := by
  have nd : labels.Nodup := List.Pairwise.imp (fun e h => e (by rw [h])) sep
  have lo := nd.length_le_of_subset
    (show labels ⊆ List.range m from fun _ h => List.mem_range.mpr (valid _ h))
  have unique : (labels.map fun a => code m a cuts).Nodup :=
    List.pairwise_map.mpr (List.Pairwise.imp (fun e h => e (decode _ _ _ _ h)) sep)
  have sub : (labels.map fun a => code m a cuts) ⊆ List.range (cuts.length+1) := by
    intro x hx
    obtain ⟨a,_,rfl⟩ := List.mem_map.mp hx
    exact List.mem_range.mpr (Nat.lt_succ_of_le (List.length_filter_le _ _))
  have hi := unique.length_le_of_subset sub
  simp at lo hi
  omega

/-- Even the first block supplies enough cuts. Clamp surplus probes at
its end, so every probe is available in any nonempty union of laps. -/
theorem sharp (m q : Nat) :
    ∃ cuts : List Nat, cuts.length = q ∧ (∀ k ∈ cuts, k ≤ m) ∧
      Separated m cuts (List.range (min m (q+1))) := by
  let cuts := (List.range q).map fun i => min (i+1) m
  refine ⟨cuts, by simp [cuts], ?_, ?_⟩
  · intro k hk
    obtain ⟨i,_,rfl⟩ := List.mem_map.mp hk
    omega
  unfold Separated
  refine List.Pairwise.imp_of_mem ?_ List.pairwise_lt_range
  intro a b _ hb lt eq
  have bound := List.mem_range.mp hb
  have mem : a+1 ∈ cuts := List.mem_map.mpr ⟨a,List.mem_range.mpr (by omega),by omega⟩
  have h := List.map_inj_left.mp eq (a+1) mem
  unfold reading at h
  rw [Nat.mod_eq_of_lt (show a+1 < m by omega)] at h
  simp [show ¬b < a+1 by omega] at h

/-- The rank cut k can always be realized by a strict grid mark. -/
theorem cutoff {N n k : Nat} (u : Union N n) (b : k ≤ n) :
    ∃ x, N ≤ x ∧ x ≤ 2*N ∧ ∀ i, i < n → (u.key i < x ↔ i < k) := by
  by_cases h : k < n
  · refine ⟨u.key k,(u.grid k h).1,Nat.le_of_lt (u.grid k h).2,?_⟩
    intro i hi
    constructor
    · intro e
      by_cases t : k < i
      · have := u.sorted k i t hi
        omega
      by_cases z : k = i
      · subst k
        omega
      omega
    exact fun t => u.sorted i k t h
  refine ⟨2*N, by omega, by omega, ?_⟩
  intro i hi
  have := (u.grid i hi).2
  omega


/- Concrete witnesses. The checker reads the actual grid rule. Check
adjacent keys only, then prove strict order at every pair of ranks. -/
def checked (N n w : Nat) (key : Nat → Nat) :=
  ∀ i : Fin n, N ≤ key i.val ∧ key i.val < 2*N ∧
    (i.val+1 < n → key i.val < key (i.val+1)) ∧
    key ((w+i.val)%n) = step N (key i.val)

instance (N n w : Nat) (key : Nat → Nat) : Decidable (checked N n w key) := by
  unfold checked
  infer_instance

def certify {N n w : Nat} {key : Nat → Nat} (p : 0 < n)
    (c : checked N n w key) : Union N n where
  pos := p
  key := key
  next i := (w+i)%n
  grid i h := ⟨(c ⟨i,h⟩).1,(c ⟨i,h⟩).2.1⟩
  sorted i j h b := by
    induction j with
    | zero => omega
    | succ j ih =>
      have e : key j < key (j+1) := (c ⟨j,by omega⟩).2.2.1 b
      by_cases eq : i = j
      · rwa [eq]
      exact Nat.lt_trans (ih (by omega) (by omega)) e
  lands i h := ⟨Nat.mod_lt _ p,(c ⟨i,h⟩).2.2.2⟩
  unique i j hi hj eq := by
    change (w+i)%n = (w+j)%n at eq
    obtain ⟨x,y,h⟩ := Nat.mod_eq_mod_iff.mp eq
    have e : i + x*n = j + y*n := by omega
    have := Nat.mod_eq_mod_iff.mpr (show ∃ a b, i+a*n = j+b*n from ⟨x,y,e⟩)
    rwa [Nat.mod_eq_of_lt hi, Nat.mod_eq_of_lt hj] at this

def belowRoot (N : Nat) (keys : List Nat) :=
  (keys.filter fun x => decide (x*x < 2*N*N)).length

def row26 : List Nat :=
  [27, 28, 30, 31, 33, 34, 36, 38, 40, 42, 45, 46, 49, 51]

def grid26 : Union 26 14 :=
  certify (w := 8) (key := fun i => row26.getD i 0) (by decide) (by decide)

theorem film26 :
    grid26.liftRank 0 = 8 ∧ belowRoot 26 row26 = 7 := by decide

def row142 : List Nat :=
  [144, 146, 150, 153, 155, 159, 162, 164, 168, 171, 174, 178, 182, 184, 189, 192, 195, 200, 204, 207, 212, 216, 219, 225, 229, 232, 238, 243, 246, 252, 256, 261, 267, 273, 276, 283]

def grid142 : Union 142 36 :=
  certify (w := 21) (key := fun i => row142.getD i 0) (by decide) (by decide)

theorem film142 :
    grid142.liftRank 0 = 21 ∧ belowRoot 142 row142 = 18 := by decide

def row152 : List Nat :=
  [153, 155, 159, 160, 162, 164, 168, 170, 171, 174, 178, 180, 182, 184, 189, 191, 192, 195, 200, 202, 204, 207, 212, 214, 216, 219, 225, 227, 229, 232, 238, 240, 243, 246, 252, 255, 256, 261, 267, 270, 273, 276, 283, 286, 288, 292, 300, 303]

def grid152 : Union 152 48 :=
  certify (w := 28) (key := fun i => row152.getD i 0) (by decide) (by decide)

theorem film152 :
    grid152.liftRank 0 = 28 ∧ belowRoot 152 row152 = 24 := by decide

theorem twoAtRoot : answers 2 0 [7] = [4] ∧ answers 2 1 [7] = [3] := by decide

theorem fourAtRoot :
    (List.range 4).map (fun a => reading 4 a 24) = [6,6,6,6] ∧
    (List.range 4).map (fun a => answers 4 a [1,2,3]) =
      [[1,1,1],[0,1,1],[0,0,1],[0,0,0]] := by decide


def below (keys : List Nat) (x : Nat) :=
  (keys.filter fun k => decide (k < x)).length

theorem firstCuts :
    [154,157,160].map (below row152) = [1,2,3] ∧
    [142,145,147,151].map (below row142) = [0,1,2,3] := by decide

/-- Keep only the count in one of the three adjacent windows. -/
def window (a i : Fin 3) := reading 3 a.val (i.val+1) - reading 3 a.val i.val

theorem windows : ∀ a i : Fin 3, window a i = if a = i then 1 else 0 := by decide

/-- The reader knows which window survived. A bit selected after the
damage can answer all three probes. A single bit written before the
damage must work with every possible surviving window. -/
def rebuilds (write : Fin 3 → Fin 3 → Bool)
    (read : Fin 3 → Nat → Bool → List Nat) :=
  ∀ a i, read i (window a i) (write i a) = answers 3 a [1,2,3]

theorem afterDamage :
    ∃ write read, rebuilds write read := by
  refine ⟨fun i a => decide (a.val = (i.val+1)%3),
    fun i count bit => answers 3 (if count = 1 then i.val else
      if bit then (i.val+1)%3 else (i.val+2)%3) [1,2,3], ?_⟩
  unfold rebuilds
  decide

theorem beforeDamage :
    ¬ ∃ mark : Fin 3 → Bool, ∃ read, rebuilds (fun _ => mark) read := by
  rintro ⟨mark,read,h⟩
  have conflict (i a b : Fin 3) (e : window a i = window b i)
      (d : answers 3 a.val [1,2,3] ≠ answers 3 b.val [1,2,3]) :
      mark a ≠ mark b := by
    intro eq
    apply d
    rw [← h a i, ← h b i, e]
    exact congrArg (read i (window b i)) eq
  have x := conflict 2 0 1 (by decide) (by decide)
  have y := conflict 1 0 2 (by decide) (by decide)
  have z := conflict 0 1 2 (by decide) (by decide)
  cases h₀ : mark 0 <;> cases h₁ : mark 1 <;> cases h₂ : mark 2 <;>
    simp [h₀,h₁,h₂] at x y z

/-- Stop the test as soon as the native orbit enters the row. -/
def captured (N : Nat) (row : List Nat) : Nat → Nat → Bool
  | 0, x => row.contains x
  | t+1, x => row.contains x || captured N row t (step N x)

def advance (N : Nat) : Nat → Nat → Nat
  | 0, x => x
  | t+1, x => advance N t (step N x)

theorem captureSound {N t x : Nat} {row : List Nat}
    (h : captured N row t x = true) :
    ∃ j, j ≤ t ∧ advance N j x ∈ row := by
  induction t generalizing x with
  | zero => exact ⟨0,by omega,by simpa [captured,advance] using h⟩
  | succ t ih =>
    simp only [captured,Bool.or_eq_true,List.contains_iff_mem] at h
    rcases h with e | e
    · exact ⟨0,by omega,e⟩
    obtain ⟨j,b,hj⟩ := ih e
    exact ⟨j+1,by omega,hj⟩

set_option maxRecDepth 4096 in
set_option maxHeartbeats 2000000 in
theorem captureChecks :
    (∀ i : Fin 26, captured 26 row26 8 (26+i.val) = true) ∧
    (∀ i : Fin 142, captured 142 row142 32 (142+i.val) = true) ∧
    (∀ i : Fin 152, captured 152 row152 32 (152+i.val) = true) := by decide

/-- Peel off the first rounded step. Its remainder contributes at
most three times the unused power of three. No invariant-grid
assumption is needed for this estimate. -/
theorem scaledWalk (N x t : Nat) :
    ∃ D R : Nat, 3^t * x = D * advance N t x + R ∧
      R + 3*3^t ≤ 3*4^t ∧ (0 < t → D % 2 = 0) := by
  induction t generalizing x with
  | zero => exact ⟨1,0,by simp [advance]⟩
  | succ t ih =>
    obtain ⟨D,R,e,b,_⟩ := ih (step N x)
    have one : ∃ d r : Nat, 3*x = d * step N x + r ∧
        (d = 2 ∨ d = 4) ∧ r ≤ 3 := by
      unfold step
      split
      · exact ⟨4,3*x%4,(Nat.div_add_mod _ _).symm,Or.inr rfl,by omega⟩
      exact ⟨2,3*x%2,(Nat.div_add_mod _ _).symm,Or.inl rfl,by omega⟩
    obtain ⟨d,r,h,hd,hr⟩ := one
    refine ⟨d*D,d*R + 3^t*r,?_,?_,?_⟩
    · rw [advance,Nat.pow_succ,Nat.mul_assoc,h,Nat.mul_add,
        Nat.mul_left_comm (3^t) d,e,Nat.mul_add,Nat.mul_assoc d D,Nat.add_assoc]
    · have small := Nat.mul_le_mul_left (3^t) hr
      rw [Nat.pow_succ,Nat.pow_succ]
      rcases hd with rfl | rfl <;> omega
    · intro _
      rcases hd with rfl | rfl <;> omega

theorem gridBound {N x p : Nat} (start : N ≤ x) (positive : 0 < p)
    (lap : advance N p x = x) : N ≤ 3*4^p := by
  obtain ⟨D,R,e,b,even⟩ := scaledWalk N x p
  rw [lap] at e
  have odd : 3^p % 2 = 1 := by
    rw [Nat.pow_mod,show 3%2 = 1 by decide,Nat.one_pow]
  have := even positive
  by_cases h : D < 3^p
  · have le := Nat.mul_le_mul_right x h
    rw [Nat.succ_mul] at le
    omega
  by_cases z : x = 0
  · omega
  have := Nat.mul_lt_mul_of_pos_right (show 3^p < D by omega) (show 0 < x by omega)
  omega

/-- A single grid threshold excludes every period up to P, regardless
of the lap selected or where its observation began. -/
theorem longLaps {N x p P : Nat} (large : 3*4^P < N)
    (start : N ≤ x) (positive : 0 < p) (lap : advance N p x = x) : P < p := by
  have bound := gridBound start positive lap
  by_cases h : p ≤ P
  · have := Nat.mul_le_mul_left 3 (Nat.pow_le_pow_right (by decide : 0 < 4) h)
    omega
  omega

end Ordinary.Rulers
