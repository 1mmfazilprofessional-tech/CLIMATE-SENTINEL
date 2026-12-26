# CLIMATE SENTINEL — Planetary Intelligence

A premium climate-intelligence dashboard prototype for exploring environmental indicators, regional vegetation health and resilience signals.

## Experience
- React + Vite application with a continuously rendered Three.js planetary globe.
- Responsive environmental command-center interface and KPI trend sparklines.
- Searchable regional watchlist with risk filters and interactive region profiles.
- NDVI indicator, observation-layer inventory and analytical methodology notes.
- Demo telemetry is explicitly labelled. No live satellite, sensor or forecast feed is claimed.

## Run locally
```bash
npm install
npm run dev
```
## Production build
```bash
npm run build
npm run preview
```

## Scientific data integration roadmap
The current regional values are illustrative demonstration data. Production integrations should use attributable, versioned sources such as NASA Earthdata (MODIS/VIIRS), Copernicus Sentinel products, ERA5 reanalysis, and the Google Earth Engine public data catalog.

Recommended pipeline:
1. Ingest scenes with acquisition time, product ID, cloud mask and spatial footprint.
2. Apply quality masks and atmospheric correction before calculating NDVI: (NIR - Red) / (NIR + Red).
3. Aggregate by consistent region geometry and temporal window.
4. Compare against seasonal baselines rather than one universal threshold.
5. Display confidence, missing-data coverage and source provenance beside every indicator.
6. Validate anomalies with independent observations before issuing an alert.

## Important
This is a front-end demonstration and decision-support prototype, not an operational early-warning system. Do not use it as the sole basis for emergency, policy or investment decisions.
