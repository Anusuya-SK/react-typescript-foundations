// Part 5: Typed Todo app
// Built in steps, one commit each:
//   Step 1: types and a static list         <- you are here
//   Step 2: add a todo
//   Step 3: toggle and delete
//   Step 4: filter (all / active / done) and counts
//   Step 5: edit a title and clear completed
//   Step 6: save to localStorage

import { useState } from "react";
import TodoItem from "./TodoItem.tsx";
import type { Todo } from "./types";

// =====================================================================
// 1. Starting data, typed
// =====================================================================
const INITIAL_TODOS: Todo[] = [
  { id: 1, title: "Learn props", done: true },
  { id: 2, title: "Learn state", done: true },
  { id: 3, title: "Build a todo app", done: false },
];

// =====================================================================
// 2. The page
// =====================================================================
function TodoApp() {
  // Inferred as Todo[]. We only read the value for now: the setter comes in step 2.
  const [todos] = useState(INITIAL_TODOS);

  return (
    <div>
      <h2>Part 5: Todo app</h2>
      {todos.length === 0 ? (
        <p>Nothing todo</p>
      ) : (
        <ul>
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default TodoApp;

// =====================================================================
// 3. Break it on purpose
// =====================================================================
// Uncomment ONE line at a time and read the error. Comment it again after.
//
// const bad1: Todo = { id: 1, title: "x" };  // error: Property 'done' is missing in type '{ id: number; title: string; }' but required in type 'Todo'. (TS2741)
// const bad2: Todo = { id: "1", title: "x", done: false };  // error: Type 'string' is not assignable to type 'number'. (TS2322)
// const bad3 = <TodoItem />;  // error: Property 'todo' is missing in type '{}' but required in type 'TodoItemProps'. (TS2741)
// const bad4 = <TodoItem todo={INITIAL_TODOS[0]} extra={1} />;  // error: Property 'extra' does not exist on type 'IntrinsicAttributes & TodoItemProps'. (TS2322)
// import { Todo as TodoAgain } from "./types.ts";  // error: 'Todo' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled. (TS1484)

// =====================================================================
// 4. Expected output
// =====================================================================
// Part 5: Todo app
//   [x] Learn props
//   [x] Learn state
//   [ ] Build a todo app
