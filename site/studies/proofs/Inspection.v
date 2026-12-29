(** How long does nothing take? Two uses for an advance reading. *)
From Stdlib Require Import List Bool NArith PeanoNat Lia.
Import ListNotations.

Section Passive.
  Context {History Address Reading Answer : Type}.
  Variable sample : History -> Address -> Reading.
  Variable answer : History -> Answer.

  Definition sufficient (ask : bool -> list Address) (mark : History -> bool) :=
    forall h h', mark h = mark h' ->
      (forall i, In i (ask (mark h)) -> sample h i = sample h' i) ->
      answer h = answer h'.

  (** Fix the public prefix. The late reader still receives the bit
      before decoding. Lists can have repeated addresses. *)
  Theorem late_union (ask : bool -> list Address) (mark : History -> bool) k :
    sufficient ask mark ->
    (forall b, length (ask b) <= k) ->
    exists fixed, length fixed <= 2*k /\ sufficient (fun _ => fixed) mark.
  Proof.
    intros H cost. exists (ask false ++ ask true). split.
    - rewrite length_app. specialize (cost false) as A.
      specialize (cost true) as B. lia.
    - intros x y same reads. apply H; [assumption|].
      intros i hi. apply reads, in_or_app.
      destruct (mark x); auto.
  Qed.
End Passive.

(** Addresses are zero-based. We store 6+S to stay in the naturals. *)
Definition addresses := seq 0 12.
Definition size (x : N) i := N.testbit x (N.of_nat i).
Definition right i := 4*(i/4)+(i+1) mod 4.
Definition left i := 4*(i/4)+(i+3) mod 4.
Definition enabled x i :=
  size x (left i) || size x (right i) ||
  ((4 <=? i) && size x (i-4)) || ((i <? 8) && size x (i+4)).
Definition change x i := N.lxor x (N.shiftl 1 (N.of_nat i)).
Definition step x y := existsb (fun i => enabled x i && N.eqb (change x i) y) addresses.
Definition full x := existsb (fun j =>
  forallb (fun i => size x (4*j+i)) (seq 0 4)) [0;1;2].
Definition tally f n := length (filter f (seq 0 n)).
Definition count x := tally (size x) 12.
Definition shifted x := tally
  (fun i => Bool.eqb (size x i) (Nat.even (i + i/4))) 12.
Definition contacts x :=
  tally (fun i => Bool.eqb (size x i) (size x (right i))) 12 +
  tally (fun i => Bool.eqb (size x i) (size x (i+4))) 8.
Definition energy12 x :=
  12 * contacts x + count x * (12 - count x) +
  3 * tally (fun i => Bool.eqb (size x i) (size x (right i + 4))) 8.
Definition mark x := Nat.odd (energy12 x / 6).
Definition dark x :=
  (5 <=? shifted x) && (shifted x <=? 7) && (contacts x <=? 15).
Definition report x := (count x, shifted x, contacts x).
Fixpoint walk (x : N) (l : list N) : bool :=
  match l with
  | [] => dark x
  | y :: ys => dark x && step x y && walk y ys
  end.

(** b selects the energy bit, a the target, f the release route.
    The four prefixes and the two ways out of each are ordinary flips. *)
Definition start : N := 819.
Definition one (b : bool) : N := if b then 563 else 818.
Definition meet (b : bool) : N := if b then 51 else 816.
Definition three (b a : bool) : N :=
  if b then (if a then 55 else 307) else (if a then 1840 else 817).
Definition four (b a : bool) : N :=
  if a then (if b then 63 else 3888) else start.
Definition five (b a f : bool) : N :=
  if f then three b a
  else if b then (if a then 59 else 563) else (if a then 2864 else 818).
Definition prefix b a := [one b; meet b; three b a; four b a].
Definition trail b a f := prefix b a ++ [five b a f; meet b].

Theorem four_words (b a f : bool) :
  walk start (trail b a f) = true /\
  map report (prefix b a) = [(5,5,13);(4,6,14);(5,7,13);(6,6,14)] /\
  mark (three b a) = b /\ existsb full (start :: prefix b a) = a /\
  map energy12 (prefix b a) =
    (if b then [206;212;200;216] else [200;212;206;216]) /\
  report (five b a f) = report (five b (negb a) f) /\
  energy12 (five b a f) = energy12 (five b (negb a) f).
Proof. destruct b, a, f; vm_compute; repeat split. Qed.

Theorem early_site (b a : bool) :
  (if b then size (four b a) 2 else negb (size (four b a) 0)) = a.
Proof. destruct b, a; reflexivity. Qed.

Definition missing i := xorb (size (four false false) i) (size (four false true) i).
Definition route b j := xorb (size (five b false false) j) (size (five b true false) j).
Definition held i j b a f :=
  Bool.eqb (size (four b a) i) (size (five b a f) i) &&
  Bool.eqb (size (five b a f) j) (size (meet b) j).
Definition table i j :=
  let b := missing i in
  let f := route b j in
  Bool.eqb (size (four b false) i) (size (four b true) i) &&
  Bool.eqb (size (five b false f) j) (size (five b true f) j) &&
  held i j b false f && held i j b true f.

Lemma all_clamps : forallb (fun i => forallb (table i) addresses) addresses = true.
Proof. vm_compute. reflexivity. Qed.

(** Choose i before seeing the bit, j after getting both the bit and
    the first local reading. Even allowing a final look at the entire
    common board, the replies cannot identify a. The counts through
    four are fixed; the fifth counts are shared by four_words. *)
Theorem clamped_collision i (next : bool -> bool -> nat) :
  In i addresses -> (forall b v, In (next b v) addresses) ->
  exists b j f,
    next b (size (four b false) i) = j /\
    next b (size (four b true) i) = j /\
    size (four b false) i = size (four b true) i /\
    size (five b false f) j = size (five b true f) j /\
    held i j b false f = true /\ held i j b true f = true.
Proof.
  intros iok valid.
  set (b := missing i).
  set (j := next b (size (four b false) i)).
  exists b, j, (route b j).
  pose proof all_clamps as test.
  rewrite forallb_forall in test. specialize (test i iok).
  rewrite forallb_forall in test.
  specialize (test j (valid b (size (four b false) i))).
  unfold table in test. fold b in test.
  repeat rewrite andb_true_iff in test.
  destruct test as [[[same later] h1] h2].
  rewrite Bool.eqb_true_iff in same, later.
  repeat split; try assumption; try reflexivity.
  rewrite <- same. reflexivity.
Qed.

Theorem no_late_site i (decoder : bool -> bool -> bool) :
  In i addresses ->
  ~ (forall b a, decoder b (size (four b a) i) = a).
Proof.
  intros hi ok.
  destruct (clamped_collision i (fun _ _ => i) hi (fun _ _ => hi))
    as [b [_ [_ [_ [_ [same _]]]]]].
  specialize (ok b) as solve.
  pose proof (solve false) as H. rewrite same, solve in H. discriminate.
Qed.

(** Luna's change of timing. Give the whole board away after just one
    release. A smaller disagreement can disappear in that release. *)
Definition before (b : bool) : list N :=
  if b then [1843;1851;1595]%N else [823;2871;2870]%N.
Definition atFour (b a : bool) : N :=
  if b then (if a then 1599 else 1851) else (if a then 3894 else 2871).
Definition back (b : bool) : N := if b then 1595 else 2870.
Definition newPrefix b a := before b ++ [atFour b a].
Definition newTrail b a := newPrefix b a ++ [back b].

Theorem earlier_reunion (b a : bool) :
  walk start (newTrail b a) = true /\
  map report (newPrefix b a) = [(7,7,13);(8,6,12);(7,5,11);(8,6,12)] /\
  mark (back b) = b /\ existsb full (start :: newPrefix b a) = a /\
  map energy12 (newPrefix b a) =
    (if b then [206;194;188;194] else [200;182;170;182]) /\
  size (atFour b a) (if b then 2 else 10) = a.
Proof. destruct b, a; vm_compute; repeat split. Qed.

Definition passes i b := Bool.eqb (size (atFour b false) i) (size (back b) i)
  && Bool.eqb (size (atFour b true) i) (size (back b) i).

(** For every i the common reply at four, the bit, and the complete
    board at five are consistent with opposite answers. *)
Theorem whole_board_too_late i (decode : bool -> bool -> N -> bool) :
  In i addresses ->
  ~ (forall b a, size (atFour b a) i = size (back b) i ->
      decode b (size (atFour b a) i) (back b) = a).
Proof.
  intros hi correct.
  assert (H : forallb (fun k => passes k false || passes k true) addresses = true)
    by (vm_compute; reflexivity).
  rewrite forallb_forall in H. specialize (H i hi).
  assert (exists b, passes i b = true) as [b he].
  { apply orb_true_iff in H. destruct H; eauto. }
  unfold passes in he. rewrite andb_true_iff, !Bool.eqb_true_iff in he.
  destruct he as [hn hy].
  pose proof (correct b false hn) as no.
  pose proof (correct b true hy) as yes.
  rewrite hn in no. rewrite hy in yes. congruence.
Qed.

(** One message has a finite list of possible pasts. Their weights may
    be unequal. Choose a single Boolean question on those pasts before
    seeing the decoder's answer. A common denominator is harmless. *)
Fixpoint loss (weights : list nat) (question : list bool) (guess : bool) : nat :=
  match weights, question with
  | w :: ws, b :: bs =>
      (if Bool.eqb guess b then 0 else w) + loss ws bs guess
  | _, _ => 0
  end.

Lemma opposite_guesses weights question :
  length weights = length question ->
  loss weights question false + loss weights question true =
    fold_right Nat.add 0 weights.
Proof.
  revert question. induction weights as [|w ws ih].
  - easy.
  - intros [|b bs] h; [discriminate|]. injection h as h.
    specialize (ih bs h). destruct b; simpl; lia.
Qed.

Theorem one_question (weights : list nat) (largest : nat) :
  Forall (fun w => w <= largest) weights ->
  exists question, length weights = length question /\
    forall guess, fold_right Nat.add 0 weights <=
                  largest + 2 * loss weights question guess.
Proof.
  intros bounded. induction bounded as [|w ws hw rest ih].
  - exists []. split; [reflexivity|]. intros. simpl. lia.
  - destruct ih as [bs [len bound]].
    pose proof (opposite_guesses ws bs len) as total.
    pose proof (bound true). pose proof (bound false).
    destruct (Nat.le_ge_cases (loss ws bs true) (loss ws bs false)).
    + exists (false :: bs). split; [simpl; congruence|].
      intros []; simpl; lia.
    + exists (true :: bs). split; [simpl; congruence|].
      intros []; simpl; lia.
Qed.
