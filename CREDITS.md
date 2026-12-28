# Credits and terms

EoGIS relies on the work of the people and organisations below. The MIT licence of this project covers its own code only. Terms change: check them at the source before reusing any data.

## Included in the file

| Item | Origin | Licence |
|---|---|---|
| Map engine | [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) | BSD 3-Clause, [text](src/vendor/maplibre-LICENSE.txt) |
| Font | [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk) | SIL Open Font License 1.1, [text](src/vendor/schibsted-LICENSE.txt) |
| Countries, ports | [Natural Earth](https://www.naturalearthdata.com/) | Public domain |
| Airports and airfields | [OurAirports](https://ourairports.com/data/), December 2026 | Public domain |
| Data centres, oil refineries | [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), extracted with the Overpass API in December 2026 | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The adapted data is the `mass.dc` and `mass.refinery` parts of [infra.json](src/vendor/infra.json) and stays under ODbL. |
| Stock exchanges | Compiled for EoGIS from public sources, checked in December 2026. Main session only | MIT |
| Power grid | [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), extracted once from [OpenInfraMap](https://openinframap.org/copyright) in December 2026 | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Lines of 330 kV and above, simplified. The adapted data is the `grid` part of [infra.json](src/vendor/infra.json) and stays under ODbL. |
| Power plants | [WRI Global Power Plant Database](https://github.com/wri/global-power-plant-database) | CC BY 4.0, filtered and shortened |

## Loaded live, with conditions to respect

| Service | Used for | Condition |
|---|---|---|
| [Open-Meteo](https://open-meteo.com/en/terms) | Weather, air, waves, rivers | Free API for non-commercial use, data CC BY 4.0 |
| [RainViewer](https://www.rainviewer.com/api.html) | Rain radar | Personal and educational use, credit with a link |
| [CoinGecko](https://docs.coingecko.com/docs/keyless-public-api) | Cryptocurrencies | Credit required |
| [TradingView](https://www.tradingview.com/) | Market charts | Official widget, keep its branding |
| [OpenFreeMap](https://openfreemap.org/), [OpenMapTiles](https://openmaptiles.org/), [OpenStreetMap](https://www.openstreetmap.org/copyright) | Base map | Credit required, shown on the map |
| [Copernicus Data Space Ecosystem](https://dataspace.copernicus.eu/terms-and-conditions) | Sentinel-2 and Sentinel-1 backgrounds | Sentinel data is free and open, with credit. Images come from the public map services behind ESA's [globe](https://dataspace.copernicus.eu/globe); no written rule for use by other pages was found. |
| [Wikipedia](https://en.wikipedia.org/wiki/Portal:Current_events) | Conflicts and daily briefing | CC BY-SA |
| [Our World in Data](https://ourworldindata.org/), from Ember and the Energy Institute | Low-carbon electricity | Credit required |
| [World Bank](https://datacatalog.worldbank.org/public-licenses) | Economic, internet and health figures by country | CC BY 4.0 |
| [WHO FluNet](https://www.who.int/tools/flunet) | Flu activity | [WHO data policy](https://www.who.int/about/policies/publishing/copyright), credit required |
| [SANS Internet Storm Center](https://isc.sans.edu/api/) | Most targeted services | Non-commercial use, credit required |

## Other live sources

- **Earth and climate:** USGS, EMSC, GDACS, NASA EONET, NASA GIBS
- **People:** IFRC GO, UNHCR, WHO, World Bank
- **Space:** NOAA Space Weather Prediction Center, CelesTrak, The Space Devs, Where the ISS at?, Spaceflight News API
- **Internet and security:** IODA (Georgia Tech), RIPEstat, CISA
- **Markets and forecasts:** Frankfurter (European Central Bank rates), Gold API, Alternative.me, Manifold

The terms of these services have not all been reviewed for this project. None were found for IODA, IFRC GO, Bluesky and Spaceflight News API. RIPEstat forbids commercial use and redistribution of its data without permission.

## News

Headlines come from the public Bluesky accounts of each outlet, or from its own feed, and link to the original. All names and trademarks belong to their owners. EoGIS is not affiliated with any of them.

If you own content shown here and want it removed, please open an issue.
