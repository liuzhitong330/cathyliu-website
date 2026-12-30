# Which station had the higher average?

Independent science communication sample by Cathy Liu, December 2026. Uses historical readings only. No EPA endorsement, health advice or regulatory determination. AI assisted with implementation, analysis and drafting.

## Source and reuse

Environment Protection Authority Victoria, [EPA Air Watch All Sites Air Quality Hourly Averages – Yearly](https://discover.data.vic.gov.au/dataset/epa-air-watch-all-sites-air-quality-hourly-averages-yearly), [2024 workbook](https://apps.epa.vic.gov.au/datavic/Data_Vic/AirWatch/2024_All_sites_air_quality_hourly_avg_AIR-I-F-V-VH-O-S1-DB-M2-4-0.xlsx). The data are adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include extracting two stations on three dates, aligning local timestamps, calculating descriptive means and preparing summaries. The original workbook remains with the publisher.

Workbook identifier from Data Info Panel B3 is 2024-01-01_to_2025-01-01_Air_Data_Validated_2025-06-13. SHA-256 of the file accessed 29 December 2026 was 354980c237b222a49d1072b15d3837fab228e4506430c905a969ba0a6e786bcd.

## Reproduce the extract

Download the workbook above and save it as victoria.xlsx outside the published directory. With Python 3.9 or later and openpyxl 3.1 installed, run the following command from this directory, replacing the path with the downloaded workbook’s location.

    python3 build.py /path/to/victoria.xlsx

The script checks the validation label, parameter, units, station names, identifiers, clock, expected rows and numeric precision. If the provider has regenerated the workbook, it checks the selected rows against the bundled data before replacing any outputs. A different extract requires separate editorial review. Serve this directory statically or open index.html directly. The site has no tracking, external scripts or remote requests for observations.

## Check the comparison

Use columns B (datetime_local) and E (SBPM25, µg/m³) in Brighton_10007 and Melbourne CBD_10239. The report labels both clocks identically on these dates. Reported timestamps are used as labels without inferring whether the hour starts or ends there. Blanks remain absent. Each displayed average is the arithmetic mean of the included hourly observations, rounded to two decimals only for display. A shared hour has numeric observations on both sheets. The Data Info Panel describes separate aggregation of five-minute observations by EPA. This example imposes no new validity or public-health threshold.

| May 2024 | Source rows on each sheet | Brighton available mean | CBD available mean | Matched Brighton / CBD | Shared hours |
| --- | --- | ---: | ---: | --- | ---: |
| 19 | 3339–3362 | 5.03 | absent | unavailable | 0 |
| 22 | 3411–3434 | 9.75 | 8.32 | 4.97 / 8.32 | 9 |
| 24 | 3459–3482 | 11.80 | 12.17 | 11.80 / 12.17 | 24 |

On 22 May the shared source rows are 3426–3434. Sum the nine values at each site (44.753 and 74.871) and divide each by nine. A summary using different time windows would reverse the apparent ordering. The purposefully chosen dates illustrate incomplete, absent and complete coverage. They do not estimate the prevalence or cause of missingness. Site means are descriptive, without tests of significance, individual exposure estimates or an inference about the whole city.

Change the audience and download the resulting review text. Each draft uses the common time window, regardless of the chart setting, and leaves review and release fields blank. This checklist is illustrative and does not implement or imply any official approval process.
