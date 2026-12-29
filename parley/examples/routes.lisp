; A small mixed-radix trip. Ask at the turnaround, then at home.
(study excursion
  (admit walk 620 ())
  (weigh any)
  (apparatus exact)
  (ask (precision resume (via (nearest 11 2) (nearest 12 2) (nearest 10 2))) (value))
  (ask (precision resume (via (nearest 12 2) (nearest 11 2) (nearest 10 2))) (value))
  (require (precision resume (via (nearest 11 2) (nearest 12 2) (nearest 10 2)
                                  (nearest 12 2) (nearest 11 2) (nearest 10 2))) (value))
  (require (precision resume (via (nearest 12 2) (nearest 11 2) (nearest 10 2)
                                  (nearest 11 2) (nearest 12 2) (nearest 10 2))) (value)))

; The last conversion has three places throughout. Change only the stop en route.
(study false-tie
  (admit walk 37/32 ())
  (weigh any)
  (apparatus exact)
  (design (precision resume (via (nearest 2 3 8) (nearest 2 3))) (value (nearest 2 3)))
  (require (precision resume (via (odd 2 5) (nearest 2 3))) (value (nearest 2 3))))
