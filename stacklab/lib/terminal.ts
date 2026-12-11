export type TermLineKind = "cmd" | "out" | "ok" | "err" | "muted" | "sql";

export type TermLine = { kind: TermLineKind; text: string };

export type TermCommit = { hash: string; message: string; stepId?: string; files?: string[] };

export type TermContext = {
  stepId: string;
  stepIndex: number;
  completed: string[];
  commits: TermCommit[];
  staged: string[];
};

export type TermEffect =
  | { type: "stage"; files: string[] }
  | { type: "commit"; message: string; files: string[] }
  | { type: "clear" };

export type TermResult = { lines: TermLine[]; effect?: TermEffect };

const out = (text: string, kind: TermLineKind = "out"): TermLine => ({ kind, text });

function lines(text: string, kind: TermLineKind = "out"): TermLine[] {
  return text.split("\n").map((line) => out(line, kind));
}

function hashFor(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, "0").slice(0, 7);
}

export function hashForMessage(message: string): string {
  return hashFor(message);
}

const HELP = `StackLab shell — a tiny simulation of your terminal.

Common commands
  node -v / npm -v / git --version      check your tools
  npx create-next-app@latest ...       scaffold a Next.js app
  npm run dev                          start the dev server
  npx prisma init                      create prisma/schema.prisma
  npx prisma migrate dev --name init   create + apply a migration
  npx prisma studio                    open a database GUI
  psql                                 connect to Postgres
  git status / git add . / git commit  save a snapshot
  git log --oneline                    read your history
  clear                                wipe the screen
  help                                 show this list

Tip: every lesson also lists the exact commands it wants you to run.`;

const SCaffOLD = `✔ Would you like to use TypeScript? … Yes
✔ Would you like to use ESLint? … Yes
✔ Would you like to use Tailwind CSS? … No
✔ Would you like your code inside a \`src/\` directory? … No
✔ Would you like to use App Router? … Yes
✔ Would you like to use Turbopack? … Yes
✔ Would you like to customize the import alias? … No

Creating a new Next.js app in /Users/dev/todo-academy.

Installing dependencies:
- react
- react-dom
- next

Success! Created todo-academy at /Users/dev/todo-academy
Next steps:
  cd todo-academy
  npm run dev`;

export function projectFiles(stepIndex: number): string[] {
  const base = ["package.json", "package-lock.json", ".gitignore", "next.config.ts", "tsconfig.json", "README.md"];
  if (stepIndex >= 1) base.push("app/layout.tsx", "app/page.tsx", "app/globals.css", "public/");
  if (stepIndex >= 2) base.push("app/todos/page.tsx", "components/TodoList.tsx");
  if (stepIndex >= 3) base.push(".env", ".env.example");
  if (stepIndex >= 4) base.push("prisma/schema.prisma", "prisma.config.ts", "lib/db.ts", "prisma/migrations/");
  if (stepIndex >= 5) base.push("app/todos/loading.tsx");
  if (stepIndex >= 6) base.push("lib/validations.ts", "app/todos/actions.ts", "components/TodoForm.tsx");
  if (stepIndex >= 7) base.push("components/TodoItem.tsx");
  if (stepIndex >= 8) base.push("app/api/todos/route.ts");
  return base;
}

export function executeCommand(raw: string, ctx: TermContext): TermResult {
  const input = raw.trim();
  if (!input) return { lines: [] };
  const [cmd, ...args] = input.split(/\s+/);
  const joined = input.toLowerCase();

  switch (cmd) {
    case "help":
      return { lines: lines(HELP) };

    case "clear":
      return { lines: [], effect: { type: "clear" } };

    case "whoami":
      return { lines: [out("dev")] };

    case "pwd":
      return { lines: [out("/Users/dev/todo-academy")] };

    case "node":
      if (args[0] === "-v" || args[0] === "--version") return { lines: [out("v22.14.0")] };
      break;

    case "npm":
      if (args[0] === "-v" || args[0] === "--version") return { lines: [out("10.9.2")] };
      if (args[0] === "run" && args[1] === "dev") {
        return {
          lines: [
            ...lines(
              `▲ Next.js 16.5.1 (Turbopack)

- Local:  http://localhost:3000
- Network:  http://0.0.0.0:3000

✓ Ready in 412ms`,
            ),
            out("The app is running. Open the Preview tab to see it.", "muted"),
          ],
        };
      }
      if (args[0] === "run" && args[1] === "build") {
        return {
          lines: lines(
            `▲ Next.js 16.5.1 (Turbopack)

Creating an optimized production build ...
✓ Compiled successfully
✓ Collecting page data
✓ Generating static pages
✓ Finalizing page optimization

Route (app)                              Size
┌ ○ /                                    1.2 kB
└ ○ /todos                               2.4 kB
○  (Static)  prerendered as static content`,
          ),
        };
      }
      if (args[0] === "install" || args[0] === "i") {
        return { lines: lines("added 1 package in 2s\n\n2 packages are looking for funding") };
      }
      break;

    case "git":
      return gitCommand(args, ctx, joined);

    case "npx": {
      if (joined.includes("create-next-app")) {
        return { lines: lines(SCaffOLD) };
      }
      if (joined.includes("prisma") && joined.includes("init")) {
        return {
          lines: lines(
            `✔ Prisma has been initialized

Next steps:
1. Set POSTGRES_URL in the .env file
2. Run npx prisma migrate dev --name init to create your first migration
3. Run npx prisma studio to open the database browser`,
          ),
        };
      }
      if (joined.includes("prisma") && joined.includes("migrate")) {
        return {
          lines: lines(
            `Loaded Prisma config from prisma.config.ts.

Prisma schema loaded from prisma/schema.prisma.
Datasource "db": PostgreSQL database "stacklab", schema "public" at "127.0.0.1:5433"

Applying migration \`20261211131618_init\`

The following migration(s) have been created and applied from new schema changes:

prisma/migrations/
  └─ 20261211131618_init/
     └─ migration.sql

Your database is now in sync with your schema.
✔ Generated Prisma Client (7.10.1) to ./generated/prisma`,
          ),
        };
      }
      if (joined.includes("prisma") && joined.includes("studio")) {
        return {
          lines: [
            ...lines(
              `Environment variables loaded from .env

Prisma schema loaded from prisma/schema.prisma.
Datasource "db": PostgreSQL database "stacklab"

Prisma Studio is running at http://localhost:5555`,
            ),
            out("Tip: the SQL Playground in Step 3 is a lighter way to inspect rows.", "muted"),
          ],
        };
      }
      if (joined.includes("prisma") && joined.includes("generate")) {
        return { lines: lines("✔ Generated Prisma Client (7.10.1) to ./generated/prisma") };
      }
      break;
    }

    case "psql": {
      return {
        lines: [
          ...lines(
            `psql (17.4)
Type "help" for help.

stacklab=#`,
          ),
          out("This shell is a simulation — use the SQL Playground in Step 3 to run real queries.", "muted"),
        ],
      };
    }

    case "cd":
      return { lines: [] };

    case "ls":
      return { lines: projectFiles(ctx.stepIndex).map((f) => out(f)) };

    case "curl": {
      if (ctx.stepIndex < 8) {
        return {
          lines: [
            out("curl: (7) Failed to connect to localhost port 3000", "err"),
            out("The API routes are built in Step 8. Come back then.", "muted"),
          ],
        };
      }
      if (joined.includes("-x post") || joined.includes("--request post")) {
        return {
          lines: lines(
            `HTTP/1.1 201 Created
content-type: application/json

{"todo":{"id":"cj9k2m3n8x7vq1w4e5r6t7y8u9","title":"Test the API","completed":false,"priority":"MEDIUM"}}`,
          ),
        };
      }
      return {
        lines: lines(
          `HTTP/1.1 200 OK
content-type: application/json

{"todos":[{"id":"cj9k2m3n8x7vq1w4e5r6t7y8u9","title":"Test the API","completed":false,"priority":"MEDIUM"}]}`,
        ),
      };
    }

    default:
      break;
  }

  if (/^(select|insert|update|delete|create|drop)\b/i.test(input)) {
    return {
      lines: [
        out("This shell does not run SQL. Use the SQL Playground in Step 3 instead.", "err"),
        out(`You tried: ${input}`, "muted"),
      ],
    };
  }

  return {
    lines: [
      out(`zsh: command not found: ${cmd}`, "err"),
      out("Type help to see the commands this shell understands.", "muted"),
    ],
  };
}

function gitCommand(args: string[], ctx: TermContext, joined: string): TermResult {
  const sub = args[0];

  if (!sub || sub === "--version" || sub === "-v") {
    return { lines: [out("git version 2.49.0")] };
  }

  if (sub === "init") {
    if (ctx.commits.length > 0) {
      return { lines: [out("Reinitialized existing Git repository in /Users/dev/todo-academy/.git/")] };
    }
    return {
      lines: [
        out("Initialized empty Git repository in /Users/dev/todo-academy/.git/"),
        out("Hint: use \"git add .\" to stage files, then \"git commit\" to save a snapshot.", "muted"),
      ],
    };
  }

  if (sub === "status") {
    const stepFiles = filesForStep(ctx);
    const uncommitted = stepFiles.filter((f) => !ctx.staged.includes(f));
    if (ctx.commits.length === 0) {
      return {
        lines: [
          out("On branch main", "ok"),
          out(""),
          out("No commits yet", "muted"),
          out(""),
          out("Untracked files:"),
          ...projectFiles(ctx.stepIndex).map((f) => out(`  ${f}`, "muted")),
          out(""),
          out('nothing added to commit but untracked files present (use "git add" to track)'),
        ],
      };
    }
    if (ctx.staged.length > 0) {
      return {
        lines: [
          out("On branch main", "ok"),
          out("Changes to be committed:"),
          ...ctx.staged.map((f) => out(`  new file:   ${f}`, "ok")),
          out(""),
          out('use "git commit -m \\"message\\"" to save these changes'),
        ],
      };
    }
    if (uncommitted.length > 0) {
      return {
        lines: [
          out("On branch main", "ok"),
          out("Untracked files:"),
          ...uncommitted.map((f) => out(`  ${f}`, "muted")),
          out(""),
          out('nothing added to commit but untracked files present (use "git add" to track)'),
        ],
      };
    }
    return {
      lines: [
        out("On branch main", "ok"),
        out("nothing to commit, working tree clean", "ok"),
      ],
    };
  }

  if (sub === "add") {
    const stepFiles = filesForStep(ctx);
    if (stepFiles.length === 0) {
      return { lines: [out("nothing to add — this step has no new files", "muted")] };
    }
    const already = stepFiles.every((f) => ctx.staged.includes(f));
    if (already) return { lines: [out("nothing to add — files are already staged", "muted")] };
    return {
      lines: stepFiles.map((f) => out(`staged: ${f}`, "ok")),
      effect: { type: "stage", files: stepFiles },
    };
  }

  if (sub === "commit") {
    const msgFlag = args.indexOf("-m");
    const message = msgFlag >= 0 ? args.slice(msgFlag + 1).join(" ").replace(/^"|"$/g, "") : "";
    if (!message) {
      return {
        lines: [
          out('error: no commit message given. Use: git commit -m "your message"', "err"),
          out("A good message describes one step: feat: add todos page", "muted"),
        ],
      };
    }
    if (ctx.staged.length === 0) {
      return {
        lines: [
          out("nothing to commit, working tree clean (use \"git add\" to stage files)", "err"),
        ],
      };
    }
    const hash = hashFor(message);
    const files = [...ctx.staged];
    return {
      lines: [
        out(`[${ctx.commits.length === 0 ? "main (root-commit)" : "main"} ${hash}] ${message}`, "ok"),
        ...files.map((f) => out(` ${f}`, "muted")),
        out(` ${files.length} file${files.length === 1 ? "" : "s"} changed`, "muted"),
      ],
      effect: { type: "commit", message, files },
    };
  }

  if (sub === "log") {
    if (ctx.commits.length === 0) {
      return {
        lines: [
          out("fatal: your current branch 'main' does not have any commits yet", "err"),
          out("Complete Step 1 or run git commit to create the first one.", "muted"),
        ],
      };
    }
    const oneline = args.includes("--oneline");
    return {
      lines: ctx.commits
        .slice()
        .reverse()
        .map((c, i) =>
          out(
            oneline
              ? `${c.hash} ${i === 0 ? "(HEAD -> main) " : ""}${c.message}`
              : `commit ${c.hash}${i === 0 ? " (HEAD -> main)" : ""}\nAuthor: dev <dev@example.com>\nDate:   just now\n\n    ${c.message}`,
            "ok",
          ),
        ),
    };
  }

  if (sub === "branch") {
    if (ctx.commits.length === 0) {
      return { lines: [out("fatal: not a git repository (or any of the parent directories): .git", "err")] };
    }
    return { lines: [out("* main", "ok")] };
  }

  if (sub === "checkout" || sub === "switch") {
    const flag = args[1];
    const name = args[2];
    if ((flag === "-b" || flag === "-c") && name) {
      return { lines: [out(`Switched to a new branch '${name}'`, "ok")] };
    }
    return { lines: [out(`Already on 'main'`, "muted")] };
  }

  if (sub === "push") {
    return {
      lines: [
        out(`Enumerating objects: ${ctx.commits.length + 3}, done.`),
        out("Writing objects: 100% (12/12), 1.24 KiB | 1.24 MiB/s, done."),
        out("To github.com:dev/todo-academy.git", "ok"),
        out(" * [new branch]      main -> main", "ok"),
      ],
    };
  }

  if (sub === "diff") {
    return { lines: [out(ctx.staged.length ? "diff --cached: see staged files above" : "No changes yet", "muted")] };
  }

  return {
    lines: [
      out(`git: '${sub}' is not a git command this shell knows.`, "err"),
      out("Try: status, add, commit, log, branch, checkout, push", "muted"),
    ],
  };
}

function filesForStep(ctx: TermContext): string[] {
  const step = STEP_FILES[ctx.stepId] ?? [];
  const committed = ctx.commits.some((c) => c.stepId === ctx.stepId);
  return committed ? [] : step;
}

// Files that each lesson adds to the project. Kept in sync with lib/curriculum.ts.
export const STEP_FILES: Record<string, string[]> = {
  s1: ["package.json", "app/layout.tsx", "app/page.tsx", "app/globals.css", ".gitignore"],
  s2: ["app/todos/page.tsx", "components/TodoList.tsx"],
  s3: [".env", ".env.example"],
  s4: ["prisma/schema.prisma", "prisma.config.ts", "lib/db.ts", "prisma/migrations/20261211131618_init/migration.sql"],
  s5: ["app/todos/page.tsx", "app/todos/loading.tsx"],
  s6: ["lib/validations.ts", "app/todos/actions.ts", "components/TodoForm.tsx"],
  s7: ["app/todos/actions.ts", "components/TodoItem.tsx"],
  s8: ["app/api/todos/route.ts"],
  s9: ["README.md", ".env.example"],
};

export const STEP_COMMITS: Record<string, { message: string; files: string[] }> = {
  s1: { message: "chore: scaffold Next.js todo app", files: STEP_FILES.s1 },
  s2: { message: "feat: add todos page with static list", files: STEP_FILES.s2 },
  s3: { message: "chore: configure postgres connection", files: STEP_FILES.s3 },
  s4: { message: "feat: add prisma schema and initial migration", files: STEP_FILES.s4 },
  s5: { message: "feat: render todos from postgres", files: STEP_FILES.s5 },
  s6: { message: "feat: create todos with server actions", files: STEP_FILES.s6 },
  s7: { message: "feat: toggle and delete todos", files: STEP_FILES.s7 },
  s8: { message: "feat: add todos REST API", files: STEP_FILES.s8 },
  s9: { message: "chore: production readiness", files: STEP_FILES.s9 },
};
