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
      grid: cssValue("--chart-grid")
    };
  }

  function campusChartLabel(name, chartWidth) {
    if (chartWidth >= 480) return name;
    return name
      .replace(/^The /, "")
      .replace(/^University of California, /, "UC ")
      .replace(/^University of /, "")
      .replace(/ University$/, "")
      .replace(/^Pennsylvania State$/, "Penn State")
      .replace(/^North Carolina at Chapel Hill$/, "UNC Chapel Hill")
      .replace(/ Urbana-Champaign$/, "")
      .replace(/-Madison$/, "");
  }

  function baseLayout(title, colors, height) {
    return {
      autosize: true,
      title: {
        text: title,
        x: 0.03,
        xanchor: "left",
        font: { family: getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim(), size: 15, color: colors.text }
      },
      height: height,
      margin: { l: 62, r: 24, t: 52, b: 62 },
      paper_bgcolor: colors.surface,
      plot_bgcolor: colors.surface,
      font: { family: getComputedStyle(document.documentElement).getPropertyValue("--font-body").trim(), color: colors.muted, size: 12 },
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
      const year = window.HomeSales.data.getYear(row);
      if (year === null) return;
      if (!byYear.has(year)) byYear.set(year, []);
      byYear.get(year).push(row.salePrice);
    });
    const years = Array.from(byYear.keys()).sort(function (a, b) { return a - b; });
    const medians = years.map(function (year) { return window.HomeSales.data.median(byYear.get(year)); });
    const trendTrace = {
      type: "scatter",
      mode: "lines+markers",
      x: years,
      y: medians,
      line: { color: cssValue("--chart-highlight"), width: 3 },
      marker: { color: cssValue("--chart-highlight"), size: 7 },
      customdata: years.map(function (year) { return byYear.get(year).length; }),
      hovertemplate: "%{x}<br>Median: $%{y:,.0f}<br>Eligible sales: %{customdata:,}<extra></extra>"
    };
    const trendLayout = baseLayout("Median sale price by year", colors, document.getElementById("price-trend-chart").clientHeight || 320);
    trendLayout.showlegend = false;
    trendLayout.xaxis = Object.assign({}, trendLayout.xaxis, { title: "Sale year", tickformat: "d" });
    trendLayout.yaxis = Object.assign({}, trendLayout.yaxis, { title: "Median sale price", tickprefix: "$", tickformat: ",.0f" });
    trendLayout.hoverlabel = { bgcolor: colors.surface, bordercolor: colors.grid, font: { family: cssValue("--font-body"), color: colors.text } };

    const universityCounts = window.HomeSales.data.groupByCampus(rows);
    const universities = Array.from(universityCounts.entries()).sort(function (a, b) { return a[1].length - b[1].length; });
    const universityChart = document.getElementById("university-chart");
    const universityChartWidth = universityChart.clientWidth;
    const countTrace = {
      type: "bar",
      orientation: "h",
      x: universities.map(function (entry) { return entry[1].length; }),
      y: universities.map(function (entry) { return campusChartLabel(entry[0], universityChartWidth); }),
      customdata: universities.map(function (entry) { return [entry[0], entry[1].length]; }),
      marker: { color: cssValue("--chart-highlight"), opacity: 0.88 },
      hovertemplate: "%{customdata[0]}<br>Matching sales: %{customdata[1]:,}<extra></extra>"
    };
    const countLayout = baseLayout("Sales by campus area", colors, Math.max(universityChart.clientHeight || 320, universities.length * 38));
    countLayout.margin.l = universityChartWidth < 480 ? 110 : 250;
    countLayout.margin.r = 18;
    countLayout.margin.t = 52;
    countLayout.margin.b = 55;
    countLayout.xaxis = Object.assign({}, countLayout.xaxis, { title: "Recorded sales", rangemode: "tozero", tickformat: ",d" });
    countLayout.yaxis = Object.assign({}, countLayout.yaxis, {
      title: "Campus area",
      automargin: true,
      tickfont: { size: universityChartWidth < 480 ? 10 : 12 }
    });
    countLayout.hoverlabel = { bgcolor: colors.surface, bordercolor: colors.grid, font: { family: cssValue("--font-body"), color: colors.text } };

    const distanceTrace = {
      type: "scattergl",
      mode: "markers",
      x: priceRows.map(function (row) { return row.milesToCampus; }),
      y: priceRows.map(function (row) { return row.salePrice; }),
      customdata: priceRows.map(function (row) { return [row.city || "Unknown city", row.university || "Unknown university", row.bedrooms === null ? "Not reported" : row.bedrooms]; }),
      marker: { color: cssValue("--chart-highlight"), size: 6, opacity: 0.45 },
      hovertemplate: "%{customdata[0]}<br>%{customdata[1]}<br>Sale price: $%{y:,.0f}<br>Distance: %{x:.1f} mi<br>Bedrooms: %{customdata[2]}<extra></extra>"
    };
    const distanceLayout = baseLayout("Sale price vs. campus distance", colors, document.getElementById("distance-chart").clientHeight || 380);
    distanceLayout.xaxis = Object.assign({}, distanceLayout.xaxis, { title: "Straight-line distance to campus (miles)", tickformat: ".1f", rangemode: "tozero" });
    distanceLayout.yaxis = Object.assign({}, distanceLayout.yaxis, { title: "Sale price", tickprefix: "$", tickformat: ",.0f", rangemode: "tozero" });
    distanceLayout.hoverlabel = { bgcolor: colors.surface, bordercolor: colors.grid, font: { family: cssValue("--font-body"), color: colors.text } };

    const config = { responsive: true, displaylogo: false, displayModeBar: true, modeBarButtonsToRemove: ["lasso2d", "select2d"] };
    return Promise.all([
      window.Plotly.react("price-trend-chart", [trendTrace], trendLayout, config),
      window.Plotly.react("university-chart", [countTrace], countLayout, config),
      window.Plotly.react("distance-chart", [distanceTrace], distanceLayout, config)
    ]);
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.charts = { render: render, campusChartLabel: campusChartLabel };
})();
