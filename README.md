# CampusTown Home Sales Explorer

## What this site is for
This site was created using GitHub-Copilot Fusion-GPT-6 Luna.

An interactive dashboard for exploring completed home sales in 18 U.S. cities and towns. Global filters cover campus area, city, year and sale dates, bedrooms, price, campus distance, and reported home features. Median-price and sales summaries update with the filters. Visitors can share a filtered URL, explore sale locations on a clickable map, compare two cities or campus areas, and sort the city results table. Distance bounds can be adjusted with synchronized sliders and number inputs; blank garage, basement, or fireplace values are treated as unknown. Light and dark themes are available.

Questions 1–6 are computed from the full dataset, independent of dashboard filters. Q1 uses valid-price sales by city and state. Q2 uses all prices; Q3 compares city mean-price ranks with all prices and with valid prices. Q4 compares campus-area median prices in 2024 and 2025 using valid prices; Q5 uses sales with both listing and contract dates; Q6 sums tax and sale prices over valid-price sales whose positive tax is below 10% of the sale price.

Questions 7–10 have dedicated interactive controls, and each written answer and chart responds to the selected settings. Q7 compares city median prices for an exact bedroom count; Q8 compares city median days on market within an entered price range; Q9 counts sales by month for a selected city and year. Q7–Q9 also show supporting tables. Q10 reports the median distance and matching sale count for a selected campus area, maximum budget, and minimum bedroom count.

The Insights section includes a data-quality analysis showing how the valid-price scope affects results, plus a project-specific reflection on using a coding agent versus a notebook. The “How to read these numbers” section explains the analysis rules, missing-value handling, and source limitations, and cites the dataset. Across Q1–Q10, visualizations include multiple chart types, with answer cities or campus areas highlighted.

## Live site

https://carrolljimmy784-jpg.github.io/campustown-home-sales-visualized/

## Data notes

All 35,442 source rows are retained for filtered sale counts and the map. Price summaries and price charts include sales from $10,000 through $5,000,000, inclusive; other price values remain visible as flagged map points. Days on market is `contract_date - list_date`; sales missing either date are excluded, not counted as zero. Price per square foot excludes missing or zero living area. Reported-feature filters do not treat missing values as “no.” The source warns that prices, property details, and dates were not independently verified against county records. See `docs/data_description_sheet.md` for the full data notes.

The reusable API in `js/data.js` caches the CSV load, preserves the source CSV fields alongside typed camel-case aliases, keeps the full and filtered row arrays separate, and validates that `listing_id` values are unique. It exports `getAllRows()`, `getFilteredRows()`, `setFilteredRows(rows)`, `getValidPriceRows([rows])`, `median(values)`, `mean(values)`, `calculateDaysOnMarket(row)`, `getYear(row)`, `getMonth(row)`, `groupByCity([rows])`, and `groupByCampus([rows])`. Grouping helpers return `Map` objects of key to row arrays; with no argument, they use the current filtered set. `getMonth()` returns calendar months numbered 1–12. Rows are never deduplicated by address.

## Tools we used

Plain HTML, CSS, and modular JavaScript; Plotly.js for charts and map; Papa Parse for CSV loading. Both libraries load from public CDNs. GitHub Pages publishes the files as-is.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.
