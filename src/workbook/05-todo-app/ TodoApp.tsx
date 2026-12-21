// Part 5: Typed Todo app
// Built in steps, one commit each:
//   Step 1: types and a static list
//   Step 2: add a todo
//   Step 3: toggle and delete
//   Step 4: filter (all / active / done) and counts
//   Step 5: edit a title and clear completed
//   Step 6: save to localStorage

import { useState } from "react";
import TodoItem from "./TodoItem.tsx";
import TodoForm from "./TodoForm.tsx";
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
  // Inferred as Todo[]. The list lives here, in the parent.
  const [todos, setTodos] = useState(INITIAL_TODOS);

  // Make a NEW array: the old items plus the new one. Never push into state.
  // The next id is computed from the latest list.
  const addTodo = (title: string) => {
    setTodos((prev) => {
      const nextId = Math.max(0, ...prev.map((t) => t.id)) + 1;
      return [...prev, { id: nextId, title, done: false }];
    });
  };

  return (
    <div>
      <h2>Part 5: Todo app</h2>
      <TodoForm onAdd={addTodo} />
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
// 3. Expected output
// =====================================================================
//   [What needs doing?] [Add]
//   [x] Learn props
//   [x] Learn state
//   [ ] Build a todo app
// Type "Buy milk" and press Add or Enter: a new row appears at the bottom,
// the box clears and the cursor goes back into it.
// Empty or spaces-only titles are ignored. "  Hi  " is saved as "Hi".
// A refresh brings back the 3 starting todos.
