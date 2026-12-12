# Agent log

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```

## 2026-12-09: Building the interactive sales explorer

- **Asked:** "Read AGENTS.md and docs/data_description_sheet.md completely before making any changes.
Analyze data/college_town_home_sales.csv help me build a GitHub Pages website using HTML, CSS, JavaScript, and Plotly.js.

Dataset contains:
- listing_id
- sale_price
- sale_date
- contract_date
- list_date
- city
- state
- university
- bedrooms
- miles_to_campus
- tax_annual_amount
- latitude
- longitude
- garage
- basement
- fireplace
- living_area
- year_built

Create a project architecture that supports:

1. Global filtering
2. Dynamic calculations
3. URL-shareable filter state
4. Interactive charts
5. Interactive map
6. Responsive design
7. Light and dark mode

Use modular JavaScript files.

Suggest folder structure and data flow before generating code."
- **Agent produced:** Read the project and data instructions, inspected the CSV schema and records, proposed the architecture and price-quality policy, then implemented a static dashboard using the actual CSV column names. The user approved excluding prices below $1,000 and above $5,000,000 from price summaries.
- **Checked or changed:** Kept all dataset files and the Pages workflow unchanged. `git diff --check` passes, and requests for the local HTML, CSS, JavaScript, and CSV returned HTTP 200. Browser validation was unavailable after browser access was declined, and no JavaScript runtime was installed. The first page draft called the dataset 14 towns; checking the CSV's distinct city values showed 18, so I changed the page to calculate and display the count dynamically and corrected the README.

## 2026-12-09: Adding reusable data-processing helpers

- **Asked:** "Read AGENTS.md and docs/data_description_sheet.md completely before making any changes.: Create a reusable JavaScript data processing module for the college-town home sales dataset.

Requirements:

- Load CSV data once.
- Store original dataset separately from filtered data.
- Create helper functions:
  - getValidPriceRows()
  - getAllRows()
  - median()
  - mean()
  - calculateDaysOnMarket()
  - getYear()
  - getMonth()
  - groupByCity()
  - groupByCampus()

Rules:
- Valid sale_price is between $10,000 and $5,000,000 inclusive.
- listing_id is unique.
- Never remove rows because addresses match.
- Days on market = contract_date - list_date.
- Blank dates are missing values, not zero.
- Year and month come from sale_date.
- Median should be the default statistic.

Use modular JavaScript."
- **Agent produced:** Extended `js/data.js` with the reusable helper API, cached CSV loading, unique-ID validation, and separate original/filtered arrays. Updated metrics, charts, map, and documentation to use the inclusive $10,000–$5,000,000 price range.
- **Checked or changed:** Verified all 35,442 CSV `listing_id` values are unique and counted 35,371 prices within the inclusive range (including four exactly at $10,000 and two at $5,000,000). Static checks passed for all helper exports, page references, and element IDs. No JavaScript runtime was available to execute the helpers; the dataset files and Pages workflow remain unchanged.

## 2026-12-09: Implementing graded question 1

- **Asked:**

```text
For upcoming prompts remember this - Use these rules for all graded questions unless a question says otherwise. They are what make the answers checkable.

- **Price scope:** analyze sales with a `sale_price` from $10,000 to $5,000,000, inclusive. This is a scope rule, not a claim that every other price is wrong. It removes clear errors, such as a $0 sale, along with a small number of very high sales, some of which are real luxury homes. In the questions below, a "valid price" means a price in this range. Questions 2 and 3 tell you when to use all rows instead.
- **Campus area** means the `university` column (11 values). **City** means city and state together, for example "Champaign, IL" (18 values).
- **Days on market** is `contract_date` minus `list_date`, in days. Use only rows that have both dates. A blank date is not zero.
- **Year** and **month** come from `sale_date`.
- Use the **median** unless a question asks for the mean.
- Rounding is up to you. Whole dollars make sense for prices, and any number of decimals is accepted for every answer, as long as it matches the answer key when both are rounded the same way: whole dollars for prices and one decimal for everything else.
- Never remove rows because two sales share a street address. `listing_id` is the key.
- When two or more cities or campus areas tie, report all of them. . . Now: Review the existing project architecture and implement Q1.

Question:
Which city has the highest median sale price?

Requirements:

- Q1 must always use the full dataset under the assignment rules.
- Use only sales with sale_price between $10,000 and $5,000,000 inclusive.
- Compute median sale price for every city.
- City is city + state.
- Determine which city has the highest median sale price.
- Display a written answer with the exact values.
- Create a chart showing every city's median sale price.
- Highlight the winning city in an accent color.
- Add labels or tooltips showing the median values.
- Reuse existing modules whenever possible.
- Do not rewrite the current architecture.

Tell me which files you modified and why.
```
- **Agent produced:** Added an independent Q1 answer and Plotly chart. The answer is computed from all rows with valid prices, grouped by city and state, regardless of dashboard filters.
- **Checked or changed:** CSV analysis found 35,442 total rows, 35,371 valid-price sales, and 18 city/state groups. Davis, CA has the highest median at $889,000, based on 941 valid-price sales. Source data and Pages workflow were not changed.

## 2026-12-11: Implementing graded question 2

- **Asked:** "Recall the rules and directions that I sent you in our past conversations. Then, continue with the next deliverable: 1. **Q2.** Using all rows (no price rule), which city's mean sale price is furthest above its median, as a percent of the median? Show the mean and median of every city, and explain in one or two sentences what causes the largest gap. Compute the gap as (mean minus median) divided by the median."
- **Agent produced:** Added an independent Q2 answer, gap chart, and full 18-city mean/median table. The calculation uses every row and groups city and state together; no price filter is applied.
- **Checked or changed:** Standard-library CSV analysis confirmed 35,442 rows across 18 city/state groups. Athens, GA has the largest gap: mean $491,377, median $370,000, and gap 32.8%. The upper tail is evident in four Athens sales above $5 million, including one $81.51 million sale. Source data and Pages workflow were not changed.

## 2026-12-11: Fixing Q2 chart overlap and completeness

- **Asked:** "Q2 does not load in correctly, it gets covered by the chart from question 1 and also does not fully calculate what is asked"
- **Agent produced:** Increased Q1 and Q2 chart containers to the actual Plotly-rendered height so Q1 no longer spills over the following section. Added a per-city sale count, tied-winner handling, and a dynamic upper-tail explanation based on the winning city's all-row prices.
- **Checked or changed:** Confirmed the original CSS left chart containers at 320px while Plotly rendered charts at 576–600px, causing the overlap. Browser validation now shows Q1's card ends exactly where Q2 begins, both chart containers are 600px tall on desktop and mobile, and Q2 renders 18 city rows totaling all 35,442 sales. `git diff --check` passes.

## 2026-12-11: Implementing graded questions 3–6

- **Asked:**

```text
Remember the rules that have been previously stated and revert back to the price rules as stated in each question. Where it would seem fitting, incorporate a different chart such as bar, line, scatter, histogram, box plot, or slope chart. Now, continue with the coding as answer the following questions:                                  **Q3.** Rank the cities by mean sale price twice: once using all rows, and once using only sales with a `sale_price` from $10,000 to $5,000,000, inclusive. Which cities change rank, and by how many positions? Rank 1 is the highest mean.
**Q4.** For each campus area, what was the percent change in median sale price from 2024 to 2025? Which campus area had the largest increase, and which campus areas had a decrease?
**Q5.** For each campus area, what is the median days on market? Which campus area is the slowest (highest median), and which is the fastest (lowest median)?
**Q6.** For each campus area, what is the total annual property tax as a percent of the total sale price? Add up `tax_annual_amount` and add up `sale_price` for the campus area, then divide the first sum by the second. Use rows with a valid price and a `tax_annual_amount` greater than 0 and less than 10% of the sale price. A few tax amounts are obvious errors (one is $1,000,000,000), and a single one would distort a sum. Which campus area has the highest tax burden, and which has the lowest?
```
- **Agent produced:** Added independent Q3–Q6 analyses with a slope chart for rank changes and bar charts for campus-area price changes, days on market, and tax burden. Added full city/campus tables and documented each question’s distinct scope in the page and README.
- **Checked or changed:** Independent CSV calculations and browser-rendered outputs agree: Q3 has three rank changes (Athens +2, Madison −1, State College −1); Q4’s largest increase is University of Illinois Urbana-Champaign (+7.6%), with decreases at UC Davis and UNC Chapel Hill; Q5’s slowest is University of Georgia (27 days), and four campuses tie fastest at 7 days; Q6’s highest burden is University of Illinois Urbana-Champaign (1.93%) and lowest is Purdue (0.63%). Browser checks confirmed 18 Q3 city rows, 11 rows for each campus question, 28,042 dated sales for Q5, and 34,683 qualifying rows for Q6, with no chart-status errors. `git diff --check` passes.
