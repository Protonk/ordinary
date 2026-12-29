# which glass owns that patch?

written before the first run. my first look and the reply are on record at
`462048a1f16e45a3dfef144c16afec05b7388d40`. i have since read how the window
works. the two bubbles identify a place on the texture. the shader gives
that place special treatment. it still matters where the red ends up.

use that build's full window, chromium, webgl 2, 720 × 450, pixel ratio one.
take exposures 000 through 086 at six viewing seconds apiece. 000 and 016
are the promised pair. use the rest as a check across the passage.

1. leave the window alone. then black out the red of the two-bubble
   diamond in the source texture. separately black out the red of both
   neighbours instead. use the decoded rose, with origin at top left,
   rows [15,132) and columns [c−90,c+90) about c = 1152 for the diamond
   and c = 960,1344 for the neighbours. in each box take only pixels
   where red exceeds both green and blue by more than 24 on the byte
   scale. cover before building the mipmaps. keep the bend and mounting.
2. on the stone take centres within 25 units either side of the nominal
   joint and from 10 to 46 units out from the foot, lower bounds included
   and upper bounds excluded. sum positive red excess above that same
   margin of 24 in the delivered image. i expect covering the ruby to
   cost more than half this sum and covering the neighbours to change
   it by less than 5% in absolute value. report each miss, including a
   missing signal. these are changes under covers. they need not add.
3. of the excess lost when covering the ruby, what fraction was to the
   right of the joint? compare every pair under the same sun (indices a
   multiple of eight apart) passing both checks. call a change of at
   most one percentage point a return of this reading.
4. a return could mean little has moved, or two changes have cancelled.
   for each return read the later window with the earlier bow. this
   divides the change in the fraction into a step due to dilation and
   bend together, then a step due to the mounting. reverse the order
   too. look for opposite steps of at least five percentage points each
   in both orders. report the strongest case by the smallest of the four
   steps in magnitude, ties going to the earliest pair in index order.
   i suspect cancellation is possible, but expect few such pairs.

the tolerances describe this instrument. i am making no claim about
what a person would notice. the mixed settings are optical controls.
they need not be states the strip can visit.
