(study with-diagonals
  (admit astra rows+bonds)
  (weigh any)
  (apparatus exact)
  (design  (latch)      (first ordered))
  (require (latch 9 10) (first ordered)))

(study by-light
  (admit astra optical)
  (weigh any)
  (apparatus exact)
  (ask     (latch 9 10)   (first ordered))
  (design  (latch)        (first ordered))
  (require (latch 8 9 10) (first ordered))
  (design  (latch odd)    (first ordered))
  (design  (latch clock)  (first ordered)))
