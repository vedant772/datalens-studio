# DataLens Studio

A local CSV analytics workspace with interactive category breakdowns, searchable records and column profiling. Built with vanilla JavaScript, CSS and Node.js.

## Run locally

Requires Node.js 20 or later.

```bash
npm start
```

Open http://127.0.0.1:3000. Set PORT to use another port. No dependency installation or API key is needed.

## Explore

1. View the built-in fictional sales dataset.
2. Change the grouping and numeric measure to update the chart.
3. Open Data explorer to search, filter and export records.
4. Open Column profile to inspect types, missing values and ranges.
5. Import a CSV with a header row to analyze your own data.

CSV files are processed in the browser. Imports are limited to 10 MB, 50,000 rows and 100 columns. Data is held in memory and resets on refresh. Chart totals show up to 12 categories. Negative totals are shown in a contrasting color.

## Tests and sample data

```bash
npm test
npm run sample
```

The sample command writes a CSV to standard output. Redirect it to a file to try importing it.

## Structure

```text
index.html           Workspace layout
style.css            Responsive styling
server.mjs           Local HTTP server
src/app.mjs          Browser interactions
src/model.mjs        CSV parsing and analytics
src/sample.mjs       Fictional sample dataset
examples/            Sample CSV generator
tests/               Automated model tests
```

## Scope

This is a portfolio application. It has no hosted backend, account system or persistent dataset storage.
