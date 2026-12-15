(function () {
  "use strict";

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function formatPercent(value) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value * 100) + "%";
  }

  function appendTable(campuses) {
    const body = document.getElementById("q6-campus-table");
    body.replaceChildren();
    campuses.forEach(function (campus) {
      const row = document.createElement("tr");
      if (campus.highest || campus.lowest) row.className = "question-highlight-row";
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = campus.name;
      row.appendChild(heading);
      [
        new Intl.NumberFormat("en-US").format(campus.sales),
        formatCurrency(campus.totalTax),
        formatCurrency(campus.totalSalePrice),
        formatPercent(campus.rate)
      ].forEach(function (value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
  }

  async function render() {
    const chartStatus = document.getElementById("q6-chart-status");
    chartStatus.textContent = "";
    chartStatus.classList.remove("is-error");

    const data = window.HomeSales.data;
    const allRows = data.getAllRows();
    const campusesByName = new Map();
    allRows.forEach(function (row) {
      if (row.university && !campusesByName.has(row.university)) {
        campusesByName.set(row.university, { sales: 0, totalTax: 0, totalSalePrice: 0 });
      }
    });

    data.getValidPriceRows(allRows).forEach(function (row) {
      const tax = row.taxAnnualAmount;
      if (!row.university || !Number.isFinite(tax) || tax <= 0 || tax >= row.salePrice * 0.1) return;
      const campus = campusesByName.get(row.university);
      campus.sales += 1;
      campus.totalTax += tax;
      campus.totalSalePrice += row.salePrice;
    });

    const campuses = Array.from(campusesByName.entries()).map(function (entry) {
      return {
        name: entry[0],
        sales: entry[1].sales,
        totalTax: entry[1].totalTax,
        totalSalePrice: entry[1].totalSalePrice,
        rate: entry[1].totalSalePrice ? entry[1].totalTax / entry[1].totalSalePrice : null
      };
    }).filter(function (campus) { return campus.rate !== null; }).sort(function (a, b) {
      return b.rate - a.rate || a.name.localeCompare(b.name);
    });

    const answer = document.getElementById("q6-answer");
    if (!campuses.length) {
      answer.textContent = "No campus areas have qualifying sale and tax amounts.";
      appendTable([]);
      return;
    }
    const highestRate = campuses[0].rate;
    const lowestRate = campuses[campuses.length - 1].rate;
    const highest = campuses.filter(function (campus) { return campus.rate === highestRate; });
    const lowest = campuses.filter(function (campus) { return campus.rate === lowestRate; });
    campuses.forEach(function (campus) {
      campus.highest = campus.rate === highestRate;
      campus.lowest = campus.rate === lowestRate;
    });
    answer.textContent = "Highest burden: " + highest.map(function (campus) { return campus.name; }).join("; ") +
      " (" + formatPercent(highestRate) + "). Lowest: " +
      lowest.map(function (campus) { return campus.name; }).join("; ") +
      " (" + formatPercent(lowestRate) + ").";
    appendTable(campuses);

    if (!window.Plotly) throw new Error("Plotly did not load, so the Q6 campus-area chart cannot be displayed.");
    const styles = getComputedStyle(document.documentElement);
    const chartCampuses = campuses.slice().reverse();
    const chart = document.getElementById("q6-tax-chart");
    const chartWidth = chart.clientWidth;
    const campusLabels = chartCampuses.map(function (campus) {
      return window.HomeSales.charts.campusChartLabel(campus.name, chartWidth);
    });
    await window.Plotly.react("q6-tax-chart", [{
      type: "bar",
      orientation: "h",
      x: chartCampuses.map(function (campus) { return campus.rate * 100; }),
      y: campusLabels,
      text: chartCampuses.map(function (campus) { return formatPercent(campus.rate); }),
      textposition: "outside",
      cliponaxis: false,
      customdata: chartCampuses.map(function (campus) { return campus.name; }),
      marker: {
        color: chartCampuses.map(function (campus) {
          if (campus.highest) return styles.getPropertyValue("--chart-highlight").trim();
          if (campus.lowest) return styles.getPropertyValue("--chart-warning").trim();
          return styles.getPropertyValue("--chart-muted").trim();
        })
      },
      hovertemplate: "%{customdata}<br>Tax burden: %{text}<extra></extra>"
    }], {
      autosize: true,
      height: 500,
      margin: {
        l: chartWidth < 480 ? 110 : Math.min(270, Math.max(150, chartWidth * 0.42)),
        r: chartWidth < 480 ? 70 : 75,
        t: 48,
        b: 65
      },
      title: {
        text: "Annual property-tax burden by campus area",
        x: 0.03,
        xanchor: "left",
        font: { family: styles.getPropertyValue("--font-display").trim(), size: 15, color: styles.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: { title: "Annual tax as percent of qualifying sale prices", ticksuffix: "%", tickformat: ".2f", rangemode: "tozero", gridcolor: styles.getPropertyValue("--chart-grid").trim() },
      yaxis: {
        title: "Campus area",
        automargin: true,
        categoryorder: "array",
        categoryarray: campusLabels,
        tickfont: { size: chartWidth < 480 ? 10 : 12 }
      },
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--text").trim() }
      }
    }, { responsive: true, displaylogo: false });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.q6 = { render: render };
})();
