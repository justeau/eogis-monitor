// The files of the page, in the order in which they run.
// They are joined into one script, so a file can use every name declared in the files above it, and functions of all files.
export const MODULES = [
  'texts.js',
  'topics.js',
  // Data: where it comes from, and what is embedded in the page
  'data/countries.js',
  'data/helpers.js',
  'data/sources.js',
  'data/samples.js',
  'data/wikipedia.js',
  'data/news.js',
  // Map tools: measures and drawings
  'tools/geometry.js',
  'tools/notes.js',
  'tools/drawing.js',
  'tools/card.js',
  'tools/files.js',
  'tools/grid.js',
  'tools/start.js',
  // Data that uses the helpers above
  'data/places.js',
  'data/indicators.js',
  'data/exchanges.js',
  'data/heat.js',
  'data/attacks.js',
  // From data to events
  'ui/shared.js',
  'ui/wording.js',
  'ui/events.js',
  'ui/loading.js',
  // Map
  'map/style.js',
  'map/map.js',
  'map/draw.js',
  'map/images.js',
  // Panel on the right
  'panel/navigation.js',
  'panel/parts.js',
  'panel/news.js',
  'panel/sections.js',
  'panel/topics.js',
  'panel/details.js',
  'panel/panel.js',
  // Around the map
  'ui/side.js',
  'ui/legend.js',
  'ui/switches.js',
  'ui/timeline.js',
  'ui/source-list.js',
  'ui/search.js',
  'ui/appearance.js',
  // Starts the page
  'ui/start.js',
];
