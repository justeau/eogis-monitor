# EoGIS

A world monitor in a single HTML file. Conflicts, earthquakes, storms, energy, markets, health, satellites and news on one globe.

![Energy topic: power plants, power grid and low-carbon electricity by country](docs/screenshot.png)

## Use it

**[Try it online](https://justeau.github.io/eogis-monitor/)**, or keep it on your computer:

1. **[Download EoGIS.html](https://github.com/justeau/eogis-monitor/releases/latest/download/EoGIS.html)** (about 4 MB, latest version).
2. Double-click it.

**On a phone:** open the online version in Chrome, then choose *Add to Home screen* and *Install* in the menu. It then opens like an app, without the browser bar, and updates itself.

There is nothing you have to install, no account and no key. An internet connection is needed for live data; the last data received stays readable offline. Tested in Chrome and Firefox.

## What it does

- **Nine topics:** overview, conflict, environment, transport, energy, finance, tech and cyber, health, space.
- **Places:** 3,200 airports, 45,000 airfields, 7,600 power plants, 4,200 data centres, refineries, ports and stock exchanges.
- **Countries compared:** growth, inflation, unemployment, internet, research, life expectancy, vaccination, flu and more, on the map and in lists.
- **My view:** mix map layers from any topic. Your choice is remembered.
- **Legend:** a small card on the map explains the colours of the layers in use.
- **Map tools:** scale, cursor coordinates, compass, map grid, distances and areas. Add markers, text, lines and shapes; they stay in your browser and can be exported or imported as GeoJSON.
- **Satellite backgrounds:** switch the map to Sentinel-2 photos or Sentinel-1 radar.
- **Country pages:** click a country for news, events, weather, key figures, refugees, electricity and internet network.
- **Timeline, search (`Ctrl K`), light and dark themes, main colour of your choice.**

![Space topic in the dark theme: satellites, launches and aurora forecast](docs/space.png)

## Privacy

There is no EoGIS server, tracking or analytics. The online version is a plain file hosted by GitHub Pages. Your settings and cached data stay in your browser. The page contacts the data services directly, so each of them sees your IP address, as with any website.

## Limits to know

- Data comes from third parties and can be late, incomplete or wrong. **Do not use it for safety decisions, navigation or investment.**
- Satellite positions are calculated and approximate. River flow comes from a model.
- Some sets of places are fixed copies. Power plants date from 2021; data centres and refineries are less completely mapped outside Europe and North America.
- Stock exchange hours are the usual ones, without public holidays or Ramadan hours, as checked in December 2026.
- Conflict events are written by Wikipedia editors.
- No open feed covers flights or ships worldwide, so the page only links to sites that show them.
- Free services can change or stop without notice.

## See also

[EoGIS France](https://github.com/justeau/eogis-monitor-france): France and its 35,000 municipalities, in French.

## Data and licences

The code is under the [MIT licence](LICENSE). **That licence does not cover the data, map tiles or libraries**, which keep their own terms. Some services are free for non-commercial use only, so check [CREDITS.md](CREDITS.md) before any commercial use.

## Change it

The source is in `src/`. With Node.js installed, rebuild the single file with:

```bash
npm run build
```

[docs/GUIDE.md](docs/GUIDE.md) explains how the code is organised and how to add a source, a layer or a figure.
