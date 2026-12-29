; Make the same observation of two exact walks. Now take one away.
(study one-away
  (admit walk sqrt2
    (half half half half half half half inc inc half)
    (half half half half half half half inc inc dec))
  (weigh any)
  (apparatus exact)
  (design  (precision (decode 0) (nearest 2 1 12)) (digit dec))
  (design  (precision resume     (nearest 2 1 12)) (digit dec))
  (ask     (precision (decode 0) (nearest 2 8)) (bin 200) (digit dec))
  (require (precision (decode 1) (nearest 2 8)) (bin 200) (digit dec))
  (require (precision (decode 0) (grs 7 guard)) (digit dec))
  (require (precision resume (grs 7)) (value (nearest 2 7)))
  (ask     (precision resume (odd 2 10)) (digit dec))
  ; At six bits R matters to the digit question, even though S is known.
  (ask     (precision (decode 0) (grs 6 guard)) (digit dec))
  (require (precision (decode 0) (grs 6)) (digit dec)))

; A different preparation moves the two prices apart.
(study three-more-halves
  (admit walk sqrt2
    (half half half half half half half half half half inc inc half)
    (half half half half half half half half half half inc inc dec))
  (weigh any)
  (apparatus exact)
  (design (precision (decode 0) (nearest 2 1 18)) (digit dec))
  (design (precision resume     (nearest 2 1 18)) (digit dec)))

; Same code and arithmetic on the eleven reachable signed positions.
(study on-the-sill
  (admit slips window)
  (weigh any)
  (apparatus exact)
  (ask     (precision (decode 0) (nearest 2 2)) (sign) (digit))
  (require (precision (decode 1) (nearest 2 2)) (sign) (digit))
  (design  (precision resume     (nearest 2 1 4)) (digit))
  (require (precision resume (grs 1)) (value (nearest 2 1))))

; Put back a single earlier conversion. Now sticky decides a tie.
(study almost-the-same-preparation
  (admit walk sqrt2 () ((chop 2 7)))
  (weigh any)
  (apparatus exact)
  (ask     (precision (decode 0) (grs 5 guard round)) (value (nearest 2 5)))
  (require (precision resume (grs 5)) (value (nearest 2 5))))
