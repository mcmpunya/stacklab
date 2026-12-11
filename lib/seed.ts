import { prisma } from "@/lib/db";

const sampleTodos = [
  {
    title: "Finish the Next.js + Prisma tutorial",
    priority: "HIGH" as const,
    completed: false,
  },
  {
    title: "Push my first commit to GitHub",
    priority: "MEDIUM" as const,
    completed: true,
  },
  {
    title: "Read the Prisma relations docs",
    priority: "LOW" as const,
    completed: false,
  },
  {
    title: "Show the todo app to a friend",
    priority: "MEDIUM" as const,
    completed: false,
  },
];

/**
 * Gives every student a few rows to look at the first time they
 * reach Step 5. Safe to call on every request: it only writes
 * when the table is empty.
 */
export async function ensureSeedTodos() {
  const count = await prisma.todo.count();
  if (count > 0) return;
  await prisma.todo.createMany({ data: sampleTodos });
}
