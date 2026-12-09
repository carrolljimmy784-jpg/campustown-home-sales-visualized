(function () {
  "use strict";

  function render(rows) {
    if (!window.Plotly) return Promise.reject(new Error("Plotly did not load. Check the connection to the chart library and reload."));

    const validPriceIds = new Set(window.HomeSales.data.getValidPriceRows(rows).map(function (row) { return row.listingId; }));
    const inRange = [];
    const flagged = [];
    rows.forEach(function (row) {
      if (!Number.isFinite(row.latitude) || !Number.isFinite(row.longitude)) return;
      const point = {
        latitude: row.latitude,
        longitude: row.longitude,
        price: row.salePrice,
        city: row.city || "Unknown city",
        university: row.university || "Unknown university",
        date: row.saleDate || "Date not reported",
        address: row.address || "Address not reported"
      };
      if (validPriceIds.has(row.listingId)) inRange.push(point);
      else flagged.push(point);
    });

    const validTrace = {
      type: "scattermapbox",
      mode: "markers",
      name: "Price in analysis range",
      lat: inRange.map(function (point) { return point.latitude; }),
      lon: inRange.map(function (point) { return point.longitude; }),
      customdata: inRange.map(function (point) { return [point.city, point.university, point.date, point.address, point.price]; }),
      marker: { size: 7, color: "#168c7a", opacity: 0.68 },
      hovertemplate: "%{customdata[3]}<br>%{customdata[0]}<br>%{customdata[1]}<br>%{customdata[2]}<br>$%{customdata[4]:,.0f}<extra></extra>"
    };
    const flaggedTrace = {
      type: "scattermapbox",
      mode: "markers",
      name: "Price outside analysis range",
      lat: flagged.map(function (point) { return point.latitude; }),
      lon: flagged.map(function (point) { return point.longitude; }),
      customdata: flagged.map(function (point) { return [point.city, point.university, point.date, point.address, point.price]; }),
      marker: { size: 9, color: "#d18a3d", opacity: 0.88, symbol: "circle" },
      hovertemplate: "%{customdata[3]}<br>%{customdata[0]}<br>%{customdata[1]}<br>%{customdata[2]}<br>Flagged price: $%{customdata[4]:,.0f}<extra></extra>"
    };
    const text = getComputedStyle(document.documentElement).getPropertyValue("--text").trim();
    const surface = getComputedStyle(document.documentElement).getPropertyValue("--surface").trim();
    const layout = {
      autosize: true,
      height: document.getElementById("sales-map").clientHeight || 480,
      margin: { l: 0, r: 0, t: 0, b: 0 },
      paper_bgcolor: surface,
      font: { color: text, family: "Inter, system-ui, sans-serif" },
      mapbox: { style: "open-street-map", fitbounds: "locations" },
      showlegend: false
    };
    return window.Plotly.react("sales-map", [validTrace, flaggedTrace], layout, {
      responsive: true,
      displaylogo: false,
      displayModeBar: true,
      scrollZoom: true
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.map = { render: render };
})();
