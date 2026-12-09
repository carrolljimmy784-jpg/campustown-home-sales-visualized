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
