// Reads a data module, `export default { ... };`, without running it. Only literals are accepted:
// objects, arrays, strings (template literals without ${}), numbers, true, false and null, with
// comments. config:translate checks the files written by an AI agent with it, so that a translated
// file can never contain code.

export class LiteralError extends Error {
  name = "LiteralError";
}

const ESCAPES = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", 0: "\0" };

export function parseModule(text) {
  let i = 0;
  const fail = (message) => {
    const line = text.slice(0, i).split("\n").length;
    throw new LiteralError(`${message} (line ${line})`);
  };
  function skip() {
    for (;;) {
      while (/\s/.test(text[i] ?? "")) i++;
      if (text.startsWith("//", i)) {
        const end = text.indexOf("\n", i);
        i = end < 0 ? text.length : end;
      } else if (text.startsWith("/*", i)) {
        const end = text.indexOf("*/", i + 2);
        if (end < 0) fail("unclosed comment");
        i = end + 2;
      } else return;
    }
  }
  function word() {
    const match = /^[A-Za-z_$][\w$]*/.exec(text.slice(i));
    if (!match) fail("expected a name");
    i += match[0].length;
    return match[0];
  }
  function string() {
    const quote = text[i++];
    let out = "";
    while (i < text.length && text[i] !== quote) {
      const char = text[i++];
      if (char === "\n" && quote !== "`") fail("line break in a string");
      if (char === "$" && quote === "`" && text[i] === "{") fail("${} is not allowed");
      if (char !== "\\") {
        out += char === "\r" && quote === "`" ? "" : char;
        continue;
      }
      const next = text[i++];
      if (next in ESCAPES) out += ESCAPES[next];
      else if (next === "\n") continue;
      else if (next === "\r") i += text[i] === "\n" ? 1 : 0;
      else if (next === "x") {
        out += String.fromCharCode(parseInt(text.slice(i, i + 2), 16));
        i += 2;
      } else if (next === "u") {
        const braces = text[i] === "{";
        const end = braces ? text.indexOf("}", i) : i + 4;
        const hex = text.slice(braces ? i + 1 : i, end);
        if (!/^[0-9a-f]+$/i.test(hex)) fail("invalid \\u escape");
        out += String.fromCodePoint(parseInt(hex, 16));
        i = braces ? end + 1 : end;
      } else out += next;
    }
    if (text[i++] !== quote) fail("unclosed string");
    return out;
  }
  function value() {
    skip();
    const char = text[i];
    if (char === "{") {
      i++;
      const object = {};
      for (skip(); text[i] !== "}"; skip()) {
        const key = /['"]/.test(text[i]) ? string() : word();
        skip();
        if (text[i++] !== ":") fail(`expected ":" after ${key}`);
        object[key] = value();
        skip();
        if (text[i] === ",") i++;
        else if (text[i] !== "}") fail('expected "," or "}"');
      }
      i++;
      return object;
    }
    if (char === "[") {
      i++;
      const list = [];
      for (skip(); text[i] !== "]"; skip()) {
        list.push(value());
        skip();
        if (text[i] === ",") i++;
        else if (text[i] !== "]") fail('expected "," or "]"');
      }
      i++;
      return list;
    }
    if (char === "'" || char === '"' || char === "`") return string();
    const number = /^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(text.slice(i));
    if (number) {
      i += number[0].length;
      return Number(number[0]);
    }
    const name = word();
    if (name === "true") return true;
    if (name === "false") return false;
    if (name === "null") return null;
    fail(`"${name}" is not a literal value`);
  }
  skip();
  if (word() !== "export") fail("expected export default");
  skip();
  if (word() !== "default") fail("expected export default");
  const result = value();
  skip();
  if (text[i] === ";") i++;
  skip();
  if (i < text.length) fail("unexpected text after the data");
  return result;
}
