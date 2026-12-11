import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/db";
import { ensureSeedTodos } from "@/lib/seed";

export const dynamic = "force-dynamic";

export type TodoDTO = {
  id: string;
  title: string;
  completed: boolean;
  priority: "LOW" | "MEDIUM" | "HIGH";
  createdAt: string;
};

export default async function HomePage() {
  let todos: TodoDTO[] = [];
  let dbOk = true;

  try {
    await ensureSeedTodos();
    todos = (
      await prisma.todo.findMany({
        orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
      })
    ).map((todo) => ({
      id: todo.id,
      title: todo.title,
      completed: todo.completed,
      priority: todo.priority,
      createdAt: todo.createdAt.toISOString(),
    }));
  } catch {
    dbOk = false;
  }

  return <AppShell initialTodos={todos} dbOk={dbOk} />;
}
