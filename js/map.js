(function () {
  "use strict";

  let clickHandlerAttached = false;

  function render(rows) {
    if (!window.Plotly) return Promise.reject(new Error("Plotly did not load. Check the connection to the chart library and reload."));

    const validPriceIds = new Set(window.HomeSales.data.getValidPriceRows(rows).map(function (row) { return row.listingId; }));
    const inRange = [];
    const flagged = [];
    const cityCoordinates = new Map();
    rows.forEach(function (row) {
      if (!Number.isFinite(row.latitude) || !Number.isFinite(row.longitude)) return;
      const cityState = (row.city || "Unknown city") + (row.state ? ", " + row.state : "");
      if (!cityCoordinates.has(cityState)) cityCoordinates.set(cityState, { city: row.city, latitudes: [], longitudes: [] });
      cityCoordinates.get(cityState).latitudes.push(row.latitude);
      cityCoordinates.get(cityState).longitudes.push(row.longitude);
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
    const cityCenters = Array.from(cityCoordinates.entries()).map(function (entry) {
      return {
        cityState: entry[0],
        city: entry[1].city,
        latitude: window.HomeSales.data.median(entry[1].latitudes),
        longitude: window.HomeSales.data.median(entry[1].longitudes),
        sales: entry[1].latitudes.length
      };
    });

    const validTrace = {
      type: "scattermapbox",
      mode: "markers",
      name: "Price in analysis range",
      lat: inRange.map(function (point) { return point.latitude; }),
      lon: inRange.map(function (point) { return point.longitude; }),
      customdata: inRange.map(function (point) { return [point.city, point.university, point.date, point.address, point.price]; }),
      marker: { size: 7, color: getComputedStyle(document.documentElement).getPropertyValue("--map-price-valid").trim(), opacity: 0.72 },
      hovertemplate: "%{customdata[3]}<br>%{customdata[0]}<br>%{customdata[1]}<br>%{customdata[2]}<br>$%{customdata[4]:,.0f}<extra></extra>"
    };
    const flaggedTrace = {
      type: "scattermapbox",
      mode: "markers",
      name: "Price outside analysis range",
      lat: flagged.map(function (point) { return point.latitude; }),
      lon: flagged.map(function (point) { return point.longitude; }),
      customdata: flagged.map(function (point) { return [point.city, point.university, point.date, point.address, point.price]; }),
      marker: { size: 9, color: getComputedStyle(document.documentElement).getPropertyValue("--map-price-outlier").trim(), opacity: 0.9, symbol: "circle" },
      hovertemplate: "%{customdata[3]}<br>%{customdata[0]}<br>%{customdata[1]}<br>%{customdata[2]}<br>Flagged price: $%{customdata[4]:,.0f}<extra></extra>"
    };
    const styles = getComputedStyle(document.documentElement);
    const text = styles.getPropertyValue("--text").trim();
    const surface = styles.getPropertyValue("--surface").trim();
    const font = styles.getPropertyValue("--font-body").trim();
    const cityTrace = {
      type: "scattermapbox",
      mode: "markers",
      name: "City center — click to filter",
      lat: cityCenters.map(function (city) { return city.latitude; }),
      lon: cityCenters.map(function (city) { return city.longitude; }),
      customdata: cityCenters.map(function (city) { return [city.city, city.cityState, city.sales]; }),
      marker: {
        size: 15,
        color: styles.getPropertyValue("--chart-highlight").trim(),
        opacity: 1,
        symbol: "circle"
      },
      hovertemplate: "%{customdata[1]}<br>City center (median of %{customdata[2]:,} sale locations)<br>Click to filter this city<extra></extra>"
    };
    const layout = {
      autosize: true,
      height: document.getElementById("sales-map").clientHeight || 480,
      margin: { l: 0, r: 0, t: 0, b: 0 },
      paper_bgcolor: surface,
      font: { color: text, family: font },
      hoverlabel: {
        bgcolor: surface,
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { color: text, family: font }
      },
      mapbox: {
        style: document.documentElement.dataset.theme === "dark" ? "carto-darkmatter" : "open-street-map",
        fitbounds: "locations"
      },
      showlegend: false
    };
    return window.Plotly.react("sales-map", [validTrace, flaggedTrace, cityTrace], layout, {
      responsive: true,
      displaylogo: false,
      displayModeBar: true,
      scrollZoom: true
    }).then(function () {
      const map = document.getElementById("sales-map");
      if (!clickHandlerAttached) {
        map.on("plotly_click", function (event) {
          const point = event.points && event.points[0];
          if (!point || !point.data || point.data.name !== "City center — click to filter") return;
          window.dispatchEvent(new CustomEvent("homesales:select-city", {
            detail: { city: point.customdata[0] }
          }));
        });
        clickHandlerAttached = true;
      }
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.map = { render: render };
})();
