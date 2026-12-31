# Can matching counts conceal a records discrepancy?

Independent work sample by Cathy Liu, 31 December 2026. AI assisted with the analysis, writing and code. Open index.html locally, or serve this directory without a build step. No remote library, patient data, image or upload is required. This is a metadata exercise with fictitious requests. No clinical or specimen decisions are supported.

## Source and attribution

Carlos Farkas (2026), [TumorQuantAI breast cancer immunohistochemistry patch dataset for marker quantification and reproducible paper figures, version 1.0](https://doi.org/10.5281/zenodo.21797920). The metadata are adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include selecting four groups, retaining three columns plus source row numbers, grouping by marker, comparing the resulting profiles and simulating requests and replies. These examples are independent of the archive creator and The Alfred.

I used only the [metadata bundle (1.31 MB)](https://zenodo.org/records/21797920/files/TQA_BreastIHC_manifest_bundle.zip?download=1), downloaded 31 December 2026. The author's [deposit validation code](https://github.com/cfarkas/tumorquantai/blob/80f9894dea244e350c53fab798aedde8d84b37d2/bin/zenodo_breast_ihc_deposit.py#L423-L463) documents the relationship between the two manifest tables. I examined the public outputs and wrote an independent check. No TumorQuantAI software was run or embedded.

## Rebuild

Save the linked bundle as manifest.zip. Run the following command from this folder with Python 3.9 or later. Only the standard library is needed.

    python3 build.py /path/to/manifest.zip

The script checks the SHA-256 fingerprint f794c407e3a0f77a4e6d407304d6ff88433999e000e376d9ae6c4c38fc1dd0ec, checks that field aliases are unique, then groups all 1,901 patch_manifest.csv rows by case_alias and marker. It checks every count against the 254 rows in case_marker_counts.csv. It regenerates fields.csv, groups.csv and data.js from that bundle. Each number in fields.csv is the row in patch_manifest.csv, counting the header as row 1.

The five dimensions in groups.csv are H&E, ER, PR, HER2 and Ki-67. Zeros mean no archived field for that label. The source explicitly describes the single group lacking HER2 records as unassessed. The number of fields cannot establish the number of slides, the amount of tissue or a diagnostic finding. The fields need not represent the same location.

## Worked checks

For each group, count how many other groups share its total. Repeat for the ordered vector of five counts. Of 51 groups, 35 share their total and 8 share their complete profile with at least one other group. These are counts of groups, not pairs. The 51 groups have 28 different totals and 46 different profiles. This is an exact description of the release. There is no sampling model or estimate of hospital error frequency.

The four groups below were chosen deliberately. The short code is the first four characters after TQA_BC_ and is used for display and selection only. Matching uses the entire tuple of group alias, field alias and stain label. It ignores order and consumes a requested tuple at most once. The first duplicate is retained in the matching count. Additional copies are reported separately. No clinical identifiers were reconstructed.

| Request | Other group | Request profile | Other profile | Exact matches |
|---|---|---|---|---:|
| 2R5P | KHLK | 3, 3, 3, 4, 3 | 4, 3, 3, 3, 3 | 0 of 16 |
| E5VP | PIRQ | 2, 2, 2, 2, 2 | 2, 2, 2, 2, 2 | 0 of 10 |

Choose the repeated-ID reply for 2R5P. The simulated return list references source row 47 twice, omitting row 48. It retains the same counts under every label but matches only 15 of 16 identifiers. For E5VP the analogous example matches 9 of 10. Omitting the first entry instead produces one missing record and no duplicate. A reversed list matches in full in both groups.

The downloadable review note preserves each list in its original example order. Discrepancy counts are counts of entries. For example, a complete substitution of 16 items produces 16 requested entries absent from the reply and 16 returned entries outside the request. No error is being alleged in the published manifest.
