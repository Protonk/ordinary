(study meeting
  (admit astra rows+bonds)
  (weigh any)
  (apparatus exact)
  (ask     (keep 4 0) (ever ordered))
  (require (keep 4 0) (when (at 5 ordered) (ever ordered)))
  (require (keep 4 1) (ever ordered))
  (design  (keep 6)   (at 1 ordered) (at 5 ordered))
  (ask     (keep 6 1) (at 1 ordered) (at 5 ordered) (ever ordered)))

; Retain both endings with no extra bits by making the early reading public.
(study known-beginning
  (admit astra rows+bonds (at 1 ordered))
  (weigh any)
  (apparatus exact)
  (require (keep 4 0) (ever ordered)))
