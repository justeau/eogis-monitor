# How EoGIS Monitor is made

For anyone who wants to understand or change the code. You need [Node.js](https://nodejs.org) 22 or later, nothing else: no package to install.

```bash
npm run build     # makes EoGIS.html from src/
npm test          # checks calculations, lists and the built page
```

Never edit `EoGIS.html` by hand: the build overwrites it. To try a change, build, then open the file in a browser.

## The parts

| In `src/` | What it holds |
| --- | --- |
| `topics.js` | Layers, map backgrounds and topics. **Most additions start here.** |
| `texts.js` | The texts of the interface. |
| `data/` | The sources, countries, embedded places, compared figures, stock exchanges, headlines. |
| `map/` | The map: its layers, what is drawn on it, the images laid on it. |
| `panel/` | The panel on the right: news, data of each topic, page of a country or an event. |
| `ui/` | Everything else: state of the page, list of events, loading, legend, timeline, search. |
| `tools/` | Measures and drawings on the map. |
| `modules.mjs` | The list of files, in order. |
| `index.html`, `style.css` | The page and its look. |
| `vendor/` | The map library, the font, the countries and the embedded places. |

**One script.** The build joins the files of `src/modules.mjs` into a single script. Files therefore use each other's names without importing them, and two files cannot declare the same name. A new file must be added to the list.

Each file starts with a few lines about its role. Those of `data/sources.js` (an event), `data/countries.js` (a country) and `ui/shared.js` (the state of the page) describe the data that everything else uses.

## From a source to the screen

1. `load()` in `ui/loading.js` asks a source when it is needed. The `load()` of the source, in `data/sources.js`, makes the request and turns the answer into events or places with the same fields, whatever the source.
2. The answer goes into `state.data`, and a copy into the browser for the next opening.
3. `assemble()` in `ui/events.js` joins all sources into one list, without duplicates.
4. `render()` in `ui/start.js` shows everything again: map, panel, legend, timeline.

A click changes `state`, then calls `render()` or the part concerned.

## Recipes

After each one: `npm run build`, then `npm test`. The tests say what is missing.

**Change a text.** It is in `src/texts.js`, or next to what it names: `topics.js` for topics and layers.

**Add a news outlet.** One line in `FEEDS`, in `data/news.js`: name, `'bsky'`, its official Bluesky account.

**Compare countries on a new figure.** Any World Bank indicator can be added with its code:

1. `data/indicators.js`: a new entry in `INDICATORS`; the letters are explained at the top of the file.
2. `style.css`: its colour, `--<key>`, once for the light theme and once for the dark one.
3. `topics.js`: its key in the `more` list of a topic.

The map, legend, ranking and country pages follow.

**Add a source of events.** For a new kind of event, start with its layer in `topics.js` and its two colours in `style.css`. Then:

1. `data/sources.js`: a new entry in `SOURCES`, whose `load()` gives events.
2. `index.html`: its address in `connect-src`, the list of sites the page may contact.
3. `ui/events.js`: its key in the list at the end of `assemble()`.
4. `CREDITS.md`: its name and licence.

Before choosing a source, check that it needs no key and that it lets a web page read it: many refuse.

**Update what gets old.** Leaders' names in `data/countries.js`, trading hours in `data/exchanges.js`, dates of the embedded places in `texts.js` and `CREDITS.md`.

## Things to know

- **Names kept in browsers.** Settings, drawings and last answers are saved under the names used in the code. Renaming a field loses them; comments say where. If you change the form of an answer, also change `v2:` in `ui/loading.js`.
- **Free services.** Respect their limits: `every`, `calm` and `wait` in `data/sources.js` are there for that.
- **EoGIS France** uses the same map tools. A correction in `src/tools/` also belongs in [its repository](https://github.com/justeau/eogis-monitor-france).
- **Online version.** `index.html` leads to the page; `manifest.webmanifest`, `icons/` and `sw.js` let a phone install it. A new version shows the second time it is opened.
- **Formatting.** The code follows [Prettier](https://prettier.io), with the settings of `.prettierrc.json`: `npx prettier --write src test`.

## Publish a new version

1. Build and test, then raise the version in `package.json`.
2. Commit and push to `main`: the online version follows within a few minutes.
3. Create a release on GitHub and attach `EoGIS.html`, so that the download link of the README gives the new file.
