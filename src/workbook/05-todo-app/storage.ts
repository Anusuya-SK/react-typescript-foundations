import type { Todo } from "./types";

const KEY = "workbook-todos";

// =====================================================================
// 1. Saved text is untrusted
// =====================================================================
// JSON.parse returns `any`, so TypeScript would accept anything. The saved text
// could be old, edited by hand or broken. We read it as `unknown` and prove
// its shape before calling it a Todo[].

// Is this one value a Todo? Check the fields one by one.
const isTodo = (value: unknown): value is Todo => {
  if (typeof value !== "object" || value === null) return false;
  // An object where any `text name` can be a key and every value is `unknown`
  // Keys like id, title and done are all text, so they fit string. In JavaScript, an object's property names are always text.
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    typeof v.title === "string" &&
    typeof v.done === "boolean"
  );
};

// Is this a list where every item is a Todo?
const isTodoArray = (value: unknown): value is Todo[] => {
  return Array.isArray(value) && value.every(isTodo);
};

// =====================================================================
// 2. Load and save
// =====================================================================
// `fallback` is used when nothing is saved yet, or the saved data is not usable.
export const loadTodos = (fallback: Todo[]): Todo[] => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return fallback; // first visit
    const parsed: unknown = JSON.parse(raw);
    return isTodoArray(parsed) ? parsed : fallback;
  } catch {
    return fallback; // broken JSON, or storage is blocked
  }
};

export const saveTodos = (todos: Todo[]): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(todos));
  } catch {
    // storage is full or blocked: the app still works, it just does not save
  }
};
