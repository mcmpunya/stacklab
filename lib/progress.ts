export type Progress = {
  completed: string[];
  current: string;
};

export const STORAGE_KEY = "stacklab.progress.v1";

export function loadProgress(): Progress {
  if (typeof window === "undefined") return { completed: [], current: "s0" };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completed: [], current: "s0" };
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      current: typeof parsed.current === "string" ? parsed.current : "s0",
    };
  } catch {
    return { completed: [], current: "s0" };
  }
}

export function saveProgress(progress: Progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Private browsing or a full quota: progress simply won't persist.
  }
}
