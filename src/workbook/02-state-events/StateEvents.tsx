// ============================================================
// REACT + TYPESCRIPT, PART 2: state, refs and events
// Already know useState, useRef and onChange. This part is about
// how TypeScript describes them:
//   state  -> inferred from the first value, or set with useState<T>
//   events -> ChangeEvent<...>, FormEvent<...>, MouseEvent<...>
//   refs   -> useRef<HTMLInputElement>(null) and the "maybe null" rule
// ============================================================
import { useState } from "react";
import type { ReactNode } from "react";

// ============================================================
// 1. Plain React first (no TypeScript)
// Nothing checks what goes into state or what an event is:
//
//   const [count, setCount] = useState(0);
//   setCount("five");                         // no warning, count is now text
//   const handleChange = (e) => setName(e.target.value);   // e is anything
//   inputRef.current.focus();                 // crashes if current is null
//
// TypeScript checks all three. Each section below shows how.
// ============================================================

// ============================================================
// 2. useState infers the type from the first value
// useState(0) is a number, useState("") is a string, so you write
// nothing extra. The setter accepts a value or an updater function,
// and in the updater, c is already a number.
// ============================================================
const Counter = () => {
  const [count, setCount] = useState(0);

  return (
    <p>
      Count: {count} <button onClick={() => setCount(count + 1)}>+1</button>{" "}
      <button
        onClick={() => {
          //when the new value depends on the previous one and you may update more than once,
          // or inside a timer or an async callback where count could be out of date
          setCount((c) => c + 1); // 0 -> 1
          setCount((c) => c + 1); // 1 -> 2
        }}
      >
        +2 (updater twice)
      </button>{" "}
      <button onClick={() => setCount(0)}>Reset</button>
    </p>
  );
};

// ============================================================
// 3. useState<T>: say the type when it cannot be inferred
// Part 4 again: an explicit type argument. You need it when the first
// value is too narrow (null, [], or one literal of a union).
//   useState("idle")       -> string, so "paused" would be allowed
//   useState<Status>("idle") -> only the three literals
//   useState(null)         -> null, so you could never store a name
//   useState([])           -> never[], so nothing can be added
// ============================================================
type Status = "idle" | "loading..." | "done";

const StatusToggle = () => {
  const [status, setStatus] = useState<Status>("idle");

  return (
    <p>
      Status: {status}{" "}
      <button onClick={() => setStatus("loading...")}>Start</button>{" "}
      <button onClick={() => setStatus("done")}>Finish</button>{" "}
      <button onClick={() => setStatus("idle")}>Reset</button>
    </p>
  );
};

const Login = () => {
  const [user, setUser] = useState<string | null>(null);

  return (
    <p>
      {user === null ? "Not Signed In" : `Signed in as ${user}`}{" "}
      {user === null ? (
        <button onClick={() => setUser("Anu")}>SignIn</button>
      ) : (
        <button onClick={() => setUser(null)}>SignOut</button>
      )}
    </p>
  );
};

interface Todo {
  id: number;
  title: string;
  done: boolean;
}

const TodoCount = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const last = todos.at(-1)?.title; // ?. from Part 6: undefined when the list is empty

  const add = (): void => {
    const next = todos.length + 1;
    setTodos([...todos, { id: next, title: `Todo ${next}`, done: false }]);
  };

  return (
    <p>
      Todos: {todos.length}
      {last ? `(last: ${last})` : ""} <button onClick={add}>Add Todo</button>
    </p>
  );
};

// ============================================================
// 8. The demo: renders every component above
// Section is a small wrapper with a title (children: ReactNode, Part 1).
// ============================================================
interface SectionProps {
  title: string;
  children: ReactNode;
}

const Section = ({ title, children }: SectionProps) => (
  <section style={{ border: "1px solid gray", margin: 12, padding: 12 }}>
    <h3>{title}</h3>
    {children}
  </section>
);

const StateEvents = () => (
  <div>
    <h2>Part 2: state, refs and events</h2>
    {/* This is valid but nested form is prefferable to use multiple children
    <Section title="1. useState infers the type" children={<Counter />} /> */}
    <Section title="1. useState infers the type">
      <Counter />
    </Section>

    <Section title="2. useState<T>: say the type when it cannot be inferred">
      <StatusToggle />
      <Login />
      <TodoCount />
    </Section>
  </div>
);
export default StateEvents;
