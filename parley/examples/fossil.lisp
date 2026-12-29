; Ask about the visitor, the impression and the later visitor.
; A cut supplies the current twelve sizes. These are extra bits.
(study the-fourth-move
  (admit fossil optical)
  (weigh any)
  (apparatus exact)
  (design (keep 3) (at 1 (large 8)) (at 3 (large 11)) (at 5 (large 8)))
  (design (keep 6) (at 1 (large 8)) (at 3 (large 11)) (at 5 (large 8)))
  (ask (keep 6 0) (at 3 (large 11))))

; Now supply the complete gate and bond record. Only the impression
; is still in question. At move 3 the specimen answers it for free.
(study the-closed-gate
  (admit fossil gates)
  (weigh any)
  (apparatus exact)
  (require (keep 3 0) (at 3 (large 11)))
  (design (keep 6) (at 3 (large 11))))

(study an-unmarked-return
  (admit fossil rows+bonds)
  (weigh thermal)
  (apparatus exact)
  (ask (mean) (at 3 (large 11))))
