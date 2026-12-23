// The shape of one todo. Every file in this app imports it from here.
export interface Todo {
  readonly id: number; // an id never changes, so TypeScript blocks assigning to it
  title: string;
  done: boolean;
}

// Which todos to show. A union of exact strings, so a typo is an error.
export type Filter = "all" | "active" | "done";
