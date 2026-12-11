import type { ReactNode } from "react";

export type CodeLang = "tsx" | "ts" | "prisma" | "sql" | "bash" | "env" | "json" | "text";

const KEYWORDS: Record<string, Set<string>> = {
  ts: new Set([
    "import",
    "export",
    "from",
    "default",
    "const",
    "let",
    "var",
    "function",
    "return",
    "if",
    "else",
    "await",
    "async",
    "new",
    "type",
    "interface",
    "extends",
    "implements",
    "class",
    "extends",
    "try",
    "catch",
    "throw",
    "typeof",
    "keyof",
    "as",
    "satisfies",
    "static",
    "public",
    "private",
    "readonly",
    "enum",
    "in",
    "of",
    "for",
    "while",
    "switch",
    "case",
    "break",
    "continue",
    "null",
    "true",
    "false",
    "undefined",
    "this",
  ]),
  prisma: new Set([
    "generator",
    "datasource",
    "model",
    "enum",
    "provider",
    "output",
    "url",
    "env",
    "String",
    "Boolean",
    "DateTime",
    "Int",
    "Float",
    "Json",
    "Bytes",
    "BigInt",
    "Decimal",
    "default",
    "now",
    "cuid",
    "uuid",
    "autoincrement",
    "updatedAt",
    "id",
    "unique",
    "index",
    "map",
    "relation",
    "onDelete",
    "onUpdate",
  ]),
  sql: new Set([
    "select",
    "from",
    "where",
    "insert",
    "into",
    "values",
    "update",
    "set",
    "delete",
    "create",
    "table",
    "type",
    "as",
    "enum",
    "primary",
    "key",
    "not",
    "null",
    "default",
    "true",
    "false",
    "order",
    "by",
    "asc",
    "desc",
    "limit",
    "offset",
    "join",
    "left",
    "right",
    "inner",
    "on",
    "and",
    "or",
    "count",
    "filter",
    "timestamp",
    "with",
    "time",
    "zone",
    "constraint",
    "index",
    "drop",
    "if",
    "exists",
    "returning",
    "distinct",
    "group",
    "having",
  ]),
  json: new Set(["true", "false", "null"]),
  bash: new Set([
    "git",
    "npm",
    "npx",
    "node",
    "cd",
    "ls",
    "curl",
    "psql",
    "mkdir",
    "touch",
    "echo",
    "export",
    "clear",
    "sudo",
    "pnpm",
    "yarn",
    "bun",
  ]),
  env: new Set(["DATABASE_URL", "POSTGRES_URL", "DIRECT_URL", "NODE_ENV"]),
  text: new Set(),
};

const MASTER =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|--[^\n]*|#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(@[A-Za-z_]\w*)|(\b\d+(?:\.\d+)?\b)|(\$[A-Z_][A-Z0-9_]*)|(--?[A-Za-z][\w-]*)|([A-Za-z_$][\w$]*)/g;

const CLASSES: Record<string, string> = {
  comment: "tok-comment",
  string: "tok-string",
  decorator: "tok-decorator",
  number: "tok-number",
  variable: "tok-variable",
  flag: "tok-flag",
  keyword: "tok-keyword",
  type: "tok-type",
  function: "tok-function",
  boolean: "tok-boolean",
  plain: "tok-plain",
};

function classifyIdentifier(word: string, lang: CodeLang, nextChar: string): string {
  const lower = word.toLowerCase();
  if (KEYWORDS[lang]?.has(lower) || KEYWORDS[lang]?.has(word)) {
    return lower === "true" || lower === "false" || lower === "null"
      ? "boolean"
      : "keyword";
  }
  if (["true", "false", "null", "undefined"].includes(lower)) return "boolean";
  if (lang === "sql" && KEYWORDS.sql.has(lower)) return "keyword";
  if (lang === "prisma" && KEYWORDS.prisma.has(word)) return "keyword";
  if (nextChar === "(") return "function";
  if (/^[A-Z]/.test(word)) return "type";
  return "plain";
}

export function highlight(code: string, lang: CodeLang): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  MASTER.lastIndex = 0;

  while ((match = MASTER.exec(code)) !== null) {
    if (match.index > last) {
      nodes.push(code.slice(last, match.index));
    }
    const [full, comment, string, decorator, number, variable, flag, identifier] = match;
    let cls = "plain";
    if (comment) cls = "comment";
    else if (string) cls = "string";
    else if (decorator) cls = "decorator";
    else if (number) cls = "number";
    else if (variable) cls = "variable";
    else if (flag) cls = lang === "bash" ? "flag" : "plain";
    else if (identifier) {
      const nextChar = code[MASTER.lastIndex] ?? "";
      cls = classifyIdentifier(identifier, lang, nextChar);
    }
    nodes.push(
      <span key={`${match.index}-${full}`} className={CLASSES[cls]}>
        {full}
      </span>,
    );
    last = match.index + full.length;
  }
  if (last < code.length) nodes.push(code.slice(last));
  return nodes;
}
