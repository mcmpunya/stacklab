"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { todoInput } from "@/lib/validations";

export type ActionState = { error: string | null };

export async function addTodo(input: unknown): Promise<ActionState> {
  const parsed = todoInput.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid todo." };
  }

  await prisma.todo.create({ data: parsed.data });
  revalidatePath("/");
  return { error: null };
}

export async function toggleTodo(id: string, completed: boolean): Promise<ActionState> {
  if (typeof id !== "string" || id.length === 0) {
    return { error: "Missing todo id." };
  }

  await prisma.todo.update({ where: { id }, data: { completed } });
  revalidatePath("/");
  return { error: null };
}

export async function deleteTodo(id: string): Promise<ActionState> {
  if (typeof id !== "string" || id.length === 0) {
    return { error: "Missing todo id." };
  }

  await prisma.todo.delete({ where: { id } });
  revalidatePath("/");
  return { error: null };
}
