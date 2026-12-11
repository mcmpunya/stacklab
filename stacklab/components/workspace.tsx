"use client";

import { createContext, useContext } from "react";
import type { Progress } from "@/lib/progress";
import type { Step } from "@/lib/curriculum";

export type Tab = "preview" | "terminal" | "git" | "api";

export type Commit = {
  hash: string;
  message: string;
  stepId?: string;
  files?: string[];
};

export type WorkspaceContextValue = {
  step: Step;
  stepIndex: number;
  progress: Progress;
  maxCompleted: number;
  commits: Commit[];
  staged: string[];
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  openTerminal: (cmd?: string) => void;
  registerTerminal: (run: (cmd: string) => void) => void;
  stage: (files: string[]) => void;
  clearStaged: () => void;
  addCommit: (commit: Commit) => void;
  completeStep: (id: string) => void;
  goToStep: (id: string) => void;
  resetProgress: () => void;
  unlockAll: () => void;
  isUnlocked: (index: number) => boolean;
  todosCount: number;
  dbOk: boolean;
};

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace(): WorkspaceContextValue {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("useWorkspace must be used inside the workspace provider");
  return value;
}
