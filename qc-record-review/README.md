# Can a date identify a lab result?

A laboratory record reconciliation exercise by Cathy Liu. Open `index.html` locally or serve this directory as static files. No runtime dependencies, analytics, uploads or network calls are required for the analysis.

## Reproduce

With Python 3.8 or later, run `python3 reproduce.py`. This downloads [MASS.DAT](https://www.itl.nist.gov/div898/handbook/datasets/MASS.DAT), checks the file fingerprint, validates fixed fields, regenerates the numerical data in `data.js` and independently tests both reference sets and three import choices. For a local source file, run `python3 reproduce.py /path/to/MASS.DAT`.

The 217 measurements are from Carroll Croarkin’s public [NIST/SEMATECH e-Handbook case study](https://www.itl.nist.gov/div898/handbook/mpc/section3/mpc3521.htm). Only reported date, check value and residual standard deviation vary. Standard and design are both 41 and the balance is 12. Measurement 1 is physical line 26. Values use the microgram convention of the handbook chart. The script uses all source rows in their given order.

The [companion R code](https://www.itl.nist.gov/div898/handbook/mpc/section3/mpc3521.r) selects 99 measurements before 1985. The alternative takes the first 117, following the count in the text. Neither choice changes which two subsequent observations cross the mean ± three sample standard deviations. Only the post-baseline set is subject to the hypothetical import. Keeping the first record for each reported date drops 18 rows, including row 154. Keeping the last loses 18 rows even though both flags remain.

Native run identifiers and investigation records are unavailable. A repeated time value need not imply duplicate measurements. The exercise models no particular company process, provides no validated decision rule and establishes no finding of data loss in the source laboratory. Implementation and testing were AI-assisted.
