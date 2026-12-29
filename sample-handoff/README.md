# Can a manifest add up and still be missing a record?

A traceability exercise by Cathy Liu using public field metadata and two simulated dispatch records. Open index.html directly. The page uses no analytics, external scripts, uploads or network calls. This is an independent demonstration, with no employer or patient data.

## Reproduce

Run `python3 build.py` with Python 3.9+ and an internet connection, or supply a local path to the pinned CSV as the first argument. The script verifies the file digest, retains four fields and rewrites data.js in source order. It checks all expected counts and the planted substitution. To run the site, open index.html in a browser. The interface reads the bundled data locally.

Source: [Gorman and Palmer Station LTER, via Horst, Hill and Gorman, palmerpenguins](https://github.com/allisonhorst/palmerpenguins/tree/8957207b78d6ccd1b4654a9dd9c9041b657478ab), CC0 per package README. [Original study](https://doi.org/10.1371/journal.pone.0090081). File inst/extdata/penguins_raw.csv, SHA-256 144f623143c9360fd77322a4f86acb06dc198814dbd2669724c63e6457b907bd. The fields are studyName, Individual ID, Species (first word) and Island. Each row is one observation, regardless of missing measurements. No animal-level inference is made from these labels. Repeated values were also discussed in [upstream issue 102](https://github.com/allisonhorst/palmerpenguins/issues/102).

## Check the four cases

The exact copy and the substitution both contain 344 rows. In the altered manifest only, replace line 79 with register row 167. Both lines carry N38A1, as does an unaffected row 271. Data lines begin at 1, excluding the header.

| Matching rule | Simulated manifest | Rows with unequal counts | Ambiguous rows | One-to-one rows |
|---|---|---:|---:|---:|
| Label | Exact copy | 0 | 268 | 76 |
| Label | Replacement | 0 | 268 | 76 |
| Season and label | Exact copy | 0 | 0 | 344 |
| Season and label | Replacement | 2 | 0 | 342 |

The audit CSV has one row per selected key (190 labels or 344 season-label pairs). Lower priority numbers come first. Pipe-separated values preserve all underlying row numbers. Selecting a label changes only the inspection table. Each square in the figure represents one register row in source order. All scenarios use only keys already in the register. Agreement cannot establish physical identity or custody. This example is unsuitable for release decisions or use with real operational records.
