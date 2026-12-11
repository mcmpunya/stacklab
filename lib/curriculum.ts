export type CodeLang = "tsx" | "ts" | "prisma" | "sql" | "bash" | "env" | "json" | "text";

export type Block =
  | { type: "h"; text: string }
  | { type: "p"; text: string }
  | { type: "code"; file?: string; lang: CodeLang; code: string; note?: string }
  | { type: "callout"; tone: "tip" | "warn" | "info" | "deep"; title?: string; text: string }
  | { type: "terminal"; title?: string; commands: { cmd: string; label?: string }[]; note?: string }
  | { type: "files"; tree: string; caption?: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "table"; columns: string[]; rows: string[][] }
  | { type: "quiz"; question: string; options: string[]; answer: number; explanation: string }
  | { type: "try"; title?: string; items: string[] }
  | { type: "sqlplayground" }
  | { type: "architecture" }
  | { type: "final" };

export type Step = {
  id: string;
  chapter: string;
  title: string;
  minutes: number;
  summary: string;
  commit?: { message: string; files: string[] };
  blocks: Block[];
};

export const steps: Step[] = [
  {
    id: "s0",
    chapter: "Start here",
    title: "Welcome to StackLab",
    minutes: 4,
    summary:
      "Meet the workspace, the stack, and the todo app you are about to build.",
    blocks: [
      {
        type: "p",
        text: "Most tutorials show you code and hope it clicks. This one works differently: **you are already inside the app you are building**. The Preview panel on the right is not a screenshot — it is a real Next.js app talking to a real PostgreSQL database, and every lesson unlocks another piece of it.",
      },
      { type: "architecture" },
      {
        type: "h",
        text: "How the workspace works",
      },
      {
        type: "p",
        text: "The screen is split into three areas. The **left sidebar** is your course: ten steps, each one a short lesson that ends with a commit. The **center** holds the explanation, the code, and the commands for the current step. The **right panel** is your lab: Preview runs the todo app, Terminal simulates your shell, Git tracks your history, and API lets you call your own endpoints.",
      },
      {
        type: "list",
        items: [
          "**Preview** — the live todo app. It starts locked and unlocks as you complete steps.",
          "**Terminal** — a simulated shell. Click any command in a lesson to run it here and read the output.",
          "**Git** — the commit history you build, one commit per step, drawn as a branch graph.",
          "**API** — a request runner for the REST endpoints you write in Step 8.",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Progress is saved in this browser",
        text: "Completed steps and your current position live in localStorage, so you can close the tab and come back. Nothing is sent to a server except the todos you create in the app.",
      },
      {
        type: "h",
        text: "The stack you will learn",
      },
      {
        type: "list",
        items: [
          "**Next.js 16** — the React framework: file-based routing, Server Components, Server Actions, and route handlers.",
          "**PostgreSQL 17** — a relational database: tables, rows, SQL, and a real connection string.",
          "**Prisma 7** — a type-safe ORM: schema, migrations, and a generated client for queries.",
          "**TypeScript** — catches mistakes before the browser ever sees them.",
        ],
      },
      {
        type: "terminal",
        title: "Check your tools",
        commands: [
          { cmd: "node -v" },
          { cmd: "git --version" },
        ],
        note: "Node 20 or newer is enough for Next.js 16. If git is missing, install it before Step 1.",
      },
      {
        type: "try",
        title: "Before you continue",
        items: [
          "Run `node -v` and `git --version` in the Terminal tab.",
          "Open the Git tab: it is empty until your first commit.",
          "Look at the Preview tab: the app is locked until Step 2.",
        ],
      },
      {
        type: "quiz",
        question: "In this architecture, which layer talks directly to PostgreSQL?",
        options: [
          "The React components in the browser",
          "Next.js Server Actions and Server Components, through Prisma",
          "The Next.js router",
          "The browser's fetch API",
        ],
        answer: 1,
        explanation:
          "React components render UI. Server Components and Server Actions run on the Next.js server, and they use Prisma to query PostgreSQL. The browser never receives database credentials.",
      },
    ],
  },
  {
    id: "s1",
    chapter: "Foundation",
    title: "Scaffold the project and make your first commit",
    minutes: 8,
    summary:
      "Create a Next.js app, learn what each file does, and save a snapshot with git.",
    commit: {
      message: "chore: scaffold Next.js todo app",
      files: [
        "package.json",
        "app/layout.tsx",
        "app/page.tsx",
        "app/globals.css",
        ".gitignore",
      ],
    },
    blocks: [
      {
        type: "p",
        text: "Every project starts with a folder and a few config files. Next.js ships `create-next-app`, a command that asks a handful of questions and then writes a working app for you. We will call the project **todo-academy**.",
      },
      {
        type: "h",
        text: "Create the app",
      },
      {
        type: "code",
        file: "terminal",
        lang: "bash",
        code: "npx create-next-app@latest todo-academy\ncd todo-academy",
        note: "Answer: TypeScript yes, ESLint yes, Tailwind no, src directory no, App Router yes, Turbopack yes, import alias default.",
      },
      {
        type: "files",
        tree: `todo-academy/
├── app/
│   ├── globals.css        global styles
│   ├── layout.tsx         the root layout: <html>, <body>, fonts
│   └── page.tsx           the "/" route
├── public/                images and static files
├── .gitignore             files git should ignore
├── next.config.ts         Next.js configuration
├── package.json           scripts and dependencies
└── tsconfig.json          TypeScript options`,
        caption: "What create-next-app generated. The app/ folder is the only one you will edit for a while.",
      },
      {
        type: "h",
        text: "The two files that matter most",
      },
      {
        type: "p",
        text: "`app/layout.tsx` wraps every page. It is where you put the `<html>` and `<body>` tags, load fonts, and render navigation that should appear on every route. `app/page.tsx` is the page shown at `/` — the home route. In the App Router, **a folder inside `app/` becomes a URL path**, and a `page.tsx` inside that folder becomes the page.",
      },
      {
        type: "code",
        file: "app/layout.tsx",
        lang: "tsx",
        code: `import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Todo Academy",
  description: "A full-stack todo app built with Next.js and Prisma.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/">Todo Academy</Link>
          <nav>
            <Link href="/todos">Todos</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}`,
      },
      {
        type: "code",
        file: "app/page.tsx",
        lang: "tsx",
        code: `export default function HomePage() {
  return (
    <section>
      <h1>Your todos, without the noise</h1>
      <p>A tiny full-stack app built one commit at a time.</p>
    </section>
  );
}`,
      },
      {
        type: "callout",
        tone: "info",
        title: "Why does layout.tsx accept children?",
        text: "Nested layouts are a core App Router idea: each route renders inside its parent layout. `children` is the page (or nested layout) that the router picked for the current URL.",
      },
      {
        type: "h",
        text: "Save a snapshot with git",
      },
      {
        type: "p",
        text: "Git is a time machine for your folder. `git init` creates a repository, `git add .` stages every change, and `git commit` stores a named snapshot. A commit is not a backup — it is a **checkpoint you can return to**, diff, or share. From here on, every lesson ends with exactly one commit.",
      },
      {
        type: "code",
        file: "terminal",
        lang: "bash",
        code: `git init
git add .
git status
git commit -m "chore: scaffold Next.js todo app"
git log --oneline`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "Never commit secrets or dependencies",
        text: "`node_modules/` is reproducible from `package.json`, and `.env` will soon hold your database password. create-next-app already writes a `.gitignore` with both entries — check it before your first commit.",
      },
      {
        type: "terminal",
        title: "Run the whole sequence",
        commands: [
          { cmd: "git init" },
          { cmd: "git add ." },
          { cmd: "git status" },
          { cmd: 'git commit -m "chore: scaffold Next.js todo app"' },
          { cmd: "git log --oneline" },
        ],
        note: "The commit hash is generated for you. Your real hash will look different — that is normal.",
      },
      {
        type: "try",
        title: "Checkpoint",
        items: [
          "Run the scaffold command in the Terminal tab.",
          "Commit the project and confirm it appears in the Git tab.",
          "Start the dev server with `npm run dev` and open the Preview tab.",
        ],
      },
      {
        type: "quiz",
        question: "What does `git add .` do?",
        options: [
          "Uploads the project to GitHub",
          "Stages every changed file so the next commit includes them",
          "Creates a new branch",
          "Deletes untracked files",
        ],
        answer: 1,
        explanation:
          "`git add` moves changes into the staging area. Only staged changes are included in the next `git commit`. Pushing to GitHub is a separate command, `git push`.",
      },
    ],
  },
  {
    id: "s2",
    chapter: "Foundation",
    title: "Routing and your first page",
    minutes: 10,
    summary:
      "Turn folders into routes, render a todo list from a server component, and add navigation.",
    commit: {
      message: "feat: add todos page with static list",
      files: ["app/todos/page.tsx", "components/TodoList.tsx"],
    },
    blocks: [
      {
        type: "p",
        text: "A todo app needs a page that lists todos. In the App Router you do not register routes in a config file: **you create a folder**. Add `app/todos/page.tsx` and the URL `/todos` exists.",
      },
      {
        type: "files",
        tree: `app/
├── layout.tsx
├── page.tsx          →  /
└── todos/
    └── page.tsx      →  /todos`,
        caption: "Folders map to URL segments. A page.tsx makes the segment renderable.",
      },
      {
        type: "h",
        text: "A server component that returns JSX",
      },
      {
        type: "p",
        text: "Components inside `app/` are **Server Components** by default. They run on the server at request time, they can be `async`, and they can read files or query a database directly. There is no `useEffect`, no loading spinner, and no extra client-side fetch.",
      },
      {
        type: "code",
        file: "app/todos/page.tsx",
        lang: "tsx",
        code: `import { TodoList } from "@/components/TodoList";

const sampleTodos = [
  { id: "1", title: "Finish the tutorial", completed: false, priority: "HIGH" },
  { id: "2", title: "Push my first commit", completed: true, priority: "MEDIUM" },
  { id: "3", title: "Read the Prisma docs", completed: false, priority: "LOW" },
];

export default function TodosPage() {
  return (
    <main className="todos-page">
      <header>
        <h1>Todos</h1>
        <p>{sampleTodos.filter((t) => !t.completed).length} open</p>
      </header>
      <TodoList todos={sampleTodos} />
    </main>
  );
}`,
      },
      {
        type: "code",
        file: "components/TodoList.tsx",
        lang: "tsx",
        code: `type Todo = {
  id: string;
  title: string;
  completed: boolean;
  priority: "LOW" | "MEDIUM" | "HIGH";
};

export function TodoList({ todos }: { todos: Todo[] }) {
  if (todos.length === 0) {
    return <p className="empty">No todos yet. Add your first one!</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li key={todo.id}>
          <input type="checkbox" checked={todo.completed} readOnly />
          <span>{todo.title}</span>
        </li>
      ))}
    </ul>
  );
}`,
      },
      {
        type: "callout",
        tone: "info",
        title: "Props cross the server/client boundary",
        text: "`TodoList` receives plain objects, not functions or class instances. That matters later: whatever a Server Component passes to a Client Component must be serializable to the client.",
      },
      {
        type: "h",
        text: "Navigation with Link",
      },
      {
        type: "p",
        text: "Use `next/link` instead of `<a>` for internal navigation. Link prefetches routes in the background and updates the URL without a full page reload. The home page and the todos page should share the header from `layout.tsx`, so add both links there.",
      },
      {
        type: "code",
        file: "app/layout.tsx",
        lang: "tsx",
        code: `<header className="site-header">
  <Link href="/">Todo Academy</Link>
  <nav>
    <Link href="/todos">Todos</Link>
  </nav>
</header>`,
      },
      {
        type: "h",
        text: "Loading and empty states",
      },
      {
        type: "p",
        text: "Routes can be slow — especially once they hit a database. Add a `loading.tsx` file next to `page.tsx` and Next.js shows it automatically while the page prepares. Empty states deserve the same care: a blank screen teaches the user nothing, but a friendly message tells them what to do next.",
      },
      {
        type: "code",
        file: "app/todos/loading.tsx",
        lang: "tsx",
        code: `export default function Loading() {
  return <p className="skeleton">Loading your todos…</p>;
}`,
      },
      {
        type: "terminal",
        title: "See it in the browser",
        commands: [{ cmd: "npm run dev" }],
        note: "The Preview tab is your browser. It starts showing the sample list as soon as this step is complete.",
      },
      {
        type: "try",
        title: "Checkpoint",
        items: [
          "Complete this step to unlock the static todo list in Preview.",
          "Visit both routes: the home page and `/todos`.",
          "Inspect the page: the todo markup arrives in the HTML, not in a later fetch.",
        ],
      },
      {
        type: "quiz",
        question: "Which file creates the `/todos` route?",
        options: ["app/todos.tsx", "app/todos/page.tsx", "app/todos/route.ts", "pages/todos.tsx"],
        answer: 1,
        explanation:
          "In the App Router, a folder under `app/` is a URL segment and `page.tsx` is its UI. `route.ts` defines an API route, not a page.",
      },
    ],
  },
  {
    id: "s3",
    chapter: "Data layer",
    title: "PostgreSQL: where your data lives",
    minutes: 12,
    summary:
      "Understand tables and SQL, connect to Postgres, and run your first real queries.",
    commit: {
      message: "chore: configure postgres connection",
      files: [".env", ".env.example"],
    },
    blocks: [
      {
        type: "p",
        text: "The sample list is hardcoded, which means it disappears on every refresh and is the same for everyone. A database fixes both problems: it stores data on disk, lets many clients read and write safely, and answers questions with SQL.",
      },
      {
        type: "h",
        text: "Why not just an array?",
      },
      {
        type: "table",
        columns: ["", "In-memory array", "PostgreSQL"],
        rows: [
          ["Survives a restart", "No", "Yes"],
          ["Shared between users", "No", "Yes"],
          ["Concurrent writes", "Race conditions", "Transactions and locks"],
          ["Query language", "JavaScript", "SQL"],
          ["Type safety", "Runtime only", "Schema + constraints"],
        ],
      },
      {
        type: "h",
        text: "Tables, rows, and columns",
      },
      {
        type: "p",
        text: "A database is organized into **tables**. Each table has **columns** with a fixed type, and each **row** is one record. Our `Todo` table stores a title, a completion flag, a priority, and timestamps. The `id` column is the **primary key**: a value that uniquely identifies the row.",
      },
      {
        type: "code",
        file: "sql",
        lang: "sql",
        code: `CREATE TABLE "Todo" (
  "id" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "completed" BOOLEAN NOT NULL DEFAULT false,
  "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);`,
        note: "Prisma will generate this for you in Step 4. Reading it now makes the migration less magical.",
      },
      {
        type: "list",
        items: [
          "`TEXT` — a string of any length, used for the id and title.",
          "`BOOLEAN` — true or false, used for `completed`.",
          "`TIMESTAMP(3)` — a date and time with millisecond precision.",
          "`NOT NULL` — a constraint: the column must always have a value.",
          "`DEFAULT` — the value used when the client does not supply one.",
        ],
      },
      {
        type: "h",
        text: "SQL in four statements",
      },
      {
        type: "code",
        lang: "sql",
        file: "the queries you will use",
        code: `-- read rows
SELECT id, title, completed FROM "Todo" WHERE completed = false;

-- create a row
INSERT INTO "Todo" (id, title, priority, "updatedAt")
VALUES ('cj9k2m', 'Learn SQL', 'HIGH', NOW());

-- change a row
UPDATE "Todo" SET completed = true WHERE id = 'cj9k2m';

-- remove a row
DELETE FROM "Todo" WHERE id = 'cj9k2m';`,
      },
      {
        type: "callout",
        tone: "info",
        title: "Why the quotes around \"Todo\"?",
        text: "PostgreSQL folds unquoted identifiers to lowercase. Prisma names the table after your model (`Todo`), so you must quote it to preserve the capital T. Try both in the playground below and compare the errors.",
      },
      {
        type: "h",
        text: "The connection string",
      },
      {
        type: "p",
        text: "Your app needs three things to reach the database: where it is, which database to use, and credentials. A connection string packs all three into one URL. In production it lives in an environment variable, never in source code.",
      },
      {
        type: "code",
        file: ".env",
        lang: "env",
        code: `POSTGRES_URL="postgresql://postgres:postgres@127.0.0.1:5433/stacklab"`,
        note: "This project uses POSTGRES_URL because the sandbox already defines DATABASE_URL globally. In your own repo, DATABASE_URL is the conventional name.",
      },
      {
        type: "list",
        items: [
          "`postgresql://` — the protocol and driver.",
          "`postgres:postgres` — username and password.",
          "`127.0.0.1:5433` — host and port.",
          "`/stacklab` — the database name.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Keep .env out of git",
        text: "A committed password is a leaked password. Add `.env` to `.gitignore` and commit a `.env.example` with placeholders instead. Next.js and Prisma both read `.env` automatically in development.",
      },
      {
        type: "h",
        text: "Inspect the database",
      },
      {
        type: "p",
        text: "`psql` is Postgres's command-line client. `\l` lists databases, `\dt` lists tables, and you can type any SQL statement ending with a semicolon. In this course the database is already running, so you can query it right now.",
      },
      {
        type: "code",
        lang: "bash",
        file: "terminal",
        code: `psql "$POSTGRES_URL"
\\dt
SELECT count(*) FROM "Todo";`,
      },
      {
        type: "sqlplayground",
      },
      {
        type: "terminal",
        title: "Connect and look around",
        commands: [
          { cmd: 'psql "$POSTGRES_URL"' },
          { cmd: "SELECT count(*) FROM \"Todo\";" },
        ],
        note: "The terminal is a shell simulation. Use the SQL Playground above for real queries against the live database.",
      },
      {
        type: "try",
        title: "Checkpoint",
        items: [
          "Run `SELECT * FROM \"Todo\" ORDER BY \"createdAt\" DESC;` in the playground.",
          "Count the rows: `SELECT count(*) FROM \"Todo\";`.",
          "Try `SELECT * FROM todo;` without quotes and read the error.",
        ],
      },
      {
        type: "quiz",
        question: "Which statement reads rows from a table?",
        options: ["INSERT INTO", "SELECT", "UPDATE", "CREATE TABLE"],
        answer: 1,
        explanation:
          "`SELECT` queries data. `INSERT` creates rows, `UPDATE` changes them, and `CREATE TABLE` defines the table itself.",
      },
    ],
  },
  {
    id: "s4",
    chapter: "Data layer",
    title: "Prisma: schema, migrations, and the client",
    minutes: 14,
    summary:
      "Model the Todo table in schema.prisma, migrate the database, and generate a type-safe client.",
    commit: {
      message: "feat: add prisma schema and initial migration",
      files: [
        "prisma/schema.prisma",
        "prisma.config.ts",
        "lib/db.ts",
        "prisma/migrations/20261211131618_init/migration.sql",
      ],
    },
    blocks: [
      {
        type: "p",
        text: "You could talk to Postgres with raw SQL strings, but keeping them in sync with TypeScript types is painful. **Prisma** is an ORM: you describe your data in a schema file, Prisma generates a typed client, and every query is checked by the compiler before it runs.",
      },
      {
        type: "h",
        text: "Describe the data in schema.prisma",
      },
      {
        type: "code",
        file: "prisma/schema.prisma",
        lang: "prisma",
        code: `generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum Priority {
  LOW
  MEDIUM
  HIGH
}

model Todo {
  id        String   @id @default(cuid())
  title     String
  completed Boolean  @default(false)
  priority  Priority @default(MEDIUM)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([createdAt])
}`,
      },
      {
        type: "list",
        items: [
          "`model Todo` — maps to a table named `Todo`.",
          "`@id` — marks the primary key; `cuid()` generates a unique, URL-safe id in the app.",
          "`@default` — supplies a value when the client omits the field.",
          "`@updatedAt` — Prisma writes the current timestamp on every update.",
          "`enum Priority` — a Postgres enum type, so invalid values are rejected by the database.",
          "`@@index([createdAt])` — speeds up queries that sort or filter by creation time.",
        ],
      },
      {
        type: "callout",
        tone: "deep",
        title: "Prisma 7 moved the connection URL",
        text: "Older tutorials put `url = env(\"DATABASE_URL\")` inside the datasource block. In Prisma 7 the URL lives in `prisma.config.ts`, and the client is created with a driver adapter. If you copy an older schema, the CLI will stop you with a validation error.",
      },
      {
        type: "code",
        file: "prisma.config.ts",
        lang: "ts",
        code: `import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("POSTGRES_URL"),
  },
});`,
      },
      {
        type: "h",
        text: "Migrations: versioned schema changes",
      },
      {
        type: "p",
        text: "A migration is a SQL file that moves the database from one schema version to the next. `prisma migrate dev` compares your schema with the migration history, generates the SQL, applies it, and records it in `prisma/migrations/`. Teammates and production servers replay the same files, so every environment ends up identical.",
      },
      {
        type: "code",
        file: "prisma/migrations/20261211131618_init/migration.sql",
        lang: "sql",
        code: `CREATE TYPE "Priority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

CREATE TABLE "Todo" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "completed" BOOLEAN NOT NULL DEFAULT false,
  "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "Todo_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Todo_createdAt_idx" ON "Todo"("createdAt");`,
      },
      {
        type: "code",
        file: "terminal",
        lang: "bash",
        code: `npx prisma init
npx prisma migrate dev --name init
npx prisma studio`,
        note: "migrate dev is for development. In production you run prisma migrate deploy, which applies existing migrations without generating new ones.",
      },
      {
        type: "callout",
        tone: "tip",
        title: "migrate dev vs db push",
        text: "`prisma db push` syncs the schema without creating migration files. It is fine for a throwaway prototype, but it loses the history you need for production. This course always uses migrations.",
      },
      {
        type: "h",
        text: "Create the client once",
      },
      {
        type: "p",
        text: "After generating, you import `PrismaClient` from the generated folder and hand it a driver adapter. Create **one** client and reuse it. In development, Next.js reloads modules on every edit, so we cache the client on `globalThis` to avoid opening a new connection pool per reload.",
      },
      {
        type: "code",
        file: "lib/db.ts",
        lang: "ts",
        code: `import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.POSTGRES_URL });

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "The client must never reach the browser",
        text: "`lib/db.ts` reads `POSTGRES_URL`. Import it only from Server Components, Server Actions, or route handlers. Importing it into a Client Component would bundle your credentials and break at runtime.",
      },
      {
        type: "terminal",
        title: "Create and apply the migration",
        commands: [
          { cmd: "npx prisma init" },
          { cmd: "npx prisma migrate dev --name init" },
          { cmd: "npx prisma studio" },
        ],
      },
      {
        type: "try",
        title: "Checkpoint",
        items: [
          "Run the migration in the Terminal tab.",
          "Confirm the `Todo` table exists with the SQL Playground.",
          "Inspect the generated client in `generated/prisma/client.ts` in your editor.",
        ],
      },
      {
        type: "quiz",
        question: "What does `prisma migrate dev --name init` do?",
        options: [
          "Only regenerates the TypeScript client",
          "Generates a SQL migration, applies it to the database, and regenerates the client",
          "Creates a new PostgreSQL server",
          "Deletes the database and recreates it",
        ],
        answer: 1,
        explanation:
          "`migrate dev` diffs the schema against the migration history, writes a new SQL file, applies it, and runs `prisma generate` so the client matches the new schema.",
      },
    ],
  },
  {
    id: "s5",
    chapter: "CRUD",
    title: "Read todos from Postgres",
    minutes: 10,
    summary:
      "Replace the hardcoded array with a Prisma query and design loading and empty states.",
    commit: {
      message: "feat: render todos from postgres",
      files: ["app/todos/page.tsx", "app/todos/loading.tsx"],
    },
    blocks: [
      {
        type: "p",
        text: "The database has a `Todo` table, but the page still shows the hardcoded array. Time to connect them. Because Server Components run on the server, the page can `await` the query and render the rows directly into HTML.",
      },
      {
        type: "h",
        text: "Your first Prisma query",
      },
      {
        type: "code",
        file: "app/todos/page.tsx",
        lang: "tsx",
        code: `import { prisma } from "@/lib/db";
import { TodoList } from "@/components/TodoList";

export default async function TodosPage() {
  const todos = await prisma.todo.findMany({
    orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
  });

  return (
    <main className="todos-page">
      <header>
        <h1>Todos</h1>
        <p>{todos.filter((t) => !t.completed).length} open</p>
      </header>
      <TodoList todos={todos} />
    </main>
  );
}`,
        note: "Note the async keyword: Server Components can be async functions. There is no useEffect and no client-side fetch.",
      },
      {
        type: "h",
        text: "Shaping the result",
      },
      {
        type: "p",
        text: "Prisma queries are objects, not strings. That gives you autocomplete, type checking, and a predictable shape. The examples below cover the operations this app needs — and a few you will want soon.",
      },
      {
        type: "code",
        lang: "ts",
        file: "prisma queries you will use",
        code: `// newest first
await prisma.todo.findMany({ orderBy: { createdAt: "desc" } });

// only open todos, at most 20
await prisma.todo.findMany({
  where: { completed: false },
  take: 20,
});

// only the columns you need
await prisma.todo.findMany({
  select: { id: true, title: true, completed: true },
});

// a single row, or null
await prisma.todo.findUnique({ where: { id: someId } });

// count without loading rows
const open = await prisma.todo.count({ where: { completed: false } });`,
      },
      {
        type: "callout",
        tone: "info",
        title: "Why orderBy completed first?",
        text: "Sorting by `completed` ascending puts unfinished todos before finished ones. The second sort key, `createdAt` descending, keeps each group newest-first. Try changing the order in the playground to see the difference.",
      },
      {
        type: "h",
        text: "Where the query runs",
      },
      {
        type: "p",
        text: "The component above runs on the server, so `prisma` can read the environment and open a connection. Only the resulting rows are serialized and sent to the browser. This is the main security win of Server Components: **credentials stay on the server**.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Keep database code out of Client Components",
        text: "A file with `\"use client\"` is shipped to the browser. Importing `lib/db.ts` from there would expose the connection string and fail on the client. Fetch in a Server Component or a Server Action, then pass plain data down.",
      },
      {
        type: "h",
        text: "Design the empty and loading states",
      },
      {
        type: "p",
        text: "A database-backed page has three meaningful states: loading, empty, and populated. `loading.tsx` covers the first. For the second, render a message that tells the user what to do — in this app, that means adding a todo, which unlocks in the next step.",
      },
      {
        type: "code",
        file: "components/TodoList.tsx",
        lang: "tsx",
        code: `if (todos.length === 0) {
  return (
    <div className="empty-state">
      <h2>Nothing here yet</h2>
      <p>Add your first todo above to see it stored in Postgres.</p>
    </div>
  );
}`,
      },
      {
        type: "terminal",
        title: "Verify the data",
        commands: [
          { cmd: "npm run dev" },
          { cmd: "SELECT count(*) FROM \"Todo\";" },
        ],
        note: "Use the SQL Playground in Step 3 for the SELECT — the terminal is for shell commands.",
      },
      {
        type: "try",
        title: "Checkpoint",
        items: [
          "Complete this step to switch Preview from sample data to live database rows.",
          "Add a row in the SQL Playground? You cannot — it is read-only. Rows are created in Step 6.",
          "Refresh the page: the todos persist because they live in Postgres.",
        ],
      },
      {
        type: "quiz",
        question: "Where should `prisma.todo.findMany()` be called?",
        options: [
          "Inside a useEffect hook in a Client Component",
          "In a Server Component or Server Action",
          "In a CSS module",
          "Directly in the browser console",
        ],
        answer: 1,
        explanation:
          "Prisma needs the server-side connection string. Server Components and Server Actions run on the server, so they can query safely and pass plain data to the client.",
      },
    ],
  },
  {
    id: "s6",
    chapter: "CRUD",
    title: "Create todos with Server Actions",
    minutes: 12,
    summary:
      "Build a form, validate input with zod, insert a row, and refresh the page.",
    commit: {
      message: "feat: create todos with server actions",
      files: ["lib/validations.ts", "app/todos/actions.ts", "components/TodoForm.tsx"],
    },
    blocks: [
      {
        type: "p",
        text: "Reading is only half the app. To create a todo, the browser sends the form to the server, the server validates it, inserts a row, and re-renders the page. **Server Actions** let you write that server function without hand-rolling an API endpoint.",
      },
      {
        type: "h",
        text: "The mutation flow",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "The user submits the form. The action receives the `FormData`.",
          "The action validates every field on the server with zod.",
          "If the data is valid, `prisma.todo.create` inserts the row.",
          "`revalidatePath` tells Next.js the page's data is stale.",
          "Next.js re-renders the Server Component with the fresh row.",
        ],
      },
      {
        type: "h",
        text: "Validate at the boundary",
      },
      {
        type: "p",
        text: "Never trust input from the browser — even a disabled dropdown can be edited in DevTools. **zod** defines a schema once and parses unknown values into typed data. If parsing fails, return a message instead of touching the database.",
      },
      {
        type: "code",
        file: "lib/validations.ts",
        lang: "ts",
        code: `import { z } from "zod";

export const priorityValues = ["LOW", "MEDIUM", "HIGH"] as const;

export const todoInput = z.object({
  title: z
    .string()
    .trim()
    .min(1, "A todo needs a title.")
    .max(80, "Keep it under 80 characters."),
  priority: z.enum(priorityValues).default("MEDIUM"),
});`,
      },
      {
        type: "h",
        text: "Write the Server Action",
      },
      {
        type: "code",
        file: "app/todos/actions.ts",
        lang: "ts",
        code: `"use server";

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
}`,
        note: "The \"use server\" directive at the top marks every exported function as a Server Action. It must be the first statement in the file.",
      },
      {
        type: "h",
        text: "The form",
      },
      {
        type: "p",
        text: "The form is a Client Component because it uses state and a transition. It calls the action, shows a pending state, and adds an optimistic row so the list feels instant. If the server returns an error, the optimistic row disappears and the message is shown.",
      },
      {
        type: "code",
        file: "components/TodoForm.tsx",
        lang: "tsx",
        code: `"use client";

import { useRef, useState, useTransition } from "react";
import { addTodo } from "@/app/todos/actions";

export function TodoForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={ref}
      action={(formData) => {
        const title = String(formData.get("title") ?? "");
        const priority = String(formData.get("priority") ?? "MEDIUM");
        setError(null);
        startTransition(async () => {
          const result = await addTodo({ title, priority });
          if (result.error) setError(result.error);
          else ref.current?.reset();
        });
      }}
    >
      <input name="title" placeholder="What needs doing?" required />
      <select name="priority" defaultValue="MEDIUM">
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
      </select>
      <button disabled={pending}>{pending ? "Adding…" : "Add"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "Do not forget revalidatePath",
        text: "Without `revalidatePath`, Next.js keeps serving the cached page and your new todo never appears. The action inserts the row; revalidation refreshes the UI. Both halves are required.",
      },
      {
        type: "callout",
        tone: "info",
        title: "Why not just use an API route?",
        text: "Server Actions are the simplest option when the only client is your own UI: no endpoint to design, no fetch boilerplate, and forms work before JavaScript loads. Step 8 adds API routes for other clients — mobile apps, webhooks, and scripts.",
      },
      {
        type: "terminal",
        title: "Test it end to end",
        commands: [
          { cmd: "npm run dev" },
          { cmd: "SELECT count(*) FROM \"Todo\";" },
        ],
      },
      {
        type: "try",
        title: "Checkpoint",
        items: [
          "Complete this step to unlock the add form in Preview.",
          "Add a todo, then refresh the page — it persists in Postgres.",
          "Submit an empty title and read the validation message.",
          "Count the rows in the SQL Playground to see the insert.",
        ],
      },
      {
        type: "quiz",
        question: "Why validate the title inside the Server Action?",
        options: [
          "Because HTML required attributes do not exist",
          "Because the browser can be bypassed, so the server must enforce the rules",
          "Because zod runs faster on the server",
          "Because Prisma requires zod",
        ],
        answer: 1,
        explanation:
          "Client-side validation is a convenience, not a security boundary. Anyone can send arbitrary requests, so the server must re-check every field before writing to the database.",
      },
    ],
  },
  {
    id: "s7",
    chapter: "CRUD",
    title: "Update and delete todos",
    minutes: 10,
    summary:
      "Toggle completion, remove rows, and keep the UI responsive with optimistic updates.",
    commit: {
      message: "feat: toggle and delete todos",
      files: ["app/todos/actions.ts", "components/TodoItem.tsx"],
    },
    blocks: [
      {
        type: "p",
        text: "A todo list needs two more mutations: mark a row complete and remove it. Both start from the same idea — send the row's `id` to a Server Action, run a Prisma update or delete, then revalidate the page.",
      },
      {
        type: "h",
        text: "Every row needs a handle",
      },
      {
        type: "p",
        text: "The `id` is the only safe way to identify a row. It is a random cuid, not a position in a list, so deleting one todo never re-points another todo's buttons. Keep it in a hidden input or pass it directly to the action.",
      },
      {
        type: "code",
        file: "app/todos/actions.ts",
        lang: "ts",
        code: `"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

export async function toggleTodo(id: string, completed: boolean) {
  await prisma.todo.update({
    where: { id },
    data: { completed },
  });
  revalidatePath("/");
}

export async function deleteTodo(id: string) {
  await prisma.todo.delete({ where: { id } });
  revalidatePath("/");
}`,
      },
      {
        type: "h",
        text: "Optimistic updates",
      },
      {
        type: "p",
        text: "Waiting for the server before flipping a checkbox feels slow. `useOptimistic` lets the UI show the expected result immediately, then reconcile with the real data after the action finishes. If the action fails, React rolls the optimistic change back.",
      },
      {
        type: "code",
        file: "components/TodoItem.tsx",
        lang: "tsx",
        code: `"use client";

import { useOptimistic, useTransition } from "react";
import { deleteTodo, toggleTodo } from "@/app/todos/actions";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
  priority: "LOW" | "MEDIUM" | "HIGH";
};

export function TodoItem({
  todo,
  todos,
}: {
  todo: Todo;
  todos: Todo[];
}) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(todos);

  const current = optimistic.find((t) => t.id === todo.id) ?? todo;

  return (
    <li className={current.completed ? "done" : ""}>
      <input
        type="checkbox"
        checked={current.completed}
        disabled={pending}
        onChange={() =>
          startTransition(async () => {
            setOptimistic(
              optimistic.map((t) =>
                t.id === todo.id ? { ...t, completed: !t.completed } : t,
              ),
            );
            await toggleTodo(todo.id, !todo.completed);
          })
        }
      />
      <span>{current.title}</span>
      <button
        onClick={() =>
          startTransition(async () => {
            setOptimistic(optimistic.filter((t) => t.id !== todo.id));
            await deleteTodo(todo.id);
          })
        }
      >
        Delete
      </button>
    </li>
  );
}`,
      },
      {
        type: "callout",
        tone: "tip",
        title: "Delete with a POST, never a GET link",
        text: "A plain link to `/delete?id=...` would run on prefetch or on a crawler visit. Server Actions are always POST requests, so destructive changes cannot be triggered by accident.",
      },
      {
        type: "h",
        text: "Deleting many rows",
      },
      {
        type: "p",
        text: "Prisma also has `deleteMany` and `updateMany` for bulk operations. A \"clear completed\" button is a one-liner: `prisma.todo.deleteMany({ where: { completed: true } })`. Bulk operations skip per-row validation, so keep them behind an explicit action.",
      },
      {
        type: "terminal",
        title: "Try the mutations",
        commands: [
          { cmd: "npm run dev" },
          { cmd: "SELECT * FROM \"Todo\" WHERE completed = true;" },
        ],
      },
      {
        type: "try",
        title: "Checkpoint",
        items: [
          "Complete this step to unlock toggling and deleting in Preview.",
          "Toggle a todo and watch the optimistic update apply instantly.",
          "Delete one, then verify it is gone in the SQL Playground.",
          "Refresh the page: every change survived because it was written to Postgres.",
        ],
      },
      {
        type: "quiz",
        question: "Why use `useOptimistic` for the checkbox?",
        options: [
          "It writes to the database without a server request",
          "It shows the expected result immediately while the server action runs",
          "It replaces revalidatePath",
          "It prevents duplicate ids",
        ],
        answer: 1,
        explanation:
          "`useOptimistic` is a UI technique. The server action still performs the real update; the optimistic value just keeps the interface responsive until the fresh data arrives.",
      },
    ],
  },
  {
    id: "s8",
    chapter: "Ship it",
    title: "Build a REST API with route handlers",
    minutes: 12,
    summary:
      "Expose GET, POST, and DELETE endpoints and test them with curl.",
    commit: {
      message: "feat: add todos REST API",
      files: ["app/api/todos/route.ts"],
    },
    blocks: [
      {
        type: "p",
        text: "Server Actions are great for your own UI, but mobile apps, webhooks, and scripts need an HTTP interface. In the App Router, a `route.ts` file turns a folder into an endpoint. Export a function named after the HTTP method: `GET`, `POST`, `PATCH`, `DELETE`.",
      },
      {
        type: "h",
        text: "Server Actions vs API routes",
      },
      {
        type: "table",
        columns: ["", "Server Action", "Route handler"],
        rows: [
          ["Called by", "Your own components", "Any HTTP client"],
          ["URL", "None (function call)", "/api/todos"],
          ["Body format", "FormData or arguments", "JSON, form data, or raw"],
          ["Best for", "Forms and UI mutations", "Public APIs, webhooks, mobile"],
          ["Caching", "Revalidation", "Dynamic by default"],
        ],
      },
      {
        type: "code",
        file: "app/api/todos/route.ts",
        lang: "ts",
        code: `import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { todoInput } from "@/lib/validations";

export async function GET() {
  const todos = await prisma.todo.findMany({
    orderBy: { createdAt: "desc" },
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
}`,
      },
      {
        type: "h",
        text: "Status codes are part of the contract",
      },
      {
        type: "table",
        columns: ["Code", "Meaning", "When to use it"],
        rows: [
          ["200 OK", "Success", "GET, or a successful update/delete"],
          ["201 Created", "Success, new resource", "POST that created a row"],
          ["400 Bad Request", "Client sent invalid data", "Validation failed"],
          ["404 Not Found", "No such resource", "Unknown id"],
          ["500 Server Error", "Our bug", "Unexpected failure"],
        ],
      },
      {
        type: "h",
        text: "Test with curl",
      },
      {
        type: "code",
        file: "terminal",
        lang: "bash",
        code: `curl http://localhost:3000/api/todos

curl -X POST http://localhost:3000/api/todos \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Test the API","priority":"HIGH"}'`,
      },
      {
        type: "callout",
        tone: "info",
        title: "Validate JSON bodies too",
        text: "`request.json()` can throw on malformed JSON, which is why the handler catches it and returns 400 instead of crashing. The same zod schema protects both the Server Action and the API route.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Route handlers are dynamic",
        text: "A `GET` route handler that reads the database is dynamic by default in Next.js 16. If you need caching, opt in explicitly with `export const dynamic = \"force-static\"` or use revalidation tags.",
      },
      {
        type: "terminal",
        title: "Call the API",
        commands: [
          { cmd: "curl http://localhost:3000/api/todos" },
          {
            cmd: `curl -X POST http://localhost:3000/api/todos -H "Content-Type: application/json" -d '{"title":"Test the API","priority":"HIGH"}'`,
          },
        ],
        note: "Once this step is complete, use the API tab for real requests against your live endpoints.",
      },
      {
        type: "try",
        title: "Checkpoint",
        items: [
          "Complete this step to unlock the API tab.",
          "Send GET /api/todos and compare the JSON with the Preview list.",
          "POST a todo through the API tab, then watch it appear in Preview.",
          "Send an invalid body and confirm you get a 400 with an error message.",
        ],
      },
      {
        type: "quiz",
        question: "Which status code should a successful POST that creates a todo return?",
        options: ["200 OK", "201 Created", "204 No Content", "404 Not Found"],
        answer: 1,
        explanation:
          "201 Created is the specific success code for a request that created a resource. 200 means success in general, and 204 means success with no response body.",
      },
    ],
  },
  {
    id: "s9",
    chapter: "Ship it",
    title: "Polish, secure, and deploy",
    minutes: 10,
    summary:
      "Finish the production checklist, practice the branch workflow, and ship.",
    commit: {
      message: "chore: production readiness",
      files: ["README.md", ".env.example"],
    },
    blocks: [
      {
        type: "p",
        text: "The app works. Before you share it, walk through the details that separate a demo from a product: error handling, metadata, environment configuration, and a deployment path. Then practice the git workflow you will use on every real team.",
      },
      {
        type: "h",
        text: "Production checklist",
      },
      {
        type: "list",
        items: [
          "**Error boundaries** — add `app/todos/error.tsx` so a failed query shows a useful message instead of a stack trace.",
          "**Loading UI** — keep `loading.tsx` for every route that touches the network.",
          "**Validation** — reuse the same zod schema in actions and API routes.",
          "**Secrets** — `.env` is gitignored; production variables live in your host's dashboard.",
          "**Migrations** — run `prisma migrate deploy` during release, never `migrate dev`.",
          "**Backups** — enable automated backups on your Postgres host before launch.",
          "**Rate limiting** — protect mutations if the API is public.",
        ],
      },
      {
        type: "code",
        file: "app/todos/error.tsx",
        lang: "tsx",
        code: `"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="error-state">
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}`,
      },
      {
        type: "h",
        text: "Metadata and sharing",
      },
      {
        type: "p",
        text: "Next.js builds the `<head>` for you. Export a `metadata` object from a layout or page to set the title and description, and use `metadataBase` so social cards resolve images correctly. Good metadata is a small change that makes the app feel finished.",
      },
      {
        type: "code",
        file: "app/layout.tsx",
        lang: "tsx",
        code: `export const metadata: Metadata = {
  title: {
    default: "Todo Academy",
    template: "%s · Todo Academy",
  },
  description: "A full-stack todo app built with Next.js, Prisma, and PostgreSQL.",
  metadataBase: new URL("https://todo-academy.example.com"),
};`,
      },
      {
        type: "h",
        text: "Git: branches and pull requests",
      },
      {
        type: "p",
        text: "On a team you rarely commit straight to `main`. Create a branch for the feature, commit there, push it, and open a pull request. Review catches mistakes early, and the branch keeps unfinished work out of production.",
      },
      {
        type: "code",
        file: "terminal",
        lang: "bash",
        code: `git checkout -b feature/todo-api
git add .
git commit -m "feat: add todos REST API"
git push -u origin feature/todo-api
# then open a pull request on GitHub`,
      },
      {
        type: "callout",
        tone: "tip",
        title: "Write commits for your future self",
        text: "A good subject line is imperative and under 50 characters: `feat: add todos REST API`, not `stuff`. Prefixes such as feat, fix, chore, and docs make `git log --oneline` scannable.",
      },
      {
        type: "h",
        text: "Deploying",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Create a hosted Postgres database (Neon, Supabase, or RDS) and copy its connection string.",
          "Push the repository to GitHub.",
          "Import the repo in Vercel, set `POSTGRES_URL` in the project settings, and deploy.",
          "Run `prisma migrate deploy` as part of the build so the schema is applied.",
          "Open the production URL and add a todo to confirm the database is live.",
        ],
      },
      {
        type: "h",
        text: "Where to go next",
      },
      {
        type: "list",
        items: [
          "**Authentication** — add users with Auth.js, then scope todos with a `userId` foreign key.",
          "**Relations** — practice `@relation` by adding projects that own todos.",
          "**Pagination and filtering** — use `take`, `skip`, and `where` with search params.",
          "**Testing** — unit-test the zod schemas and integration-test the API with Vitest.",
          "**Real-time** — stream changes with Server Actions plus a polling or SSE layer.",
        ],
      },
      { type: "final" },
    ],
  },
];

export const totalMinutes = steps.reduce((sum, step) => sum + step.minutes, 0);

export function stepIndexById(id: string): number {
  return steps.findIndex((s) => s.id === id);
}
