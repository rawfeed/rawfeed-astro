import assert from "node:assert/strict";
import test from "node:test";
import { mergeConfig } from "../../scripts/lib/update-config.mjs";

const home = "_config/screen/home.ts";
const previous = `export default {
  home: {
    terminal: {
      welcome: 'Rawfeed',
      removed: true,
      menu: ['about'],
      custom: null,
    },
  },
};
`;
const local = previous
  .replace("'Rawfeed'", "'Hello' /* local note */")
  .replace("      removed: true,\n", "")
  .replace("['about']", "[]");
const release = previous
  .replace("'Rawfeed'", "'New default'")
  .replace("['about']", "['about', 'help']")
  .replace("      custom: null,", `      custom: true,
      extra: { echo: "echo comand" },`);

test("adds new TypeScript properties while preserving local source", () => {
  const result = mergeConfig(home, previous, local, release);
  assert.deepEqual(result.keys, ["default.home.terminal.extra"]);
  assert.match(result.text, /extra: \{ echo: "echo comand" \}/);
  assert.equal(result.text.replace(/\n      extra: \{ echo: "echo comand" \},/, ""), local);
  assert.deepEqual(mergeConfig(home, previous, result.text, release), { text: result.text, keys: [] });
});

test("reports a new TypeScript property whose parent is a local scalar", () => {
  assert.throws(
    () => mergeConfig(home, previous, "export default {home: {terminal: false}};", release),
    /home\.ts: Cannot insert default\.home\.terminal\.extra/,
  );
});

test("reads named exports with type annotations and preserves expressions", () => {
  const file = "_config/generic/i18n.ts";
  const base = `import state from '../state.json' with { type: 'json' };
export const language: Language = { default: 'en', available: state.languages };
`;
  const original = base.replace("'en'", "'pt'");
  const current = base.replace("available:", "rtl: false, available:");
  const result = mergeConfig(file, base, original, current);
  assert.deepEqual(result.keys, ["language.rtl"]);
  assert.match(result.text, /rtl: false/);
  assert.match(result.text, /default: 'pt', available: state.languages/);
});
