"use client";

import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "@/components/workspace";
import { steps } from "@/lib/curriculum";
import { Icons, LogoMark } from "@/components/Icons";

type Props = {
  onMenu: () => void;
  onReset: () => void;
  onUnlockAll: () => void;
  courseComplete: boolean;
};

export function TopBar({ onMenu, onReset, onUnlockAll, courseComplete }: Props) {
  const { progress, maxCompleted } = useWorkspace();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const done = progress.completed.length;
  const percent = Math.round((done / steps.length) * 100);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button mobile-only" onClick={onMenu} aria-label="Open course menu">
          <Icons.menu size={18} />
        </button>
        <div className="brand">
          <span className="brand-mark">
            <LogoMark size={22} />
          </span>
          <span className="brand-name">StackLab</span>
        </div>
        <span className="topbar-divider" />
        <div className="course-title">
          <span className="course-title-main">Full-Stack Todo Academy</span>
          <span className="course-title-sub">Next.js · PostgreSQL · Prisma</span>
        </div>
      </div>

      <div className="topbar-progress">
        <div className="progress-meta">
          <span>
            <strong>{done}</strong> / {steps.length} steps
          </span>
          <span className={courseComplete ? "progress-percent complete" : "progress-percent"}>
            {courseComplete ? "Course complete" : `${percent}%`}
          </span>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${percent}%` }} />
          {steps.map((step, index) => (
            <span
              key={step.id}
              className={`progress-tick ${index <= maxCompleted ? "done" : ""}`}
            />
          ))}
        </div>
      </div>

      <div className="topbar-right">
        <span className="db-pill" title="Connected to PostgreSQL on port 5433">
          <span className="db-dot" />
          Postgres
        </span>
        <div className="menu-wrap" ref={menuRef}>
          <button
            className="icon-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Course options"
            aria-expanded={menuOpen}
          >
            <Icons.chevronDown size={18} />
          </button>
          {menuOpen && (
            <div className="dropdown">
              <div className="dropdown-header">Course options</div>
              <button
                onClick={() => {
                  onUnlockAll();
                  setMenuOpen(false);
                }}
              >
                <Icons.unlock size={15} />
                Unlock all steps
                <span className="dropdown-hint">demo</span>
              </button>
              <button
                className="danger"
                onClick={() => {
                  onReset();
                  setMenuOpen(false);
                }}
              >
                <Icons.refresh size={15} />
                Reset my progress
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
