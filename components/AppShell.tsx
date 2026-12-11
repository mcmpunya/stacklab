"use client";

import { useEffect, useRef, useState } from "react";
import type { Progress } from "@/lib/progress";
import { loadProgress, saveProgress } from "@/lib/progress";
import { steps, stepIndexById, totalMinutes } from "@/lib/curriculum";
import { STEP_COMMITS, hashForMessage } from "@/lib/terminal";
import { WorkspaceContext, type Commit, type Tab } from "@/components/workspace";
import { TopBar } from "@/components/TopBar";
import { Sidebar } from "@/components/Sidebar";
import { LessonView } from "@/components/LessonView";
import { WorkspacePanel } from "@/components/WorkspacePanel";
import { StatusBar } from "@/components/StatusBar";
import type { TodoDTO } from "@/app/page";

type Props = {
  initialTodos: TodoDTO[];
  dbOk: boolean;
};

export function AppShell({ initialTodos, dbOk }: Props) {
  const [progress, setProgress] = useState<Progress>({ completed: [], current: "s0" });
  const [mounted, setMounted] = useState(false);
  const [commits, setCommits] = useState<Commit[]>([]);
  const [staged, setStaged] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("preview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const terminalRunRef = useRef<((cmd: string) => void) | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) saveProgress(progress);
  }, [progress, mounted]);

  const maxCompleted = progress.completed.reduce(
    (max, id) => Math.max(max, stepIndexById(id)),
    -1,
  );

  // Rebuild the git history from completed steps. Manual commits made in the
  // terminal are kept because we merge instead of replacing.
  useEffect(() => {
    if (!mounted) return;
    setCommits((prev) => {
      const known = new Set(prev.map((c) => c.message));
      const additions: Commit[] = [];
      for (const id of progress.completed) {
        const info = STEP_COMMITS[id];
        if (info && !known.has(info.message)) {
          additions.push({
            hash: hashForMessage(info.message),
            message: info.message,
            stepId: id,
            files: info.files,
          });
        }
      }
      return additions.length ? [...prev, ...additions] : prev;
    });
  }, [mounted, progress.completed]);

  const stepIndex = Math.max(0, stepIndexById(progress.current));
  const step = steps[stepIndex] ?? steps[0];

  function addCommit(commit: Commit) {
    setCommits((prev) => {
      if (prev.some((c) => c.message === commit.message)) return prev;
      return [...prev, commit];
    });
  }

  function completeStep(id: string) {
    setProgress((prev) => {
      if (prev.completed.includes(id)) return prev;
      const completed = [...prev.completed, id];
      const index = stepIndexById(id);
      const next = steps[index + 1];
      return { completed, current: next ? next.id : id };
    });
    const info = STEP_COMMITS[id];
    if (info) {
      addCommit({
        hash: hashForMessage(info.message),
        message: info.message,
        stepId: id,
        files: info.files,
      });
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      document.querySelector(".lesson-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function goToStep(id: string) {
    const index = stepIndexById(id);
    if (index > maxCompleted + 1) return;
    setProgress((prev) => ({ ...prev, current: id }));
    setSidebarOpen(false);
    if (typeof window !== "undefined") {
      document.querySelector(".lesson-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function resetProgress() {
    setProgress({ completed: [], current: "s0" });
    setCommits([]);
    setStaged([]);
    setActiveTab("preview");
  }

  function unlockAll() {
    setProgress((prev) => ({
      completed: steps.map((s) => s.id),
      current: prev.current,
    }));
  }

  function openTerminal(cmd?: string) {
    setActiveTab("terminal");
    if (cmd) {
      window.setTimeout(() => terminalRunRef.current?.(cmd), 80);
    }
  }

  function registerTerminal(run: (cmd: string) => void) {
    terminalRunRef.current = run;
  }

  function isUnlocked(index: number) {
    return index <= maxCompleted + 1;
  }

  const contextValue = {
    step,
    stepIndex,
    progress,
    maxCompleted,
    commits,
    staged,
    activeTab,
    setActiveTab,
    openTerminal,
    registerTerminal,
    stage: (files: string[]) => setStaged((prev) => Array.from(new Set([...prev, ...files]))),
    clearStaged: () => setStaged([]),
    addCommit,
    completeStep,
    goToStep,
    resetProgress,
    unlockAll,
    isUnlocked,
    todosCount: initialTodos.length,
    dbOk,
  };

  return (
    <WorkspaceContext.Provider value={contextValue}>
      <div className="app">
        <TopBar
          onMenu={() => setSidebarOpen((open) => !open)}
          onReset={resetProgress}
          onUnlockAll={unlockAll}
          courseComplete={maxCompleted >= steps.length - 1}
        />
        <div className="app-body">
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          {sidebarOpen && (
            <button
              className="sidebar-scrim"
              aria-label="Close course menu"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          <main className="lesson-column">
            <LessonView key={step.id} />
          </main>
          <WorkspacePanel initialTodos={initialTodos} dbOk={dbOk} />
        </div>
        <StatusBar totalMinutes={totalMinutes} />
      </div>
    </WorkspaceContext.Provider>
  );
}
