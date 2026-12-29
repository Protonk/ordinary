; Withhold sign and decade throughout. What is the cost of measurement?
(study lost-decade
  (admit walk sqrt2
    (half half half half half half half inc inc half)
    (half half half half half half half inc inc dec))
  (weigh any)
  (apparatus exact)
  (require (precision (decode 0) (mantissa)) (value))
  (ask     (precision (decode 0) (mantissa 200)) (digit) (digit dec))
  (design  (precision (decode 0) (mantissa 1 421)) (digit dec)))

; Multiplication by ten hides a whole decade on this other preparation.
(study one-and-ten
  (admit walk 1 () (double double inc double))
  (weigh any)
  (apparatus exact)
  (ask     (precision (decode 0) (mantissa)) (value))
  (require (precision (decode 1) (mantissa)) (value)))
