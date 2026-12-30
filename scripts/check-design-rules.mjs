#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();
const SCAN_DIRS = ["app", "components"];
const ALLOWED_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

/**
 * Explicitly documented allowlist of relative file paths (forward slashes).
 * Keep empty unless a legitimate, approved exception exists.
 */
const ALLOWLIST = new Set([
  // e.g. "components/patterns/special-canvas.tsx"
]);

const IGNORE_DIRS = new Set([
  "node_modules",
  ".next",
  "out",
  "build",
  ".git",
  "playwright-report",
  "test-results",
]);

const ARBITRARY_CLASS_REGEX = /(?:^|\s)[a-z0-9:_-]*\[[^\s\]]+\][^\s]*/gi;
const HEX_COLOR_REGEX = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
const DYNAMIC_TW_PREFIX_REGEX =
  /(?:^|[\s"'])(?:bg|text|border|p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|w|h|min-w|min-h|max-w|max-h|gap|rounded|z|grid-cols|leading|tracking)-$/;

const CLASS_HELPER_NAMES = new Set(["cn", "clsx", "cva", "twMerge"]);

const violations = [];

function addViolation(filePath, sourceFile, pos, rule, message, snippet) {
  const { line, character } = sourceFile.getLineAndCharacterOfPosition(pos);
  violations.push({
    file: path.relative(ROOT, filePath).replaceAll("\\", "/"),
    line: line + 1,
    column: character + 1,
    rule,
    message,
    snippet: snippet.trim().slice(0, 100),
  });
}

function checkClassString(text, filePath, sourceFile, pos) {
  for (const match of text.matchAll(ARBITRARY_CLASS_REGEX)) {
    const token = match[0].trim();
    const isVariant = token.includes("]:");
    addViolation(
      filePath,
      sourceFile,
      pos + (match.index ?? 0),
      isVariant ? "no-arbitrary-variant" : "no-arbitrary-value",
      isVariant
        ? `Prohibited arbitrary Tailwind variant "${token}". Use standard named variants or semantic CSS.`
        : `Prohibited arbitrary Tailwind value "${token}". Use standard utilities or named theme tokens in app/globals.css.`,
      token,
    );
  }
}

function checkHexColors(text, filePath, sourceFile, pos) {
  for (const match of text.matchAll(HEX_COLOR_REGEX)) {
    const hex = match[0];
    // Skip URL fragment identifiers like "#main-content" (already filtered by hex length/chars)
    addViolation(
      filePath,
      sourceFile,
      pos + (match.index ?? 0),
      "no-hardcoded-hex",
      `Prohibited hardcoded hex color "${hex}". Use a named brand token from app/globals.css.`,
      hex,
    );
  }
}

function checkTemplateExpression(node, filePath, sourceFile, inClassContext) {
  if (!inClassContext) return;
  const headText = node.head.text;
  if (DYNAMIC_TW_PREFIX_REGEX.test(headText)) {
    addViolation(
      filePath,
      sourceFile,
      node.getStart(sourceFile),
      "no-dynamic-tailwind-class",
      "Avoid dynamically constructing Tailwind utility names from interpolated variables; map to complete static class strings.",
      node.getText(sourceFile),
    );
  }
  for (const span of node.templateSpans) {
    if (DYNAMIC_TW_PREFIX_REGEX.test(span.literal.text)) {
      addViolation(
        filePath,
        sourceFile,
        span.getStart(sourceFile),
        "no-dynamic-tailwind-class",
        "Avoid dynamically constructing Tailwind utility names from interpolated variables; map to complete static class strings.",
        span.getText(sourceFile),
      );
    }
  }
}

function collectIconImports(sourceFile) {
  const iconNames = new Set();
  for (const stmt of sourceFile.statements) {
    if (!ts.isImportDeclaration(stmt) || !stmt.importClause?.namedBindings) {
      continue;
    }
    const moduleText = ts.isStringLiteral(stmt.moduleSpecifier)
      ? stmt.moduleSpecifier.text
      : "";
    if (moduleText !== "lucide-react" && !moduleText.includes("/icons/")) {
      continue;
    }
    if (ts.isNamedImports(stmt.importClause.namedBindings)) {
      for (const el of stmt.importClause.namedBindings.elements) {
        iconNames.add(el.name.text);
      }
    }
  }
  return iconNames;
}

function hasJsxAttribute(openingElement, name) {
  return openingElement.attributes.properties.some(
    (prop) =>
      ts.isJsxAttribute(prop) &&
      ts.isIdentifier(prop.name) &&
      prop.name.text === name,
  );
}

function getStringJsxAttribute(openingElement, name) {
  for (const prop of openingElement.attributes.properties) {
    if (
      ts.isJsxAttribute(prop) &&
      ts.isIdentifier(prop.name) &&
      prop.name.text === name &&
      prop.initializer &&
      ts.isStringLiteral(prop.initializer)
    ) {
      return prop.initializer.text;
    }
  }
  return undefined;
}

function containsIconElement(rootNode, iconNames) {
  let found = false;
  function search(node) {
    if (found) return;
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      if (ts.isIdentifier(node.tagName)) {
        const name = node.tagName.text;
        if (name === "svg" || iconNames.has(name)) {
          found = true;
          return;
        }
      }
    }
    ts.forEachChild(node, search);
  }
  ts.forEachChild(rootNode, search);
  return found;
}

function visitNode(node, filePath, sourceFile, inClassContext, iconNames) {
  // Check Button asChild includes a contextual icon (exempt variant="link")
  if (
    ts.isJsxElement(node) &&
    ts.isIdentifier(node.openingElement.tagName) &&
    node.openingElement.tagName.text === "Button" &&
    hasJsxAttribute(node.openingElement, "asChild") &&
    getStringJsxAttribute(node.openingElement, "variant") !== "link" &&
    !containsIconElement(node, iconNames)
  ) {
    addViolation(
      filePath,
      sourceFile,
      node.openingElement.getStart(sourceFile),
      "button-icon-required",
      "Actionable <Button asChild> must include a meaningful, purpose-matched icon (lucide-react or components/icons/).",
      node.openingElement.getText(sourceFile),
    );
  }

  // Check inline style={{ ... }} in JSX
  if (
    ts.isJsxAttribute(node) &&
    ts.isIdentifier(node.name) &&
    node.name.text === "style"
  ) {
    addViolation(
      filePath,
      sourceFile,
      node.getStart(sourceFile),
      "no-inline-style",
      "Inline style attributes are prohibited. Use standard Tailwind utilities or semantic CSS classes in styles/patterns.css.",
      node.getText(sourceFile),
    );
    return;
  }

  // Enter className JSX attribute context
  let nextClassContext = inClassContext;
  if (
    ts.isJsxAttribute(node) &&
    ts.isIdentifier(node.name) &&
    (node.name.text === "className" || node.name.text.endsWith("ClassName"))
  ) {
    nextClassContext = true;
  }

  // Enter cn/clsx/cva/twMerge call expression context
  if (
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    CLASS_HELPER_NAMES.has(node.expression.text)
  ) {
    nextClassContext = true;
  }

  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    const text = node.text;
    const parent = node.parent;
    const isImportOrModule =
      ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent);

    if (!isImportOrModule) {
      if (nextClassContext) {
        checkClassString(text, filePath, sourceFile, node.getStart(sourceFile));
      }
      // Check hex colors in strings (skip SVG/meta strings only via SVG path check)
      const isJsxSvgAttribute =
        ts.isJsxAttribute(parent) &&
        ts.isIdentifier(parent.name) &&
        (parent.name.text === "d" ||
          parent.name.text === "viewBox" ||
          parent.name.text === "points");
      if (!isJsxSvgAttribute) {
        checkHexColors(text, filePath, sourceFile, node.getStart(sourceFile));
      }
    }
  } else if (ts.isTemplateExpression(node)) {
    checkTemplateExpression(node, filePath, sourceFile, nextClassContext);
    if (nextClassContext) {
      checkClassString(
        node.head.text,
        filePath,
        sourceFile,
        node.head.getStart(sourceFile),
      );
      for (const span of node.templateSpans) {
        checkClassString(
          span.literal.text,
          filePath,
          sourceFile,
          span.literal.getStart(sourceFile),
        );
      }
    }
  }

  ts.forEachChild(node, (child) =>
    visitNode(child, filePath, sourceFile, nextClassContext, iconNames),
  );
}

function walkDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath);
      continue;
    }
    const ext = path.extname(entry.name);
    if (!ALLOWED_EXTENSIONS.has(ext)) continue;
    const relative = path.relative(ROOT, fullPath).replaceAll("\\", "/");
    if (ALLOWLIST.has(relative)) continue;

    const code = fs.readFileSync(fullPath, "utf8");
    const scriptKind =
      ext === ".tsx"
        ? ts.ScriptKind.TSX
        : ext === ".jsx"
          ? ts.ScriptKind.JSX
          : ts.ScriptKind.TS;
    const sourceFile = ts.createSourceFile(
      fullPath,
      code,
      ts.ScriptTarget.Latest,
      true,
      scriptKind,
    );
    const iconNames = collectIconImports(sourceFile);
    visitNode(sourceFile, fullPath, sourceFile, false, iconNames);
  }
}

for (const dir of SCAN_DIRS) {
  walkDir(path.join(ROOT, dir));
}

if (violations.length > 0) {
  console.error(`\nDesign rule violations found (${violations.length}):\n`);
  for (const v of violations) {
    console.error(
      `  ${v.file}:${v.line}:${v.column}  [${v.rule}]  ${v.message}`,
    );
  }
  console.error("");
  process.exit(1);
}

console.log(
  `Design rule check passed across [${SCAN_DIRS.join(", ")}] — 0 violations.`,
);
