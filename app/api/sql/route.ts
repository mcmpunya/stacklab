import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const FORBIDDEN =
  /\b(insert|update|delete|drop|alter|truncate|create|grant|revoke|copy|call|do|merge|into)\b/i;

function serialize(value: unknown): unknown {
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, serialize(v)]),
    );
  }
  return value;
}

export async function POST(request: Request) {
  let body: { sql?: unknown } | null = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const sql = typeof body?.sql === "string" ? body.sql.trim() : "";
  if (!sql) {
    return NextResponse.json({ error: "Type a SELECT query first." }, { status: 400 });
  }
  if (!/^select\b/i.test(sql)) {
    return NextResponse.json(
      { error: "Only SELECT queries are allowed in this playground." },
      { status: 400 },
    );
  }
  const withoutTrailing = sql.replace(/;\s*$/, "");
  if (withoutTrailing.includes(";")) {
    return NextResponse.json({ error: "Run one statement at a time." }, { status: 400 });
  }
  if (FORBIDDEN.test(withoutTrailing)) {
    return NextResponse.json(
      { error: "That statement is not allowed. The playground is read-only." },
      { status: 400 },
    );
  }

  try {
    const rows = await prisma.$queryRawUnsafe(withoutTrailing);
    return NextResponse.json({ rows: serialize(rows) });
  } catch (err) {
    const message =
      err instanceof Error ? err.message.split("\n").slice(0, 4).join("\n") : "Query failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
