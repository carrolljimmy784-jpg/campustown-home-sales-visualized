# CampusTown Home Sales Explorer

## Start here (delete this section before you submit)

This repository is your starting point for the Home Sales case. It already holds the dataset, its description sheet, project instructions for your AI coding agent, and outlines of the README and agent log that the case asks for.

1. **Turn on GitHub Pages.** In this repository, open **Settings**, then **Pages**. Under "Build and deployment," set **Source** to **GitHub Actions**. GitHub may suggest workflows to add. Skip them: this repository already has one, `.github/workflows/pages.yml`.
2. **Publish the site.** Open the **Actions** tab and choose **Publish site to GitHub Pages**. Run the workflow manually for the first publication, or push to `main`. When the run shows a green check, the site is available at the URL below. The workflow publishes repository files directly; no build step is required.

    From then on, every push to the main branch publishes the site within a few minutes. If the live site doesn't show a change, open the **Actions** tab. A red X means the publish failed, and the run's log says why.
3. **Open the repository in your AI coding agent.** Its project instructions are in `AGENTS.md`. If your agent reads its instructions from a file with a different name, check its documentation and copy `AGENTS.md` to that name. Add to the instructions as you learn what your agent needs.
4. **Read `docs/data_description_sheet.md`** before you ask the agent for any analysis.
5. **Build in small steps,** as the setup guide describes. Add an entry to `AGENT_LOG.md` each time you work with the agent.
6. **Fill in every section below** before you submit.

| Path | What it is |
|---|---|
| `index.html` | The interactive home sales dashboard. |
| `data/college_town_home_sales.csv` | The dataset, version 1.0: 35,442 rows. Your site reads this file. |
| `data/college_town_home_sales.xlsx`, `.sqlite`, `.duckdb`, `.parquet` | The same data in Excel, SQLite, DuckDB and Parquet formats, with identical values |
| `docs/data_description_sheet.md` | What every column means, and five problems in the data |
| `AGENTS.md` | Project instructions for your AI coding agent |
| `AGENT_LOG.md` | Your agent log |
| `scripts/` | Scripts that make smaller data files for the site |
| `.github/workflows/pages.yml` | Publishes the site to GitHub Pages each time you push to main. It publishes your files as they are. If you switch to a framework that needs a build step, have your agent update it. |

Don't edit any of the five dataset files. Your site needs only the CSV file. The other formats make it easier to check numbers a second way, for example with a pivot table in Excel or a SQL query on the SQLite file. In SQLite and DuckDB, the table is named `home_sales`.

## What this site is for

An interactive dashboard for exploring completed home sales in 18 U.S. cities and towns. Filter by university, city, sale date, bedrooms, campus distance, and reported features; share a filtered URL; compare price and timing patterns; and explore sale locations on a map.

Questions 1–6 are computed from the full dataset, independent of dashboard filters. Q1 uses valid-price sales by city and state. Q2 uses all prices; Q3 compares city mean-price ranks with all prices and with valid prices. Q4 compares campus-area median prices in 2024 and 2025 using valid prices; Q5 uses sales with both listing and contract dates; Q6 sums tax and sale prices over valid-price sales whose positive tax is below 10% of the sale price.

## Live site

https://carrolljimmy784-jpg.github.io/campustown-home-sales-visualized/

## Data notes

All 35,442 source rows are retained for filtered sale counts and the map. Price summaries and price charts include sales from $10,000 through $5,000,000, inclusive; other price values remain visible as flagged map points. Days on market is `contract_date - list_date`; sales missing either date are excluded, not counted as zero. Price per square foot excludes missing or zero living area. Reported-feature filters do not treat missing values as “no.” The source warns that prices, property details, and dates were not independently verified against county records. See `docs/data_description_sheet.md` for the full data notes.

The reusable API in `js/data.js` caches the CSV load, preserves the source CSV fields alongside typed camel-case aliases, keeps the full and filtered row arrays separate, and validates that `listing_id` values are unique. It exports `getAllRows()`, `getFilteredRows()`, `setFilteredRows(rows)`, `getValidPriceRows([rows])`, `median(values)`, `mean(values)`, `calculateDaysOnMarket(row)`, `getYear(row)`, `getMonth(row)`, `groupByCity([rows])`, and `groupByCampus([rows])`. Grouping helpers return `Map` objects of key to row arrays; with no argument, they use the current filtered set. `getMonth()` returns calendar months numbered 1–12. Rows are never deduplicated by address.

## Tools we used

Plain HTML, CSS, and modular JavaScript; Plotly.js for charts and map; Papa Parse for CSV loading. Both libraries load from public CDNs. GitHub Pages publishes the files as-is.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.

## Who did what

Update this section if you are submitting as a team.
