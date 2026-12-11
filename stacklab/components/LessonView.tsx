"use client";

import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import { useWorkspace } from "@/components/workspace";
import { steps, type Block, type CodeLang } from "@/lib/curriculum";
import { highlight } from "@/lib/highlight";
import { Icons } from "@/components/Icons";

/* ------------------------------------------------------------------ */
/* Inline markdown: **bold** and `code`                                */
/* ------------------------------------------------------------------ */

function renderInline(text: string, keyBase: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts
    .filter((part) => part.length > 0)
    .map((part, i) => {
      const key = `${keyBase}-${i}`;
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={key}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={key} className="inline-code">
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={key}>{part}</span>;
    });
}

/* ------------------------------------------------------------------ */
/* Blocks                                                              */
/* ------------------------------------------------------------------ */

function CodeBlock({ file, lang, code, note }: { file?: string; lang: CodeLang; code: string; note?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable (permissions): the user can still select the text.
    }
  }

  return (
    <figure className="codeblock">
      <div className="codeblock-head">
        <span className="codeblock-file">{file ?? lang}</span>
        <span className="codeblock-lang">{lang}</span>
        <button className="copy-button" onClick={copy} aria-label="Copy code">
          {copied ? "Copied" : "Copy"}
          {copied ? <Icons.check size={13} /> : <Icons.copy size={13} />}
        </button>
      </div>
      <pre className="codeblock-pre">
        <code>{highlight(code, lang)}</code>
      </pre>
      {note && <figcaption className="codeblock-note">{renderInline(note, "note")}</figcaption>}
    </figure>
  );
}

const CALLOUT_STYLE: Record<string, { icon: (p: { size?: number }) => ReactNode; label: string }> = {
  tip: { icon: Icons.bulb, label: "Tip" },
  warn: { icon: Icons.alert, label: "Watch out" },
  info: { icon: Icons.info, label: "Good to know" },
  deep: { icon: Icons.sparkles, label: "Under the hood" },
};

function Callout({ tone, title, text }: { tone: "tip" | "warn" | "info" | "deep"; title?: string; text: string }) {
  const style = CALLOUT_STYLE[tone] ?? CALLOUT_STYLE.info;
  const Icon = style.icon;
  return (
    <aside className={`callout tone-${tone}`}>
      <span className="callout-icon">
        <Icon size={15} />
      </span>
      <div className="callout-copy">
        <span className="callout-title">{title ?? style.label}</span>
        <p className="callout-text">{renderInline(text, "callout")}</p>
      </div>
    </aside>
  );
}

function TerminalDemo({ title, commands, note }: { title?: string; commands: { cmd: string; label?: string }[]; note?: string }) {
  const { openTerminal } = useWorkspace();
  return (
    <div className="terminal-demo">
      <div className="terminal-demo-head">
        <Icons.terminal size={14} />
        <span>{title ?? "Run it in the Terminal tab"}</span>
      </div>
      <div className="terminal-demo-cmds">
        {commands.map((c, i) => (
          <button key={i} className="cmd-chip" onClick={() => openTerminal(c.cmd)} title="Run in the Terminal tab">
            <span className="cmd-play">
              <Icons.play size={10} />
            </span>
            <code className="cmd-text">{c.cmd}</code>
            {c.label && <span className="cmd-label">{c.label}</span>}
          </button>
        ))}
      </div>
      {note && <p className="terminal-demo-note">{renderInline(note, "tdemo")}</p>}
    </div>
  );
}

function FileTree({ tree, caption }: { tree: string; caption?: string }) {
  return (
    <figure className="filetree">
      <pre>{tree}</pre>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function BlockList({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className={`block-list ${ordered ? "ordered" : ""}`}>
      {items.map((item, i) => (
        <li key={i}>{renderInline(item, `li-${i}`)}</li>
      ))}
    </Tag>
  );
}

function BlockTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <div className="table-scroll">
      <table className="block-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c}>{renderInline(cell, `cell-${r}-${c}`)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QuizBlock({ block }: { block: Extract<Block, { type: "quiz" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const correct = picked === block.answer;

  return (
    <div className="quiz-card">
      <div className="quiz-tag">
        <Icons.bulb size={13} />
        Knowledge check
      </div>
      <p className="quiz-question">{block.question}</p>
      <div className="quiz-options">
        {block.options.map((opt, i) => {
          const isAnswer = i === block.answer;
          const isPicked = i === picked;
          return (
            <button
              key={i}
              disabled={answered}
              className={`quiz-option ${answered && isAnswer ? "correct" : ""} ${isPicked && !isAnswer ? "wrong" : ""}`}
              onClick={() => setPicked(i)}
            >
              <span className="quiz-letter">{String.fromCharCode(65 + i)}</span>
              <span className="quiz-option-text">{opt}</span>
              {answered && isAnswer && <Icons.check size={14} className="quiz-mark" />}
              {isPicked && !isAnswer && <Icons.x size={14} className="quiz-mark" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`quiz-explain ${correct ? "good" : "bad"}`}>
          <strong>{correct ? "Correct." : "Not quite."}</strong> {block.explanation}
        </div>
      )}
    </div>
  );
}

function TryBlock({ title, items }: { title?: string; items: string[] }) {
  return (
    <div className="try-card">
      <div className="try-head">
        <Icons.zap size={14} />
        <span>{title ?? "Checkpoint"}</span>
      </div>
      <ul>
        {items.map((item, i) => (
          <li key={i}>
            <span className="try-bullet">
              <Icons.circleDot size={12} />
            </span>
            <span>{renderInline(item, `try-${i}`)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SAMPLE_QUERIES = [
  'SELECT * FROM "Todo" ORDER BY "createdAt" DESC;',
  'SELECT count(*) FROM "Todo";',
  'SELECT title, priority FROM "Todo" WHERE completed = false;',
];

function SqlPlayground() {
  const [sql, setSql] = useState('SELECT * FROM "Todo" ORDER BY "createdAt" DESC;');
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/sql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql }),
      });
      const data = (await res.json()) as { rows?: Record<string, unknown>[]; error?: string };
      if (data.error) {
        setError(data.error);
        setRows(null);
      } else {
        setRows(data.rows ?? []);
      }
    } catch {
      setError("Request failed — is the dev server running?");
    } finally {
      setBusy(false);
    }
  }

  const columns = rows && rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="sql-card">
      <div className="sql-head">
        <span className="sql-icon">
          <Icons.database size={14} />
        </span>
        <div className="sql-head-copy">
          <strong>SQL Playground</strong>
          <span>Live, read-only queries against the real Postgres database</span>
        </div>
      </div>
      <div className="sql-samples">
        {SAMPLE_QUERIES.map((q, i) => (
          <button key={i} className="sql-sample" onClick={() => setSql(q)}>
            {q}
          </button>
        ))}
      </div>
      <textarea
        className="sql-editor"
        value={sql}
        onChange={(e) => setSql(e.target.value)}
        rows={4}
        spellCheck={false}
        aria-label="SQL query"
      />
      <div className="sql-actions">
        <button className="sql-run" onClick={run} disabled={busy || sql.trim().length === 0}>
          <Icons.play size={11} />
          {busy ? "Running…" : "Run query"}
        </button>
        <span className="sql-meta">POST /api/sql · SELECT only</span>
      </div>
      {error && <div className="sql-error">{error}</div>}
      {rows && (
        <div className="sql-result">
          {rows.length === 0 ? (
            <p className="sql-empty">0 rows — the query ran fine but matched nothing.</p>
          ) : (
            <div className="table-scroll">
              <table className="block-table">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, r) => (
                    <tr key={r}>
                      {columns.map((col) => {
                        const value = row[col];
                        const text =
                          value === null || value === undefined
                            ? "NULL"
                            : typeof value === "object"
                              ? JSON.stringify(value)
                              : String(value);
                        return (
                          <td key={col} className={text === "NULL" ? "null-cell" : ""}>
                            {text}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <span className="sql-count">
            {rows.length} row{rows.length === 1 ? "" : "s"}
          </span>
        </div>
      )}
    </div>
  );
}

function Architecture() {
  const nodes: { icon: (p: { size?: number }) => ReactNode; title: string; sub: string; tint: string }[] = [
    { icon: Icons.code, title: "Browser", sub: "React UI · Client Components", tint: "a" },
    { icon: Icons.layers, title: "Next.js server", sub: "Server Components · Actions · route.ts", tint: "b" },
    { icon: Icons.zap, title: "Prisma Client", sub: "Typed queries · migrations", tint: "c" },
    { icon: Icons.database, title: "PostgreSQL", sub: "Tables · SQL · transactions", tint: "d" },
  ];
  return (
    <div className="arch-card">
      <div className="arch-nodes">
        {nodes.map((node, i) => {
          const Icon = node.icon;
          return (
            <Fragment key={node.title}>
              {i > 0 && (
                <span className="arch-arrow">
                  <Icons.arrowRight size={15} />
                </span>
              )}
              <div className={`arch-node tint-${node.tint}`}>
                <span className="arch-icon">
                  <Icon size={17} />
                </span>
                <span className="arch-copy">
                  <strong>{node.title}</strong>
                  <small>{node.sub}</small>
                </span>
              </div>
            </Fragment>
          );
        })}
      </div>
      <p className="arch-note">
        Requests flow left to right; data flows back as plain JSON. Only the Next.js server ever holds the database
        credentials — the browser just receives rendered UI.
      </p>
    </div>
  );
}

function FinalCard() {
  const { commits, progress, resetProgress, setActiveTab } = useWorkspace();
  return (
    <div className="final-card">
      <div className="final-glow" aria-hidden="true" />
      <span className="final-badge">
        <Icons.rocket size={15} />
        Course complete
      </span>
      <h3>You shipped a full-stack app</h3>
      <p>
        From an empty folder to a Postgres-backed todo app with Server Actions, a REST API, and a clean git history.
        Every commit below is real work you can point to — now go extend it.
      </p>
      <div className="final-stats">
        <div>
          <strong>{progress.completed.length}</strong>
          <span>steps done</span>
        </div>
        <div>
          <strong>{commits.length}</strong>
          <span>commits</span>
        </div>
        <div>
          <strong>4</strong>
          <span>technologies</span>
        </div>
      </div>
      <div className="final-actions">
        <button className="final-btn" onClick={() => setActiveTab("git")}>
          <Icons.branch size={14} />
          Review the git history
        </button>
        <button className="final-btn ghost" onClick={resetProgress}>
          <Icons.refresh size={14} />
          Restart the course
        </button>
      </div>
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h":
      return <h2 className="block-h">{block.text}</h2>;
    case "p":
      return <p className="block-p">{renderInline(block.text, "p")}</p>;
    case "code":
      return <CodeBlock file={block.file} lang={block.lang} code={block.code} note={block.note} />;
    case "callout":
      return <Callout tone={block.tone} title={block.title} text={block.text} />;
    case "terminal":
      return <TerminalDemo title={block.title} commands={block.commands} note={block.note} />;
    case "files":
      return <FileTree tree={block.tree} caption={block.caption} />;
    case "list":
      return <BlockList items={block.items} ordered={block.ordered} />;
    case "table":
      return <BlockTable columns={block.columns} rows={block.rows} />;
    case "quiz":
      return <QuizBlock block={block} />;
    case "try":
      return <TryBlock title={block.title} items={block.items} />;
    case "sqlplayground":
      return <SqlPlayground />;
    case "architecture":
      return <Architecture />;
    case "final":
      return <FinalCard />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* LessonView                                                          */
/* ------------------------------------------------------------------ */

export function LessonView() {
  const { step, stepIndex, progress, isUnlocked, completeStep, goToStep, clearStaged } = useWorkspace();
  const completed = progress.completed.includes(step.id);
  const prev = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const next = stepIndex < steps.length - 1 ? steps[stepIndex + 1] : null;
  const nextUnlocked = next ? isUnlocked(stepIndex + 1) : false;

  function onComplete() {
    completeStep(step.id);
    clearStaged();
  }

  return (
    <div className="lesson lesson-scroll">
      <header className="lesson-head">
        <div className="lesson-eyebrow">
          <span className="lesson-chapter">{step.chapter}</span>
          <span className="lesson-num">Step {stepIndex}</span>
          <span className="lesson-minutes">
            <Icons.clock size={12} /> {step.minutes} min
          </span>
        </div>
        <h1 className="lesson-title">{step.title}</h1>
        <p className="lesson-summary">{step.summary}</p>
        {completed && (
          <div className="lesson-done-banner">
            <Icons.check size={14} />
            <span>Step committed</span>
            {step.commit && <code>{step.commit.message}</code>}
          </div>
        )}
      </header>

      <div className="lesson-body">
        {step.blocks.map((block, i) => (
          <BlockView key={`${step.id}-${i}`} block={block} />
        ))}
      </div>

      <footer className="lesson-footer">
        <div className="lesson-nav">
          {prev ? (
            <button className="nav-btn" onClick={() => goToStep(prev.id)}>
              <Icons.arrowLeft size={15} />
              <span className="nav-copy">
                <small>Previous</small>
                <strong>{prev.title}</strong>
              </span>
            </button>
          ) : (
            <span />
          )}
          {next && (
            <button
              className="nav-btn next"
              disabled={!nextUnlocked}
              onClick={() => goToStep(next.id)}
              title={nextUnlocked ? undefined : "Complete this step to continue"}
            >
              <span className="nav-copy">
                <small>{nextUnlocked ? "Next" : "Locked until you complete this step"}</small>
                <strong>{next.title}</strong>
              </span>
              <Icons.arrowRight size={15} />
            </button>
          )}
        </div>

        {!completed && (
          <div className="commit-card">
            <div className="commit-card-info">
              <span className="commit-card-label">
                {step.commit ? "This step ends with a commit" : "Ready to continue?"}
              </span>
              {step.commit && <code className="commit-card-msg">git commit -m &quot;{step.commit.message}&quot;</code>}
              {step.commit && (
                <span className="commit-card-files">
                  {step.commit.files.length} file{step.commit.files.length === 1 ? "" : "s"}:{" "}
                  {step.commit.files.slice(0, 3).join(", ")}
                  {step.commit.files.length > 3 ? " …" : ""}
                </span>
              )}
              {!step.commit && <span className="commit-card-files">No code yet — this step is orientation.</span>}
            </div>
            <button className="complete-btn" onClick={onComplete}>
              <Icons.check size={15} />
              {step.commit ? "Complete step & commit" : "Continue to Step 1"}
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
