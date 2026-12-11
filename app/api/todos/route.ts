import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { todoInput } from "@/lib/validations";

export async function GET() {
  const todos = await prisma.todo.findMany({
    orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ todos });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = todoInput.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid todo." },
      { status: 400 },
    );
  }

  const todo = await prisma.todo.create({ data: parsed.data });
  return NextResponse.json({ todo }, { status: 201 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await prisma.todo.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
