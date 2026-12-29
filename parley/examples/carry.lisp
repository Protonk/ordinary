; Grow site 7, make two slips, shrink site 7.
(study one-direction
  (admit slips 2)
  (weigh any)
  (apparatus exact)
  (ask     (carry) (square) (square))
  (require (carry) (net)    (square)))

(study both-directions
  (admit slips 2)
  (weigh thermal)
  (apparatus exact)
  (require (carry) (square) (square)))

; Forgetting variance can fail even with a perfect mean.
(study three
  (admit slips 3)
  (weigh thermal)
  (apparatus exact)
  (ask     (carry) (net) (net) (square))
  (require (carry) (net) (net square) (square)))

; Register exactly where the first thousand seconds leave a slip open.
(study five
  (admit slips window)
  (weigh thermal)
  (apparatus exact)
  (require (carry) (square) (square) (square) (square) (square))
  (ask     (carry) (square) (square) (square) (square) (home)))

; Through the old four-path reunion, use each record once.
(study meeting
  (admit astra rows+bonds)
  (weigh any)
  (apparatus exact)
  (ask     (carry 1 4 6) (ever ordered) (none)         (ever ordered))
  (require (carry 1 4 6) (ever ordered) (ever ordered) (ever ordered)))
