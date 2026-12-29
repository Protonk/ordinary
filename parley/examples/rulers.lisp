; The same rank and wrap film, two different calibrations.
(study seven
  (admit laps 26)
  (weigh any)
  (apparatus exact)
  (require (ruler supplied) (below sqrt2))
  (require (ruler retained) (below sqrt2))
  (ask     (ruler (rebuild film) 0) (below sqrt2))
  (require (ruler (rebuild key) 0) (any)))

; Give the reader a label before the cut. Then let the label arrive late.
(study four
  (admit laps 152)
  (weigh any)
  (apparatus exact)
  (require (ruler (rebuild film) 0) (below sqrt2))
  (design  (ruler (rebuild film)) (below 154/152))
  (design  (ruler (rebuild film)) (below 157/152))
  (design  (ruler (rebuild film)) (below 160/152))
  (ask     (ruler (rebuild film) 1) (below 154/152) (below 157/152) (below 160/152))
  (design  (ruler (rebuild film)) (any))
  (require (ruler (rebuild (readings 154/152 157/152 160/152)) 0) (any))
  (require (ruler (rebuild key) 0) (any))
  (design  (ruler (rebuild (key (nearest 2 5)))) (any))
  (design  (ruler (rebuild (key (nearest 2 7)))) (any)))

; The strip. Each hold leaves a footprint too.
(study five
  (admit slips window)
  (weigh any)
  (apparatus exact)
  (require (ruler retained) (any))
  (design  (ruler (rebuild film)) (any))
  (design  (ruler (rebuild net)) (any)))

(study same-end
  (admit slips window (net -2))
  (weigh any)
  (apparatus exact)
  (design  (ruler (rebuild film)) (below 0))
  (design  (ruler (rebuild (readings 0))) (any))
  (design  (ruler (rebuild film)) (any)))
