import ts from "typescript";

const empty = new Map();

// Only compare additions. A missing local branch that existed in the previous
// release represents a local removal. Lists and existing scalar keys are atomic.
function additions(previous, local, incoming, path, adapter) {
  const { entries, add, conflict } = adapter;
  const before = previous === undefined ? empty : entries(previous);
  const next = entries(incoming);
  if (!before || !next) return;

  const present = entries(local);
  for (const [key, value] of next) {
    const location = [...path, key];
    if (!before.has(key)) {
      if (!present) conflict(location);
      if (!present.has(key)) add(local, key, value, location, previous, incoming);
      else if (entries(value)) additions(undefined, present.get(key), value, location, adapter);
    } else if (!present || present.has(key)) {
      additions(before.get(key), present?.get(key), value, location, adapter);
    }
  }
}

function jsonObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? new Map(Object.entries(value))
    : null;
}

function mergeJson(base, local, incoming, report) {
  const document = JSON.parse(local);
  additions(JSON.parse(base), document, JSON.parse(incoming), [], {
    ...report,
    entries: jsonObject,
    add(target, key, value, path) {
      Object.defineProperty(target, key, { value, enumerable: true, configurable: true, writable: true });
      report.keys.push(path.join("."));
    },
  });
  if (report.keys.length === 0) return local;
  const newline = local.includes("\r\n") ? "\r\n" : "\n";
  const indentation = /^[\t ]+(?=")/m.exec(local)?.[0] ?? "  ";
  return (JSON.stringify(document, null, indentation) + (local.endsWith("\n") ? "\n" : ""))
    .replaceAll("\n", newline);
}


export function isConfig(file) {
  return /^_config\/(?:state\.json|(?:screen|generic)\/.*\.ts|integrations\.ts)$/i.test(file);
}

export function mergeConfig(file, base, local, incoming) {
  const keys = [];
  const merge = file.endsWith(".json") ? mergeJson : mergeTypeScript;
  try {
    const text = merge(base, local, incoming, {
      keys,
      conflict(path) {
        throw new Error("Cannot insert " + path.join(".") + " without changing an existing value");
      },
    });
    return { text, keys };
  } catch (error) {
    throw new Error(file + ": " + error.message, { cause: error });
  }
}

function parseTypeScript(file, source) {
  const node = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  if (node.parseDiagnostics.length) {
    throw new Error(ts.flattenDiagnosticMessageText(node.parseDiagnostics[0].messageText, "\n"));
  }
  const declarations = new Map();
  for (const statement of node.statements) {
    if (ts.isExportAssignment(statement) && !statement.isExportEquals) {
      declarations.set("default", { value: statement.expression, statement });
    } else if (ts.isVariableStatement(statement) &&
      statement.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) {
          declarations.set(declaration.name.text, { value: declaration.initializer, statement });
        }
      }
    }
  }
  return { declarations, node };
}

function literalObject({ value } = {}) {
  while (value && (ts.isParenthesizedExpression(value) || ts.isAsExpression(value) ||
    ts.isSatisfiesExpression(value) || ts.isTypeAssertionExpression(value))) value = value.expression;
  return value && ts.isObjectLiteralExpression(value) ? value : null;
}

function staticName(name) {
  if (name && (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)))
    return name.text;
  if (name && ts.isComputedPropertyName(name) &&
    (ts.isStringLiteral(name.expression) || ts.isNumericLiteral(name.expression))) return name.expression.text;
  return undefined;
}

function tsEntries(item) {
  if (item?.declarations) return item.declarations;
  const object = literalObject(item);
  if (!object) return null;
  const entries = new Map();
  for (const property of object.properties) {
    const key = staticName(property.name);
    if (key === undefined) continue;
    if (entries.has(key)) throw new Error("Duplicate TypeScript property " + key);
    entries.set(key, { value: property.initializer, property });
  }
  return entries;
}

function mergeTypeScript(base, local, incoming, report) {
  const previous = parseTypeScript("previous.ts", base);
  const target = parseTypeScript("local.ts", local);
  const release = parseTypeScript("release.ts", incoming);
  const newline = local.includes("\r\n") ? "\r\n" : "\n";
  const edits = new Map();
  const insert = (offset, source) => edits.set(offset, (edits.get(offset) || "") + source);

  additions(previous, target, release, [], {
    ...report,
    entries: tsEntries,
    add(container, _key, item, path, before, next) {
      if (container === target) {
        if (ts.isVariableStatement(item.statement) && item.statement.declarationList.declarations.length !== 1)
          report.conflict(path);
        insert(local.length, newline + item.statement.getText(release.node) + newline);
      } else {
        const object = literalObject(container);
        if ([before, container, next].some(entry =>
          literalObject(entry)?.properties.some(property => staticName(property.name) === undefined)
        )) report.conflict(path);
        const offset = object.getStart(target.node) + 1;
        const firstProperty = object.properties[0];
        const lineStart = local.lastIndexOf("\n", offset - 1) + 1;
        const parentIndent = /^[\t ]*/.exec(local.slice(lineStart, offset))[0];
        const multiline = local.slice(offset, firstProperty?.getStart(target.node) ?? object.end).includes("\n");
        const propertyText = item.property.getText(release.node);
        insert(offset, multiline ? newline + parentIndent + "  " + propertyText + "," : " " + propertyText + ",");
      }
      report.keys.push(path.join("."));
    },
  });

  let updated = local;
  for (const [offset, source] of [...edits].sort(([left], [right]) => right - left)) {
    updated = updated.slice(0, offset) + source + updated.slice(offset);
  }
  if (edits.size) parseTypeScript("updated.ts", updated);
  return updated;
}
