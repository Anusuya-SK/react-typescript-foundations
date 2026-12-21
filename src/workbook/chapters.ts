// ============================================================
// The list of chapters shown as tabs in App.tsx.
// To add a new chapter: import it, then add ONE line to CHAPTERS.
// Nothing else needs to change: the tab, its name and the type of the
// saved choice all come from this list.
// ============================================================
import type { ComponentType } from "react";
import Props from "./01-props/Props.tsx";
import StateEvents from "./02-state-events/StateEvents.tsx";
import ListForms from "./03-lists-forms/ListsForms.tsx";
import EffectsFetch from "./04-effects-fetch/EffectsFetch.tsx";
import TodoApp from "./05-todo-app/ TodoApp.tsx";

// The shape every entry must have.
export interface Chapter {
  id: string;
  title: string;
  Component: ComponentType;
}

// as const keeps the exact ids ("props", not just string).
// satisfies checks every entry against Chapter WITHOUT widening the ids.export const CHAPTERS = [
export const CHAPTERS = [
  { id: "props", title: "1. Props", Component: Props },
  { id: "state-events", title: "2. State and events", Component: StateEvents },
  {
    id: "lists-forms",
    title: "3: Lists, forms and conditional rendering",
    Component: ListForms,
  },
  {
    id: "effects-fetch",
    title: "Part 4: Effects and fetch",
    Component: EffectsFetch,
  },
  { id: "todo-app", title: "5. Todo app", Component: TodoApp },
] as const satisfies readonly Chapter[];

// "props" | "state-events", built from the list above (Part 5 of the
// TypeScript repo: (typeof ARR)[number]). Add a chapter and this grows by itself.
export type ChapterId = (typeof CHAPTERS)[number]["id"];

// ============================================================
// Break it on purpose (type errors)
// Uncomment ONE line at a time, read the message, paste it after error:,
// then comment it out again.
// ============================================================
// const bad1: ChapterId = "state";                                                        // Type '"state"' is not assignable to type '"props"'.ts(2322)
// const bad2 = [{ id: "x", Component: Props }] as const satisfies readonly Chapter[];     // Property 'title' is missing in type
// CHAPTERS.push({ id: "x", title: "x", Component: Props });                               // Property 'push' does not exist on type 'readonly
