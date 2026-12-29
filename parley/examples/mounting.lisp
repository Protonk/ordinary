; Begin at 347 with the lead seated. The twelve sizes come home twice.
; At the first return we do not get to consult the lead.
(study sizes-home
  (admit mounting gates)
  (weigh any)
  (apparatus exact)
  (design (keep 4) (when (at 5 (large 7)) (at 1 (large 7)))))

; At move 5 the strip tells us which way the second trip went.
; Also require that the lead ends seated. How much past must cross?
(study via-seven
  (admit mounting seated (at 5 (large 7)))
  (weigh any)
  (apparatus exact)
  (require (keep 5 0) (at 1 (large 7))))

(study via-five
  (admit mounting seated (at 5 (large 5)))
  (weigh any)
  (apparatus exact)
  (design  (keep 5) (at 1 (large 7))))

(study before
  (admit mounting gates)
  (weigh thermal)
  (apparatus exact)
  (ask (mean) (at 1 (large 7))))

(study afterwards
  (admit mounting seated)
  (weigh thermal)
  (apparatus exact)
  (ask (mean) (at 1 (large 7))))
