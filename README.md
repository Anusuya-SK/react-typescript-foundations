# react-typescript-foundations

Typed React components step by step: props, state, events, forms, effects, and a small Todo app.

## Chapters

| Part | Topic                         | What it covers                                                                                                    |
| ---- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 1    | Props                         | typed props, optional and default props, union props, callback props, children                                    |
| 2    | State, refs and events        | `useState<T>`, `useRef`, `ChangeEvent`, `FormEvent`, `MouseEvent`, handler props                                  |
| 3    | Lists, forms and conditionals | lists and `key`, controlled forms with typed state, conditional rendering                                         |
| 4    | Effects and fetch             | `useEffect` with `fetch`, loading/error/data states, cleanup with `AbortController`, a generic `useFetch<T>` hook |
| 5    | Mini project                  | typed Todo app (props, state, events, lists, forms, effects, localStorage).                                       |

## Key points (quick revision)

- **`type` vs `interface`**: use `interface` for object shapes (`Todo`, props) and `type` for unions, aliases and computed types (`type Filter = "all" | "active" | "done"`). An `interface` can't describe a union.

- **Alias**: a new name for an existing type, such as `type UserId = number`. It's still a `number`, and the name tells the reader what it's for.
- **Computed type**: a type made from another type, so you don't write it by hand, such as `Partial<Todo>` or `Partial<Record<keyof SignupValues, string>>`. When the original type changes, it changes with it.
- **Tuple**: an array with a fixed length and a type for each position, such as `type Point = [number, number]`. `useState` returns a tuple, `[value, setter]`.
- **When `type` is needed**: aliases, computed types, tuples and choices of values all use `type`. An `interface` can't describe them.

<details>
<summary>Setup</summary>

- **Vite `react-ts` template**: `npm create vite@latest <name> -- --template react-ts`, then `npm install` and `npm run dev`.
- **`npm run dev` vs `npx tsc -b`**: the dev server runs your code without type-checking, `npx tsc -b` reports the type errors. `npm run build` runs `tsc -b` first.
- **Unused components are errors**: the template turns on `noUnusedLocals`, so a component you define but never use gives `TS6133`.
- **One dev server per project**: if Vite says "Found another Vite dev process", the first one is still running. Stop it with `Ctrl+C` in its terminal, or open the address it already printed.
- **One page for all chapters**: `src/workbook/chapters.ts` lists every chapter, and `App.tsx` shows one tab each. `(typeof CHAPTERS)[number]["id"]` builds the id union, `as const satisfies readonly Chapter[]` checks each entry's shape, and a saved tab is validated with a type guard.

</details>

<details>
<summary> Part 1: Props</summary>

- **Typing props**: describe the props object with an `interface`, then write `({ name }: GreetingProps)`. Not `({ name: GreetingProps })`, which renames the variable.
- **Plain React vs TypeScript**: remove the types (`: GreetingProps`, `interface ...`) and what is left is the React code.
- **Optional vs default**: `greeting?: string` may be left out, and `greeting = "Welcome"` gives it a default. `null` is still an error.
- **Union props**: `variant?: "primary" | "secondary"` only accepts those exact strings.
- **Callback props**: `onClick: () => void`, `onSelect: (id: number) => void`. The parent's function must accept the same parameter type.
- **`children`**: type it as `ReactNode`, because it covers text, numbers, JSX, arrays, null and undef or use `PropsWithChildren<{ ... }>` (which makes it optional).

</details>

<details>
<summary> Part 2: State, Refs and Events</summary>

- **`useState` inference**: `useState(0)` is a `number` and `useState("")` is a `string`, so you write nothing extra.
- **`useState<T>`**: say the type when the first value is too narrow: `useState<string | null>(null)`, `useState<Todo[]>([])`, `useState<Status>("idle")`.
- **Event types**: `ChangeEvent<HTMLInputElement>` (`e.target.value`), `SubmitEvent<HTMLFormElement>` (`e.preventDefault()`), `MouseEvent<HTMLButtonElement>`. An inline handler infers its event type.
- `onChange` on an input gives a `ChangeEvent`, and the generic names the element so `e.target.value` is a string. - `SubmitEvent` is for forms, `MouseEvent` for clicks and `KeyboardEvent` for key presses.
- **`useRef`**: `useRef<HTMLInputElement>(null)` has `current: HTMLInputElement | null`, so use `inputRef.current?.focus()`. `useRef(0)` is a value that does not re-render.
- **Setter as a callback prop**: a state setter fits `(text: string) => void`, so `onSearch={setLastSearch}` works.
- **Object state**: `(p) => ({ ...p, ...changes })` with `changes: Partial<Profile>` updates some fields.

</details>

<details>
<summary> Part 3: Lists, Forms and Conditional rendering</summary>

- **List with keys**: `items.map((i) => <Row key={i.id} item={i} />)`. The key must be a stable `string | number`, such as an id. Don't use the array index if rows can be added, removed or reordered.
- **Typed list data**: `interface Fruit { id: number; name: string; inStock: boolean }`, then `useState(INITIAL_FRUITS)` infers `Fruit[]`. A row component takes the item plus callbacks: `onToggle: (id: number) => void`.
- **Update list state without mutating**: `prev.map((f) => (f.id === id ? { ...f, inStock: !f.inStock } : f))` to change one item, `prev.filter((f) => f.id !== id)` to remove, `[...prev, newItem]` to add. Always make a new array.
- **Conditional rendering**: ternary for "this or that" (`list.length === 0 ? <Empty /> : <List />`), `&&` for "show or nothing". Keep the left side of `&&` a real boolean, because `{count && <p />}` prints `0`.
- **Controlled input**: `value={state}` plus `onChange={(e) => setState(e.target.value)}`. An inline handler gets its event type for free, and a named function needs `ChangeEvent<HTMLInputElement>`.
- **Form state as one object**: `useState<SignupValues>(EMPTY)`. A generic helper `updateField<K extends keyof T>(values, key: K, value: T[K])` makes each value match the type of its field.
- **Select with a union**: `e.target.value` is a plain `string`. Use a type guard `isRole(v): v is Role` before setting a `Role` state.
- **Checkbox**: use `e.target.checked` (boolean), not `.value`.
- **Errors map**: `Partial<Record<keyof T, string>>` is an object with an optional message for each field of `T`. It stays in sync when fields are added.
- **Form submit**: `SubmitEvent<HTMLFormElement>` with `e.preventDefault()`. Validate first, and reset the form only when there are no errors.

</details>

<details>
<summary>Part 4: Effects and fetch</summary>

- **`useEffect`**: runs code after the component is drawn, for things outside React such as timers, subscriptions and network requests. The effect function can't be `async`, so write an async function inside it and call it.
- **Dependency list**: `[]` runs once after the first draw, `[id]` runs again whenever `id` changes, and no list runs after every draw. List everything the effect uses.
- **Cleanup**: return a function from the effect to undo it (`clearInterval`, `controller.abort()`). It runs when the dependency changes and when the component goes away.
- **StrictMode in development**: effects run twice on purpose (start, stop, start) to catch a missing cleanup. It doesn't happen in a production build.
- **Browser timers**: use `window.setInterval` / `window.clearInterval`, which return a `number`.
- **Fetch state as a discriminated union**: `{ status: "loading" } | { status: "error"; message: string } | { status: "success"; data: T }`. Checking `status` tells TypeScript which fields exist, so `state.data` is only available in the success case.
- **`res.ok`**: `fetch` doesn't throw on a 404 or 500. Check `res.ok` and throw yourself.
- **`res.json()`**: returns `any`. `as T` is a promise from you, not a runtime check.
- **`catch (err)`**: `err` is `unknown`. Check `err instanceof Error` before using `err.message`.
- **`AbortController`**: pass `signal` to `fetch` and call `controller.abort()` in the cleanup, so a slow old request can't overwrite a newer one. Ignore the error when `controller.signal.aborted` is true.
- **Generic hook**: `function useFetch<T>(url: string): FetchState<T>`, called as `useFetch<User[]>(url)`. The caller says what `T` is.
- **Generic arrow function in `.tsx`**: put `<T>` before the parentheses, as in `const useFetch = <T,>(url: string): FetchState<T> => {}`. The trailing comma (or `<T extends unknown>`) stops `.tsx` from reading it as a JSX tag. With `function useFetch<T>(...)` no trick is needed.
- **Refetch on change**: putting `url` in the dependency list makes the effect run again when the id changes. Storing which `url` a result belongs to avoids showing old data while the new request loads.

</details>

<details>
<summary>Part 5: Mini project, typed Todo app</summary>

<details>
<summary>Step 1 - Types and a static list</summary>

- **One shared type**: define `interface Todo { id: number; title: string; done: boolean }` once in `types.ts`, and import it everywhere. Change it in one place and every file is checked again.
- **Type-only imports**: `import type { Todo } from "./types.ts"`. The template has `verbatimModuleSyntax` on, so a plain `import { Todo }` is an error (TS1484).
- **Row component props**: `TodoItem({ todo }: TodoItemProps)` takes one `Todo`. Later steps add callbacks for toggle and delete.
- **Typed starting data**: `const INITIAL_TODOS: Todo[] = [...]`, then `useState(INITIAL_TODOS)` infers `Todo[]`. A missing or wrong field is an error right in the data.
- **Empty state**: `todos.length === 0 ? <p>Nothing to do</p> : <ul>...</ul>`.

</details>

<details>
<summary>Step 2 - Add a todo</summary>

- **Props need their own type**: write `TodoItem({ todo }: TodoItemProps)` not `({ todo }: Todo)`. `Todo` only has `id`, `title` and `done`, so TypeScript reports `Property 'todo' does not exist on type 'Todo'`.
- **Callback prop**: `TodoForm` takes `onAdd: (title: string) => void`. The form doesn't know about the list. It only reports the new title to its parent.
- **Who owns which state**: the text being typed lives in `TodoForm`, and the list lives in `TodoApp`. State sits in the lowest component that needs it.
- **Add without mutating**: `setTodos((prev) => [...prev, { id: nextId, title, done: false }])` builds a new array. Never `push` into state.
- **Unique id**: `Math.max(0, ...prev.map((t) => t.id)) + 1`, calculated from the latest list inside the updater.
- **Clean input**: `title.trim()`, and ignore the submit if the result is empty.
- **Form submit**: `SubmitEvent<HTMLFormElement>` with `e.preventDefault()`, so both the Add button and the Enter key work. After adding, `inputRef.current?.focus()` returns the cursor to the box.
- **Callbacks with an id**: `TodoItemProps` gets `onToggle: (id: number) => void` and `onDelete: (id: number) => void`. The row only reports which todo was clicked. The parent owns the list and changes it.

</details>

<details>
<summary>Step 3 - Toggle and delete</summary>

- **Toggle one item**: `setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))`. `map` keeps the other items and copies only the matching one with the new `done` value.
- **Delete one item**: `setTodos((prev) => prev.filter((t) => t.id !== id))` returns a new list without that id.
- **`readonly` property**: `readonly id: number` stops `t.id = 5` with `Cannot assign to 'id' because it is a read-only property`. Copying with `{ ...t, done: !t.done }` is still allowed. `readonly` is checked only by TypeScript, not at runtime.
- **Checkbox**: `<input type="checkbox" checked={todo.done} onChange={() => onToggle(todo.id)} />`. The `checked` prop needs a boolean, so `checked="yes"` is an error.
- **Done style**: `style={{ textDecoration: todo.done ? "line-through" : "none" }}`. The style comes from the data, not from changing the DOM.
- **Accessible button**: `aria-label={`Delete ${todo.title}`}` gives each Delete button its own name.

</details>

<details>
<summary>Step 4 - Filter (all / active / done) and counts</summary>

- **Value vs label**: keep the code value (`"active"`) separate from the display text (`"Active"`) in a `Record<Filter, string>`. Rewording a button(instead of `Active` reword `Still todo`) never touches the logic, and a new filter without a label is a TypeScript error.
- **Union type for a choice**: `type Filter = "all" | "active" | "done"`. A typo like `"finished"` is an error.
- **Generic for a literal state**: `useState<Filter>("all")`. Without the generic, `useState("all")` is typed as plain `string`.
- **Derived values**: `visibleTodos`, `activeCount` and `doneCount` are calculated on every render from `todos` and `filter`. They are not stored in state, so they can't get out of sync.
- **Exhaustive `switch`**: `matchesFilter(todo, filter)` has a `case` for every `Filter`. If you add a new filter and forget a case, TypeScript reports `Function lacks ending return statement`.
- **Label table**: `Record<Filter, string>` forces a label for every filter. A new filter without a label is an error.
- **Two empty states**: "Nothing to do" when the list itself is empty, and "No active todos" when the chosen view is empty. Render the footer only with `todos.length > 0 &&`, a real boolean on the left.
- **Callback with a union**: `onChange: (filter: Filter) => void`. A handler typed `(f: number) => void` is an error, and `setFilter` fits directly.

</details>

<details>
<summary>Step 5 - Edit a title and clear completed</summary>

- **State that belongs to one row**: `editing` and `draft` live in `TodoItem`, because only that row needs them. The parent hears about the change only when you save, through `onEdit: (id: number, title: string) => void`.
- **Reset the draft when editing opens**: `useState(todo.title)` only gives the first value. Call `setDraft(todo.title)` in `startEdit`, so each edit starts from the saved title and doesn't show text left over from a cancelled edit.
- **Keyboard events**: `KeyboardEvent<HTMLInputElement>`, and `e.key` is a string such as `"Enter"` or `"Escape"`. `e.key === 13` is an error because a string is never a number.
- **Focus when edit mode opens**: `useEffect(() => { if (editing) { inputRef.current?.focus(); inputRef.current?.select(); } }, [editing])`. The `?.` is needed because the ref starts as `null`.
- **Hooks come before an early return**: all `useState`, `useRef` and `useEffect` calls sit at the top of `TodoItem`, before `if (editing) return ...`. Hooks can't be called conditionally.
- **Empty title**: trim it and keep the old title if nothing is left.
- **Edit one item**: `prev.map((t) => (t.id === id ? { ...t, title } : t))` changes only `title`, so the done state stays.
- **Clear completed**: `prev.filter((t) => !t.done)` removes every ticked todo at once. Show the button only when `doneCount > 0 &&`.
- **Typo protection**: `t.completed` is an error because `Todo` has no such field.

</details>

<details>
<summary>Step 6 - Save to localStorage</summary>

- **Saved data is untrusted**: `JSON.parse` returns `any`, so TypeScript would accept anything. Read it as `unknown`, then prove its shape with a type guard before calling it `Todo[]`.
- **Type guard**: `function isTodo(value: unknown): value is Todo`. The return type `value is Todo` tells TypeScript that inside an `if (isTodo(x))`, `x` is a `Todo`. `isTodoArray` checks `Array.isArray(value) && value.every(isTodo)`.
- **`Record<string, unknown>`**: an object where any text name can be a key and every value is `unknown`. Use it to read fields from an object whose shape isn't known yet, then check each field with `typeof`. With a union of words as the key type (`Record<Filter, string>`), only those names are allowed.
- **`as` can be refused**: casting a `string` to `Record<string, unknown>` gives `TS2352`, because the types are too different. Check that the parameter is `unknown` and that the check above it leaves an object.
- **The `JSON.parse` trap**: `const todos: Todo[] = JSON.parse(text)` compiles with no error even when the data is wrong. A type annotation on `any` checks nothing.
- **Lazy initial state**: `useState(() => loadTodos(INITIAL_TODOS))`. A function runs only on the first render, so `localStorage` is read once and not on every render.
- **Save on change**: `useEffect(() => { saveTodos(todos); }, [todos]);` runs after the list changes.
- **Fallback**: if nothing is saved, the data is broken, or storage is blocked, use the starting todos. The code wraps `getItem`, `JSON.parse` and `setItem` in `try/catch`, so the app still works when saving isn't possible.
- **Empty list is valid data**: `[]` is saved and loaded as an empty list. Only a missing or broken value falls back to the starting todos.
- **Look at saved data**: DevTools, then Application, then Local storage, key `workbook-todos`.

</details>

</details>

## Project layout

```
react-typescript-foundations/
├── src/
│   ├── main.tsx                      app entry (from the Vite template)
│   ├── App.tsx                       tabbed page: one tab per chapter
│   ├── index.css                     template styles
│   └── workbook/
│       ├── chapters.ts               the list of chapters (one line per tab)
│       ├── 01-props/
│       │   └── Props.tsx             typing props, children, callbacks
│       ├── 02-state-events/
│       │   └── StateEvents.tsx       useState<T>, useRef, event types
│       ├── 03-lists-forms/
│       │   └── ListsForms.tsx        lists and keys, controlled forms, conditionals
│       ├── 04-effects-fetch/
│       │   └── EffectsFetch.tsx      useEffect, cleanup, typed useFetch<T>
│       └── 05-todo-app/              mini project: typed Todo app
│           ├── types.ts              Todo and Filter types
│           ├── TodoApp.tsx           the page and the state
│           ├── TodoForm.tsx          the input and Add button
│           ├── TodoItem.tsx          one row (toggle, edit, delete)
│           ├── FilterBar.tsx         the All / Active / Done buttons
│           └── storage.ts            load and save the list in localStorage
├── package.json
├── tsconfig.json
└── README.md
```

## Run

```bash
npm run dev
npx tsc -b
```

`npm run dev` starts the app, usually at `http://localhost:5173`, and `npx tsc -b` type-checks the project.
