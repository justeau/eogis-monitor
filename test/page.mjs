// Runs the code of the page in Node, without a browser: enough for data and calculations, not for the display.
import { readFileSync } from 'node:fs';
import { MODULES } from '../src/modules.mjs';

export const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');

// Files up to the list of events. The next ones need a real map.
const HEADLESS = MODULES.slice(0, MODULES.indexOf('ui/events.js') + 1);

// Stands for any element or browser function: every call and every property gives it back.
const anything = new Proxy(function () {}, {
  get: (_, key) => (key === Symbol.toPrimitive ? () => '' : anything),
  apply: () => anything,
  set: () => true,
});

// names: what the test wants to use. Gives an object with these names.
export function loadPage(...names) {
  const embedded = {
    countries: read('src/vendor/countries.json'),
    infra: read('src/vendor/infra.json'),
  };
  const browser = {
    document: new Proxy(
      { getElementById: id => ({ textContent: embedded[id] }) },
      { get: (own, key) => own[key] ?? anything },
    ),
    localStorage: { getItem: () => null, setItem() {} },
    matchMedia: () => ({ matches: true }),
    innerWidth: 1400,
    maplibregl: anything,
  };
  const code = HEADLESS.map(file => read('src/' + file)).join('\n');
  return new Function(...Object.keys(browser), `${code}\nreturn { ${names} };`)(...Object.values(browser));
}
