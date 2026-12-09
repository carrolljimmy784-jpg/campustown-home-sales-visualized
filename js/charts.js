(function () {
  "use strict";

  function cssValue(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function plotColors() {
    return {
      text: cssValue("--text"),
      muted: cssValue("--muted"),
      surface: cssValue("--surface"),
      grid: cssValue("--chart-grid"),
      accent: cssValue("--accent")
    };
  }

  function baseLayout(title, colors, height) {
    return {
      title: { text: title, x: 0.03, xanchor: "left", font: { size: 13, color: colors.text } },
      height: height,
      margin: { l: 58, r: 22, t: 42, b: 55 },
      paper_bgcolor: colors.surface,
      plot_bgcolor: colors.surface,
      font: { family: "Inter, system-ui, sans-serif", color: colors.muted, size: 11 },
      xaxis: { gridcolor: colors.grid, zerolinecolor: colors.grid },
      yaxis: { gridcolor: colors.grid, zerolinecolor: colors.grid },
      hoverlabel: { bgcolor: colors.surface, bordercolor: colors.grid, font: { color: colors.text } }
    };
  }

  function render(rows, priceRows) {
    if (!window.Plotly) return Promise.reject(new Error("Plotly did not load. Check the connection to the chart library and reload."));
    const colors = plotColors();

    const byYear = new Map();
    priceRows.forEach(function (row) {
      if (!row.saleDate) return;
      const year = row.saleDate.slice(0, 4);
      if (!byYear.has(year)) byYear.set(year, []);
      byYear.get(year).push(row.salePrice);
    });
    const years = Array.from(byYear.keys()).sort();
    const medians = years.map(function (year) { return window.HomeSales.metrics.median(byYear.get(year)); });
    const trendTrace = {
      type: "scatter",
      mode: "lines+markers",
      x: years,
      y: medians,
      line: { color: colors.accent, width: 3 },
      marker: { color: colors.accent, size: 7 },
      customdata: years.map(function (year) { return byYear.get(year).length; }),
      hovertemplate: "%{x}<br>Median: $%{y:,.0f}<br>Eligible sales: %{customdata:,}<extra></extra>"
    };
    const trendLayout = baseLayout("", colors, document.getElementById("price-trend-chart").clientHeight || 320);
    trendLayout.showlegend = false;
    trendLayout.yaxis = Object.assign({}, trendLayout.yaxis, { tickprefix: "$", tickformat: "~s" });

    const universityCounts = new Map();
    rows.forEach(function (row) {
      if (row.university) universityCounts.set(row.university, (universityCounts.get(row.university) || 0) + 1);
    });
    const universities = Array.from(universityCounts.entries()).sort(function (a, b) { return a[1] - b[1]; });
    const countTrace = {
      type: "bar",
      orientation: "h",
      x: universities.map(function (entry) { return entry[1]; }),
      y: universities.map(function (entry) { return entry[0]; }),
      marker: { color: colors.accent, opacity: 0.88 },
      hovertemplate: "%{y}<br>Matching sales: %{x:,}<extra></extra>"
    };
    const countLayout = baseLayout("", colors, Math.max(document.getElementById("university-chart").clientHeight || 320, universities.length * 38));
    countLayout.margin.l = 250;
    countLayout.margin.r = 18;
    countLayout.margin.t = 10;
    countLayout.margin.b = 35;
    countLayout.xaxis = Object.assign({}, countLayout.xaxis, { rangemode: "tozero", tickformat: ",d" });
    countLayout.yaxis = Object.assign({}, countLayout.yaxis, { automargin: true });

    const distanceTrace = {
      type: "scattergl",
      mode: "markers",
      x: priceRows.map(function (row) { return row.milesToCampus; }),
      y: priceRows.map(function (row) { return row.salePrice; }),
      customdata: priceRows.map(function (row) { return [row.city || "Unknown city", row.university || "Unknown university", row.bedrooms === null ? "Not reported" : row.bedrooms]; }),
      marker: { color: colors.accent, size: 6, opacity: 0.45 },
      hovertemplate: "%{customdata[0]}<br>%{customdata[1]}<br>Sale price: $%{y:,.0f}<br>Distance: %{x:.1f} mi<br>Bedrooms: %{customdata[2]}<extra></extra>"
    };
    const distanceLayout = baseLayout("", colors, document.getElementById("distance-chart").clientHeight || 380);
    distanceLayout.xaxis = Object.assign({}, distanceLayout.xaxis, { title: "Straight-line distance to campus (miles)", rangemode: "tozero" });
    distanceLayout.yaxis = Object.assign({}, distanceLayout.yaxis, { title: "Sale price", tickprefix: "$", tickformat: "~s", rangemode: "tozero" });

    const config = { responsive: true, displaylogo: false, displayModeBar: true, modeBarButtonsToRemove: ["lasso2d", "select2d"] };
    return Promise.all([
      window.Plotly.react("price-trend-chart", [trendTrace], trendLayout, config),
      window.Plotly.react("university-chart", [countTrace], countLayout, config),
      window.Plotly.react("distance-chart", [distanceTrace], distanceLayout, config)
    ]);
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.charts = { render: render };
})();
