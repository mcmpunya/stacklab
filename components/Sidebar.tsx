"use client";

import { useWorkspace } from "@/components/workspace";
import { steps } from "@/lib/curriculum";
import { Icons } from "@/components/Icons";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function Sidebar({ open, onClose }: Props) {
  const { progress, maxCompleted, goToStep, step } = useWorkspace();
  const done = progress.completed.length;
  const percent = Math.round((done / steps.length) * 100);

  const chapters: { title: string; steps: typeof steps }[] = [];
  for (const item of steps) {
    const existing = chapters[chapters.length - 1];
    if (existing && existing.title === item.chapter) existing.steps.push(item);
    else chapters.push({ title: item.chapter, steps: [item] });
  }

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="sidebar-head">
        <div className="sidebar-eyebrow">Course</div>
        <h2>Build a full-stack todo app</h2>
        <div className="sidebar-progress">
          <div className="sidebar-progress-row">
            <span>
              {done} of {steps.length} completed
            </span>
            <span>{percent}%</span>
          </div>
          <div className="sidebar-progress-track">
            <div style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      <nav className="steps">
        {chapters.map((chapter) => (
          <div className="chapter" key={chapter.title}>
            <div className="chapter-title">{chapter.title}</div>
            {chapter.steps.map((item) => {
              const index = steps.findIndex((s) => s.id === item.id);
              const completed = progress.completed.includes(item.id);
              const locked = index > maxCompleted + 1;
              const current = step.id === item.id;
              return (
                <button
                  key={item.id}
                  className={`step-row ${current ? "current" : ""} ${completed ? "completed" : ""} ${
                    locked ? "locked" : ""
                  }`}
                  onClick={() => goToStep(item.id)}
                  disabled={locked}
                  aria-current={current ? "step" : undefined}
                >
                  <span className="step-marker">
                    {completed ? (
                      <Icons.check size={13} />
                    ) : locked ? (
                      <Icons.lock size={11} />
                    ) : (
                      <span>{index}</span>
                    )}
                  </span>
                  <span className="step-copy">
                    <span className="step-title">{item.title}</span>
                    <span className="step-meta">
                      {item.minutes} min
                      {completed ? " · committed" : locked ? " · locked" : ""}
                    </span>
                  </span>
                  {current && <span className="step-active-bar" />}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-foot">
        <Icons.clock size={13} />
        <span>10 steps · about 1h 45m of focused work</span>
      </div>
    </aside>
  );
}
