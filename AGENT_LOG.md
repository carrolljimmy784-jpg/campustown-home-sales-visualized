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

## 2026-12-14: Implementing Q7–Q10 and adding Insights

- **Asked:** The user supplied these prompts during this work:

```text
Recall the rule sheets attached to this window and the following: Use these rules for all graded questions unless a question says otherwise. They are what make the answers checkable.

- **Price scope:** analyze sales with a `sale_price` from $10,000 to $5,000,000, inclusive. This is a scope rule, not a claim that every other price is wrong. It removes clear errors, such as a $0 sale, along with a small number of very high sales, some of which are real luxury homes. In the questions below, a "valid price" means a price in this range. Questions 2 and 3 tell you when to use all rows instead.
- **Campus area** means the `university` column (11 values). **City** means city and state together, for example "Champaign, IL" (18 values).
- **Days on market** is `contract_date` minus `list_date`, in days. Use only rows that have both dates. A blank date is not zero.
- **Year** and **month** come from `sale_date`.
- Use the **median** unless a question asks for the mean.
- Rounding is up to you. Whole dollars make sense for prices, and any number of decimals is accepted for every answer, as long as it matches the answer key when both are rounded the same way: whole dollars for prices and one decimal for everything else.
- Never remove rows because two sales share a street address. `listing_id` is the key.
- When two or more cities or campus areas tie, report all of them.
```

```text
Q7 to Q10 depend on settings a visitor chooses, such as a number of bedrooms or a price range. For these four, the chart and the written answer must both update when the settings change. Graders will check Q7 to Q10 at settings of their own choosing, so the site must compute the answers from the data rather than show fixed numbers. Q7 to Q10 can have their own controls or reuse the site's filters, as long as a grader can set each input the question names. For Q8 and Q10, let visitors enter any amount (for example with number inputs), not only a few preset ranges. Ranges and limits include their end values, so a maximum budget of $400,000 includes a $400,000 sale. In Q7, Q8, and Q10 the price scope still applies, so a sale above $5,000,000 is never counted, even if a visitor types a higher amount. Q9 uses all rows, as it says. Here is questions 7 thorugh 10:           Q7. For a selected number of bedrooms (exactly that number), which city has the lowest median sale price? Show every city's median sale price and number of sales for that bedroom count.
Q8. For a selected price range, which city has the shortest median days on market? Show every city's median days on market and the number of sales used.
Q9. For a selected city and year, how many sales were recorded in each month, January to December? Use all rows with a sale date. Identify the month with the most sales.
Q10. For a selected campus area, maximum budget, and minimum number of bedrooms, what is the median distance to campus (miles_to_campus), and how many sales meet the conditions?
```

```text
Q7 to Q10 depend on settings a visitor chooses, such as a number of bedrooms or a price range. For these four, the chart and the written answer must both update when the settings change. **Graders will check Q7 to Q10 at settings of their own choosing**, so the site must compute the answers from the data rather than show fixed numbers. Q7 to Q10 can have their own controls or reuse the site's filters, as long as a grader can set each input the question names. For Q8 and Q10, let visitors enter any amount (for example with number inputs), not only a few preset ranges. Ranges and limits include their end values, so a maximum budget of $400,000 includes a $400,000 sale. In Q7, Q8, and Q10 the price scope still applies, so a sale above $5,000,000 is never counted, even if a visitor types a higher amount. Q9 uses all rows, as it says. Here is questions 7-10:

**Q7.** For a selected number of bedrooms (exactly that number), which city has the lowest median sale price? Show every city's median sale price and number of sales for that bedroom count.
**Q8.** For a selected price range, which city has the shortest median days on market? Show every city's median days on market and the number of sales used.
**Q9.** For a selected city and year, how many sales were recorded in each month, January to December? Use all rows with a sale date. Identify the month with the most sales.
**Q10.** For a selected campus area, maximum budget, and minimum number of bedrooms, what is the median distance to campus (`miles_to_campus`), and how many sales meet the conditions?
```

```text
Answer **both** of the following on your site, in a section titled **Insights**. Each answer should be about 150 to 300 words. There is no single right answer. These are graded generously on whether you are specific and support what you say.

You do not have to write these by hand. You can prompt your coding agent to write them, for example by asking it to measure how a data-quality problem affects the results for P1, or by telling it what happened while you worked with it. Read what it writes before you merge: the numbers must match your site, and P2 should describe your own experience.

1. **P1. Data quality (5 points).** Pick one data-quality problem from the "[Five things that will bite youLinks to an external site.](https://github.com/uidfc-business-emerging-technologies/campustown-home-sales-starter/blob/main/docs/data_description_sheet.md#five-things-that-will-bite-you)" section of the data description sheet ([`docs/data_description_sheet.md`Links to an external site.](https://github.com/uidfc-business-emerging-technologies/campustown-home-sales-starter/blob/main/docs/data_description_sheet.md)). Explain how you handled the problem and how it changed your analysis results, if it did. Show the effect with numbers, for example a median, a mean, or a ranking before and after your rule, and include at least one chart or table.
2. **P2. Working with a coding agent (5 points).** Discuss how using a coding agent to perform the analysis was different from performing the analysis yourself with pandas or SQL in a Jupyter notebook, and which method you prefer. Use specific examples from this project, such as a step that went faster, a mistake the agent made and how you caught it, or something that would have been harder in a notebook.
```

```text
Do the insight paragraphs contain the numbers you are referring to? Also, make sure that the agent log is updated with all prompts that I have submitted to you.
```

- **Agent produced:** Added independent, interactive Q7–Q10 calculations and controls, then added an Insights section with a CSV-derived price-scope comparison table and two evidence-based paragraphs. The P1 table and both paragraphs' numeric examples populate from the loaded dataset.
- **Checked or changed:** Browser review confirmed P1 is 168 words and P2 is 193 words. P1 displays the all-row versus valid-price means ($509,380 and $500,972) and medians ($410,000 for both), with 40 low-price and 31 high-price exclusions. P2 displays the $400,000 boundary example (3,017 below the endpoint; 3,035 at the inclusive endpoint; median campus distance 2.7 miles). These figures match independent CSV calculations. During review, an empty bedroom input was identified as potentially coercing to zero and explicit blank validation was added. Mobile layout and `git diff --check` passed.

## 2026-12-14: Completing the feature checklist

- **Asked:**

```text
Analyze this list and review which ones this site already contains, which ones should be added, and which ones should be fixed:
1. **Filters and key numbers.** Filters for campus area or city, year, number of bedrooms, and price range. Key numbers, such as the median sale price and the number of sales, are shown and update automatically when the filters change.
2. **Map filter.** An interactive map that shows the campus or city locations. Selecting a location filters the related charts and numbers to that area. The dataset does not include campus coordinates. Your agent can look up the campus landmarks listed in the [data description sheet], or place each city at the median latitude and longitude of its sales.
3. **Range filter with a slider and number inputs.** A range filter for at least one of living area, distance from campus, or year built, with both a draggable range slider and number inputs for the minimum and maximum, so a visitor can set the range roughly by dragging or exactly by typing. The slider and the inputs stay in sync. A range filter for price is welcome but does not count for this item.
4. **Home feature filter.** Filter by garage, basement, or fireplace. Treat blanks as unknown, not as "no": offer Any, Yes, No, and Unknown as choices.
5. **Shareable filters.** The current filter settings are saved in the page address, so opening a copied link shows the same view.
6. **Side-by-side comparison.** Select two campus areas or cities and compare at least their median sale price and number of sales side by side.
7. **Sortable table.** A results table that sorts when a column header is clicked.
8. **Responsive layout.** The layout, charts, and controls adapt to desktop, tablet, and phone screens. On a phone, nothing should need sideways scrolling.
9. **Light and dark modes.** A toggle switches between light and dark modes. Charts, the map, and controls stay readable in both.
10. **Data and methods section.** A section that states the rules you used (the price rule, how days on market is computed, and how missing values are handled) and cites the dataset. This item also checks that Q1 to Q10 use at least three different chart types.
```

```text
I agree with your review, no begin with making the necessary changes so that your table would say completed next to each numbre.
```

- **Agent produced:** Completed the filter/state integration, city-center map filtering, distance slider and number input synchronization, Any/Yes/No/Unknown feature filters, URL persistence, side-by-side comparison, sortable city table, and mobile table cards. Changed Q5 to a box plot, giving Q1–Q10 bar, slope, and box-plot chart types. Clarified price scope and missing-value handling in the methodology section.
- **Checked or changed:** Browser checks confirmed city-map selection filters to Champaign, the comparison shows two valid-price summaries, sort order changes and updates `aria-sort`, basement/fireplace known and unknown counts partition all 35,442 rows, distance values synchronize both ways, and URL settings restore on reload. Q7–Q10 update at chosen inputs with clear chart statuses. At 320, 375, 768, and 1,280 pixel viewports, document width equals client width; Q5's chart background switches with the light/dark theme. The preview initially served a cached pre-change Q5 script, so a cache-busting query was added and the refreshed page verified 11 box-plot traces. `git diff --check` passes.

## 2026-12-15: Finishing the visual design in three rounds

- **Asked:**

```text
The deliverables look good. The next course of action should be all design choices. I want the site to look like a finished product. Heres a few things to consider changing:
1. Font and font size- the font should enhance the site and make it easy to tell what is headings/bodys (any font change should be free/public)
2. Color Palette- Choose a small, defined set of colors and use it consistently across charts, the map, and controls. Any palette is fine. When a question's answer is one city or a few (for example Q1, Q7, or Q8), highlight those cities in an accent color so the answer stands out, and keep the rest in a quieter color.
1. **Layout and spacing.** Consistent spacing, aligned elements, and clearly separated sections. Nothing feels cramped or scattered.
2. **Controls and interactive details.** Controls are styled to match the site rather than left as plain browser defaults. Sortable column headers use proper icons and show which column is sorted and in which direction, rather than text arrow characters. Buttons and controls respond on hover and show where keyboard focus is.
3. **Chart finish.** Every chart has a title and axis labels, numbers are formatted (for example $410,000 and 7.6%, not 410000 and 0.0755), labels do not overlap or get cut off, tooltips match the site's style, and charts follow the theme in dark mode.
4. **Finishing touches.** A loading message while the data loads, a friendly message when filters match no sales, a real page title in the browser tab, consistent wording and capitalization, and no leftover template or placeholder text.
5. **Design rounds.** Improve the design over at least three rounds after your first working version. Make each round its own commit or pull request with a short description of what changed, so graders can follow the rounds in your commit history.
```

The user approved three separate local design-round commits and asked that no changes be pushed or opened as a pull request.

- **Agent produced:** Round 1 established DM Sans/Manrope typography, shared light/dark palette tokens, and page spacing (`4541653`). Round 2 finished chart titles, axes, number formats, winner highlights, theme-aware tooltips and map styling; it also made small-screen chart labels and plot areas legible (`2b26649`). Round 3 refined controls, replaced text arrows with directional SVG sort icons, and added a friendly empty-results message. The existing loading message and browser title were retained.
- **Checked or changed:** Browser checks confirmed Q1–Q10 render without chart-status errors, Q1 prices display as whole dollars, the map and chart colors switch between light and dark themes, and a 306px chart container retains at least 121px of plot area across the compact horizontal charts. A filter above the dataset's maximum price displayed the zero-results message and clearing filters hid it again. Sort direction and icon state updated together; a keyboard-focused control showed a 3px visible outline, and controls remained readable in dark mode. During review, the initial mobile campus labels still left some plots only 2px wide, and a first sort-icon update used `asc`/`desc` values that did not match the CSS states; both issues were caught in browser checks and corrected. `git diff --check` passes.

## 2026-12-15: Documenting the remaining deliverables

- **Asked:** "in README can you update the \"What this site is for\" to include details about the rest of the deliverables?"
- **Agent produced:** Expanded the README overview to describe the global filters and interactive features, Q7–Q10 controls and outputs, Insights, and the Data Notes section.
- **Checked or changed:** Compared the wording with the site's implemented features and the README's existing Q1–Q6 scope summary. This documentation-only change does not require a build or test run.
