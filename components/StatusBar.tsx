"use client";

import { useWorkspace } from "@/components/workspace";
import { Icons } from "@/components/Icons";

type Props = {
  totalMinutes: number;
};

export function StatusBar({ totalMinutes }: Props) {
  const { step, commits, dbOk } = useWorkspace();
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return (
    <footer className="statusbar">
      <div className="statusbar-group">
        <span className="status-item">
          <Icons.branch size={12} />
          main
        </span>
        <span className="status-item muted">{commits.length} commits</span>
        <span className="status-item muted">
          {hours}h {minutes}m total
        </span>
      </div>
      <div className="statusbar-group center">
        <span className="status-item">
          <Icons.book size={12} />
          Step {step.id.replace("s", "")} · {step.title}
        </span>
      </div>
      <div className="statusbar-group right">
        <span className="status-item muted">Next.js 16 · Prisma 7 · PostgreSQL</span>
        <span className={`status-item ${dbOk ? "ok" : "bad"}`}>
          <span className={`db-dot ${dbOk ? "" : "offline"}`} />
          {dbOk ? "DB connected" : "DB offline"}
        </span>
      </div>
    </footer>
  );
}
