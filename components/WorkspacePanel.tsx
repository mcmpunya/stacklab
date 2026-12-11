"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useWorkspace, type Tab } from "@/components/workspace";
import { executeCommand, hashForMessage, type TermContext, type TermLine } from "@/lib/terminal";
import { addTodo, deleteTodo, toggleTodo } from "@/app/todos/actions";
import { Icons, LogoMark } from "@/components/Icons";
import type { TodoDTO } from "@/app/page";

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function LockedScreen({ title, text, hint }: { title: string; text: string; hint?: string }) {
  return (
    <div className="locked-screen">
      <span className="lock-icon">
        <Icons.lock size={20} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {hint && <code className="locked-hint">{hint}</code>}
    </div>
  );
}

const SAMPLE_TODOS: TodoDTO[] = [
  { id: "s1", title: "Finish the tutorial", completed: false, priority: "HIGH", createdAt: "" },
  { id: "s2", title: "Push my first commit", completed: true, priority: "MEDIUM", createdAt: "" },
  { id: "s3", title: "Read the Prisma docs", completed: false, priority: "LOW", createdAt: "" },
];

/* ------------------------------------------------------------------ */
/* Preview tab: the live todo app                                      */
/* ------------------------------------------------------------------ */

function StageHome() {
  return (
    <div className="preview-app">
      <div className="preview-chrome">
        <span className="chrome-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="chrome-url">localhost:3000</span>
      </div>
      <div className="ta-header">
        <span className="ta-brand">
          <LogoMark size={15} />
          Todo Academy
        </span>
        <span className="ta-nav-link">Todos</span>
      </div>
      <div className="ta-hero">
        <h1>Your todos, without the noise</h1>
        <p>A tiny full-stack app built one commit at a time.</p>
        <span className="ta-hero-note">This is the home route (/) from Step 1. The todos page arrives in Step 2.</span>
      </div>
    </div>
  );
}

function StageStatic() {
  return (
    <div className="preview-app">
      <div className="preview-chrome">
        <span className="chrome-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="chrome-url">localhost:3000/todos</span>
      </div>
      <div className="ta-header">
        <span className="ta-brand">
          <LogoMark size={15} />
          Todo Academy
        </span>
        <span className="ta-nav-link">Todos</span>
      </div>
      <div className="ta-main">
        <div className="ta-title-row">
          <h1>Todos</h1>
          <span className="ta-count">{SAMPLE_TODOS.filter((t) => !t.completed).length} open</span>
        </div>
        <div className="ta-hint">
          Sample data — hardcoded in the component. Step 5 swaps this array for live Postgres rows.
        </div>
        <ul className="ta-list">
          {SAMPLE_TODOS.map((todo) => (
            <li key={todo.id} className={`ta-item ${todo.completed ? "done" : ""}`}>
              <span className="ta-check static">{todo.completed ? <Icons.check size={11} /> : null}</span>
              <span className="ta-title">{todo.title}</span>
              <span className={`ta-priority ${todo.priority.toLowerCase()}`}>{todo.priority}</span>
              <span className="ta-del-hint">Step 7</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function StageDbOffline({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="locked-screen">
      <span className="lock-icon offline">
        <Icons.database size={20} />
      </span>
      <h3>Database offline</h3>
      <p>The page could not reach PostgreSQL, so there is nothing to render. Start the database, then retry.</p>
      <button className="locked-btn" onClick={onRetry}>
        <Icons.refresh size={13} />
        Retry
      </button>
    </div>
  );
}

function PreviewApp({ initialTodos, dbOk }: { initialTodos: TodoDTO[]; dbOk: boolean }) {
  const { progress, maxCompleted } = useWorkspace();
  const router = useRouter();
  const [todos, setTodos] = useState<TodoDTO[]>(initialTodos);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setTodos(initialTodos);
  }, [initialTodos]);

  const s5 = progress.completed.includes("s5");
  const s6 = progress.completed.includes("s6");
  const s7 = progress.completed.includes("s7");

  if (maxCompleted < 1) {
    return (
      <LockedScreen
        title="The preview unlocks in Step 1"
        text="Preview runs the real todo app — the one you are building in this course. Scaffold the project in Step 1 to unlock it."
        hint="npx create-next-app@latest todo-academy"
      />
    );
  }
  if (!progress.completed.includes("s2")) {
    return <StageHome />;
  }
  if (!s5) {
    return <StageStatic />;
  }
  if (!dbOk) {
    return <StageDbOffline onRetry={() => router.refresh()} />;
  }

  const open = todos.filter((t) => !t.completed).length;

  function add() {
    setError(null);
    const payload = { title: title.trim(), priority };
    startTransition(async () => {
      const result = await addTodo(payload);
      if (result.error) {
        setError(result.error);
      } else {
        setTitle("");
        setPriority("MEDIUM");
      }
      router.refresh();
    });
  }

  function toggle(todo: TodoDTO) {
    if (!s7) return;
    setTodos((prevTodos) =>
      prevTodos.map((t) => (t.id === todo.id ? { ...t, completed: !t.completed } : t)),
    );
    startTransition(async () => {
      const result = await toggleTodo(todo.id, !todo.completed);
      if (result.error) setError(result.error);
      router.refresh();
    });
  }

  function remove(todo: TodoDTO) {
    if (!s7) return;
    setTodos((prevTodos) => prevTodos.filter((t) => t.id !== todo.id));
    startTransition(async () => {
      const result = await deleteTodo(todo.id);
      if (result.error) setError(result.error);
      router.refresh();
    });
  }

  return (
    <div className="preview-app">
      <div className="preview-chrome">
        <span className="chrome-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="chrome-url">localhost:3000/todos</span>
        <button className="chrome-refresh" onClick={() => router.refresh()} aria-label="Refresh preview">
          <Icons.refresh size={12} />
        </button>
      </div>
      <div className="ta-header">
        <span className="ta-brand">
          <LogoMark size={15} />
          Todo Academy
        </span>
        <span className="ta-nav-link">Todos</span>
      </div>
      <div className="ta-main">
        <div className="ta-title-row">
          <h1>Todos</h1>
          <span className="ta-count">{open} open</span>
        </div>

        {s6 ? (
          <form
            className="ta-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim().length > 0) add();
            }}
          >
            <input
              className="ta-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs doing?"
              maxLength={80}
              aria-label="Todo title"
            />
            <select
              className="ta-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as "LOW" | "MEDIUM" | "HIGH")}
              aria-label="Priority"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
            <button className="ta-add-btn" disabled={pending || title.trim().length === 0}>
              {pending ? "Adding…" : (
                <>
                  <Icons.plus size={13} /> Add
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="ta-hint">Live data from Postgres. The add form unlocks in Step 6 — Server Actions.</div>
        )}

        {error && (
          <p className="ta-error" role="alert">
            <Icons.alert size={12} /> {error}
          </p>
        )}

        {todos.length === 0 ? (
          <div className="ta-empty">
            <Icons.sparkles size={18} />
            <h3>Nothing here yet</h3>
            <p>Add your first todo above to see it stored in Postgres.</p>
          </div>
        ) : (
          <ul className="ta-list">
            {todos.map((todo) => (
              <li key={todo.id} className={`ta-item ${todo.completed ? "done" : ""}`}>
                {s7 ? (
                  <button
                    className="ta-check"
                    disabled={pending}
                    onClick={() => toggle(todo)}
                    aria-label={todo.completed ? "Mark as open" : "Mark as done"}
                  >
                    {todo.completed && <Icons.check size={11} />}
                  </button>
                ) : (
                  <span className="ta-check static">{todo.completed && <Icons.check size={11} />}</span>
                )}
                <span className="ta-title">{todo.title}</span>
                <span className={`ta-priority ${todo.priority.toLowerCase()}`}>{todo.priority}</span>
                {s7 ? (
                  <button className="ta-del" disabled={pending} onClick={() => remove(todo)} aria-label="Delete todo">
                    <Icons.trash size={12} />
                  </button>
                ) : (
                  <span className="ta-del-hint">Step 7</span>
                )}
              </li>
            ))}
          </ul>
        )}

        {!s7 && todos.length > 0 && <div className="ta-hint">Toggling and deleting unlock in Step 7.</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Terminal tab                                                        */
/* ------------------------------------------------------------------ */

const WELCOME: TermLine[] = [
  { kind: "ok", text: "▲ StackLab shell — todo-academy" },
  { kind: "muted", text: "A safe simulation of your terminal. Type help, or click any command chip in a lesson." },
];

function TerminalTab() {
  const ws = useWorkspace();
  const { registerTerminal, step, stepIndex, progress, commits, staged } = ws;
  const [lines, setLines] = useState<TermLine[]>(WELCOME);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ctxRef = useRef<TermContext>({
    stepId: step.id,
    stepIndex,
    completed: progress.completed,
    commits,
    staged,
  });
  ctxRef.current = { stepId: step.id, stepIndex, completed: progress.completed, commits, staged };

  function run(raw: string) {
    const trimmed = raw.trim();
    const ctx = ctxRef.current;
    if (!trimmed) {
      setLines((prev) => [...prev, { kind: "cmd", text: "" }]);
      return;
    }
    const result = executeCommand(trimmed, ctx);
    if (result.effect?.type === "clear") {
      setLines([]);
    } else {
      setLines((prev) => [...prev, { kind: "cmd", text: trimmed }, ...result.lines]);
      if (result.effect?.type === "stage") {
        ws.stage(result.effect.files);
      }
      if (result.effect?.type === "commit") {
        ws.addCommit({
          hash: hashForMessage(result.effect.message),
          message: result.effect.message,
          files: result.effect.files,
        });
        ws.clearStaged();
      }
    }
    setHistory((prev) => [...prev, trimmed]);
    setHistIdx(null);
  }

  const runRef = useRef(run);
  runRef.current = run;

  useEffect(() => {
    registerTerminal((cmd: string) => runRef.current(cmd));
  }, [registerTerminal]);

  useEffect(() => {
    screenRef.current?.scrollTo({ top: screenRef.current.scrollHeight });
  }, [lines]);

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      run(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const idx = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === null) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(null);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    }
  }

  return (
    <div className="term" onClick={() => inputRef.current?.focus()}>
      <div className="term-bar">
        <span className="chrome-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="term-title">zsh — todo-academy</span>
      </div>
      <div className="term-screen" ref={screenRef}>
        {lines.map((line, i) => (
          <div key={i} className={`term-line ${line.kind}`}>
            {line.kind === "cmd" && <span className="term-prompt">➜</span>}
            <span className="term-text">{line.text || "\u00A0"}</span>
          </div>
        ))}
        <div className="term-input-row">
          <span className="term-prompt">➜</span>
          <input
            ref={inputRef}
            className="term-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="Terminal input"
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Git tab                                                             */
/* ------------------------------------------------------------------ */

function GitTab() {
  const { commits, goToStep } = useWorkspace();

  if (commits.length === 0) {
    return (
      <div className="locked-screen">
        <span className="lock-icon">
          <Icons.branch size={20} />
        </span>
        <h3>No commits yet</h3>
        <p>
          Every step ends with <code className="inline-code">git commit</code>. Complete Step 1 — or run the commands in
          the Terminal tab — and your history will be drawn here.
        </p>
        <button className="locked-btn" onClick={() => goToStep("s1")}>
          Open Step 1
          <Icons.arrowRight size={13} />
        </button>
      </div>
    );
  }

  const ordered = [...commits].reverse();

  return (
    <div className="git-panel">
      <div className="git-head">
        <span className="branch-pill">
          <Icons.branch size={12} />
          main
        </span>
        <span className="git-count">
          {commits.length} commit{commits.length === 1 ? "" : "s"}
        </span>
      </div>
      <ol className="commit-graph">
        {ordered.map((commit, i) => (
          <li key={`${commit.hash}-${commit.message}`} className="commit-node">
            <span className="commit-rail">
              <span className="commit-dot" />
              {i < ordered.length - 1 && <span className="commit-line" />}
            </span>
            <div className="commit-body">
              <div className="commit-row">
                <code className="commit-hash">{commit.hash}</code>
                {i === 0 && <span className="head-badge">HEAD → main</span>}
              </div>
              <span className="commit-msg">{commit.message}</span>
              {commit.files && commit.files.length > 0 && (
                <div className="commit-files">
                  {commit.files.map((file) => (
                    <span key={file} className="commit-file">
                      {file}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* API tab                                                             */
/* ------------------------------------------------------------------ */

const STATUS_TEXT: Record<number, string> = {
  200: "OK",
  201: "Created",
  400: "Bad Request",
  404: "Not Found",
  405: "Method Not Allowed",
  500: "Server Error",
};

const API_PRESETS: { label: string; method: "GET" | "POST" | "DELETE"; path: string; body: string }[] = [
  { label: "GET list", method: "GET", path: "/api/todos", body: "" },
  {
    label: "POST create",
    method: "POST",
    path: "/api/todos",
    body: '{\n  "title": "Test the API",\n  "priority": "HIGH"\n}',
  },
  { label: "DELETE by id", method: "DELETE", path: "/api/todos?id=paste-an-id-here", body: "" },
];

function ApiTab() {
  const { progress } = useWorkspace();
  const unlocked = progress.completed.includes("s8");
  const [method, setMethod] = useState<"GET" | "POST" | "DELETE">("GET");
  const [path, setPath] = useState("/api/todos");
  const [body, setBody] = useState('{\n  "title": "Test the API",\n  "priority": "HIGH"\n}');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<number | null>(null);
  const [resp, setResp] = useState("");

  if (!unlocked) {
    return (
      <LockedScreen
        title="The API tab unlocks in Step 8"
        text="Route handlers turn app/api/todos into a REST endpoint. Build it in Step 8, then come back here to send real requests against it."
        hint="curl http://localhost:3000/api/todos"
      />
    );
  }

  async function send() {
    setBusy(true);
    setStatus(null);
    setResp("");
    try {
      const hasBody = method === "POST" && body.trim().length > 0;
      const res = await fetch(path, {
        method,
        headers: hasBody ? { "Content-Type": "application/json" } : undefined,
        body: hasBody ? body : undefined,
      });
      setStatus(res.status);
      const text = await res.text();
      try {
        setResp(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setResp(text);
      }
    } catch (err) {
      setStatus(0);
      setResp(String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="api-panel">
      <div className="api-presets">
        {API_PRESETS.map((preset) => (
          <button
            key={preset.label}
            onClick={() => {
              setMethod(preset.method);
              setPath(preset.path);
              setBody(preset.body);
              setStatus(null);
              setResp("");
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="api-bar">
        <span className={`api-method ${method.toLowerCase()}`}>{method}</span>
        <input
          className="api-path"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          spellCheck={false}
          aria-label="Request URL"
        />
        <button className="api-send" onClick={send} disabled={busy || !path.startsWith("/")}>
          {busy ? "…" : "Send"}
        </button>
      </div>
      {method === "POST" && (
        <div className="api-body-wrap">
          <span className="api-body-label">Request body (JSON)</span>
          <textarea
            className="api-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={5}
            spellCheck={false}
            aria-label="Request body"
          />
        </div>
      )}
      {status !== null && (
        <div className="api-response">
          <div className="api-status-row">
            <span className={`api-status ${status >= 200 && status < 300 ? "ok" : "err"}`}>
              {status === 0 ? "Network error" : `${status} ${STATUS_TEXT[status] ?? ""}`}
            </span>
            <span className="api-url">{path}</span>
          </div>
          {resp && <pre className="api-json">{resp}</pre>}
        </div>
      )}
      <p className="api-note">
        Requests hit the real route handler running in this app — the same pattern you wrote in Step 8. Grab a live id
        from the GET response to try DELETE.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* WorkspacePanel                                                      */
/* ------------------------------------------------------------------ */

const TABS: { id: Tab; label: string; icon: (p: { size?: number }) => React.ReactNode }[] = [
  { id: "preview", label: "Preview", icon: Icons.play },
  { id: "terminal", label: "Terminal", icon: Icons.terminal },
  { id: "git", label: "Git", icon: Icons.branch },
  { id: "api", label: "API", icon: Icons.zap },
];

type Props = {
  initialTodos: TodoDTO[];
  dbOk: boolean;
};

export function WorkspacePanel({ initialTodos, dbOk }: Props) {
  const { activeTab, setActiveTab, progress } = useWorkspace();
  const apiLocked = !progress.completed.includes("s8");

  return (
    <section className="workspace" aria-label="Lab workspace">
      <div className="ws-tabs" role="tablist">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`ws-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={14} />
              {tab.label}
              {tab.id === "api" && apiLocked && <Icons.lock size={10} className="ws-tab-lock" />}
            </button>
          );
        })}
      </div>
      <div className="ws-body">
        <div className="ws-tab-body" hidden={activeTab !== "preview"}>
          <PreviewApp initialTodos={initialTodos} dbOk={dbOk} />
        </div>
        <div className="ws-tab-body" hidden={activeTab !== "terminal"}>
          <TerminalTab />
        </div>
        <div className="ws-tab-body" hidden={activeTab !== "git"}>
          <GitTab />
        </div>
        <div className="ws-tab-body" hidden={activeTab !== "api"}>
          <ApiTab />
        </div>
      </div>
    </section>
  );
}
