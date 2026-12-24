// Part 5: Typed Todo app
// Built in steps, one commit each:
//   Step 1: types and a static list
//   Step 2: add a todo
//   Step 3: toggle and delete
//   Step 4: filter (all / active / done) and counts
//   Step 5: edit a title and clear completed
//   Step 6: save to localStorage

import { useEffect, useState } from "react";
import TodoItem from "./TodoItem.tsx";
import TodoForm from "./TodoForm.tsx";
import type { Filter, Todo } from "./types";
import FilterBar from "./FilterBar.tsx";
import { loadTodos, saveTodos } from "./storage.ts";

// =====================================================================
// 1. Starting data, typed
// =====================================================================
const INITIAL_TODOS: Todo[] = [
  { id: 1, title: "Learn props", done: true },
  { id: 2, title: "Learn state", done: true },
  { id: 3, title: "Build a todo app", done: false },
];

// =====================================================================
// 2. Does a todo belong in the chosen view?
// =====================================================================
// A switch over every member of the union. If you add a new Filter and forget
// a case, TypeScript reports: Function lacks ending return statement.
const matchFilter = (todo: Todo, filter: Filter): boolean => {
  switch (filter) {
    case "all":
      return true;
    case "active":
      return !todo.done;
    case "done":
      return todo.done;
  }
};

// =====================================================================
// 3. The page
// =====================================================================
function TodoApp() {
  // Inferred as Todo[]. The list lives here, in the parent.
  // Passing a function means it runs only on the first render: the saved list
  // is read once, not on every render. First visit: the starting todos.
  const [todos, setTodos] = useState(() => loadTodos(INITIAL_TODOS));

  // Save after every change to the list
  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  // The generic is needed: useState("all") alone would be typed as plain string
  const [filter, setFilter] = useState<Filter>("all");

  // Make a NEW array: the old items plus the new one. Never push into state.
  // The next id is computed from the latest list.
  const addTodo = (title: string) => {
    setTodos((prev) => {
      const nextId = Math.max(0, ...prev.map((t) => t.id)) + 1;
      return [...prev, { id: nextId, title, done: false }];
    });
  };

  // Change ONE todo: map keeps the others and copies the matching one
  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  };

  // Remove ONE todo: filter keeps everything except that id
  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  // Change the title of ONE todo (same map idea as toggle)
  const editTodo = (id: number, title: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)));
  };

  // Remove ALL finished todos: keep only the ones that are not done
  const clearDone = () => setTodos((prev) => prev.filter((t) => !t.done));

  // Derived values: worked out on every render, never stored in state
  const visibleTodos = todos.filter((t) => matchFilter(t, filter));
  const activeCount = todos.filter((t) => !t.done).length;
  const doneCount = todos.length - activeCount;

  return (
    <div>
      <h2>Part 5: Todo app</h2>
      <TodoForm onAdd={addTodo} />
      {todos.length === 0 ? (
        <p>Nothing todo</p>
      ) : visibleTodos.length === 0 ? (
        <p>No {filter} todos</p>
      ) : (
        <ul style={{ listStyle: "none" }}>
          {visibleTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
              onEdit={editTodo}
            />
          ))}
        </ul>
      )}
      {todos.length > 0 && (
        <div>
          <p>
            {activeCount} left, {doneCount} done
          </p>
          <FilterBar current={filter} onChange={setFilter} />
          {doneCount > 0 && (
            <button onClick={clearDone}>Clear completed ({doneCount})</button>
          )}
        </div>
      )}
    </div>
  );
}

export default TodoApp;

// =====================================================================
// 3. Expected output
// =====================================================================
// Part 5: Todo app
//   [What needs doing?] [Add]
//   (ticked)   ~~Learn props~~         [Delete]
//   (ticked)   ~~Learn state~~         [Delete]
//   (unticked) Build a todo app        [Delete]
// (~~ means the title is crossed out. Each row starts with a checkbox.)
//   1 left, 2 done
//   [All] [Active] [Done]     <- the chosen one is greyed out
// Active shows only unticked todos, Done only ticked ones. Ticking a todo
// while Active is chosen makes it leave the list. The counts always cover ALL
// todos. If a view is empty you see "No active todos" or "No done todos".
// A todo you add is active, so it does not appear while Done is chosen.
// Tick a checkbox: the title is crossed out. Untick: back to normal.
// Edit turns the row into an input with Save and Cancel. Enter saves, Escape
// cancels, an empty title keeps the old one.
// "Clear completed (2)" appears when something is ticked and removes all ticked
// todos at once (whatever filter is chosen).
// Delete removes only that row. Delete all of them and you see "Nothing to do".
// Type "Buy milk" and press Add or Enter: a new row appears at the bottom,
// the box clears and the cursor goes back into it.
// Empty or spaces-only titles are ignored. "  Hi  " is saved as "Hi".
// A refresh brings back the 3 starting todos, ticks and deletes are lost
// (saving comes in step 6).
