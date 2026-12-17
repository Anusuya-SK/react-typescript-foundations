// ============================================================
// REACT + TYPESCRIPT, PART 2: state, refs and events
// Already know useState, useRef and onChange. This part is about
// how TypeScript describes them:
//   state  -> inferred from the first value, or set with useState<T>
//   events -> ChangeEvent<...>, FormEvent<...>, MouseEvent<...>
//   refs   -> useRef<HTMLInputElement>(null) and the "maybe null" rule
// ============================================================
import { useRef, useState } from "react";
import type {
  ChangeEvent,
  SubmitEvent,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
} from "react";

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
// 4. Events and a DOM ref: a controlled form
// A handler you write as a separate function has no context, so you
// type its event yourself: ChangeEvent<HTMLInputElement>.
// A handler written inline, onChange={(e) => ...}, gets its event type
// for you, so you write nothing.
//   ChangeEvent<HTMLInputElement>  -> e.target.value is a string
//   FormEvent<HTMLFormElement>     -> e.preventDefault()
//   MouseEvent<HTMLButtonElement>  -> e.currentTarget is the button
//   KeyboardEvent<HTMLInputElement> -> e.key
// useRef<HTMLInputElement>(null) starts as null until React attaches
// the input, so current is "HTMLInputElement | null": use ?. before
// calling a method on it.
// ============================================================
const NameForm = () => {
  const [name, setName] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null); // makes a box with one slot called current. It starts as null, because no input exists yet.

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setName(e.target.value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Escape") setName("");
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>): void => {
    e.preventDefault(); // stop the browser from reloading the page
    if (name.trim() === "") return;
    setAdded([...added, name.trim()]);
    setName("");
    inputRef.current?.focus(); // After the user presses Add, the cursor jumps back into the input and you can type the next name straight away.
  };

  const handleClear = (e: MouseEvent<HTMLButtonElement>): void => {
    console.log(`Clicked: ${e.currentTarget.textContent}`);
    setAdded([]);
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        ref={inputRef} // tells React to put the real input element into inputRef.current once the page is drawn. If the input is removed from the page, React sets it back to null.
        // Without Ref need to click the input again and again for each. Now automatically focus and can type staright away.
        value={name}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Type a name"
      />{" "}
      <button type="submit">Add</button>{" "}
      <button type="button" onClick={handleClear}>
        Clear
      </button>
      <p>Typing: {name === "" ? "(nothing)" : name}</p>
      <p>Added: {added.length === 0 ? "(none)" : added.join(", ")}</p>
    </form>
  );
};

// ============================================================
// 5. useRef for a value that does not re-render
// useRef(0) is a box holding a number. Changing clicks.current does NOT
// re-render the component, which is why it suits counters and timer ids
// that the screen does not show. (State is for what the screen shows.)
// ============================================================
const ClickLogger = () => {
  const clicks = useRef(0);

  return (
    <button
      onClick={() => {
        clicks.current += 1;
        console.log(`Clicked so far: ${clicks.current}`);
      }}
    >
      Log a click (see the console)
    </button>
  );
};

// ============================================================
// 6. Handler props: pass the setter down
// Part 1's callback props, with state. SearchBox calls onSearch with a
// string, and the parent passes setLastSearch straight in, because a
// state setter already fits (text: string) => void.
// ============================================================
interface SearchBoxProps {
  onSearch: (text: string) => void;
}

const SearchBox = ({ onSearch }: SearchBoxProps) => {
  const [text, setText] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault(); // e is a FormEvent, inferred
        onSearch(text);
      }}
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)} // e is a ChangeEvent, inferred
        placeholder="Search"
      />{" "}
      <button type="submit">Search</button>
    </form>
  );
};

const SearchDemo = () => {
  const [lastSearch, setLastSearch] = useState<string | null>(null);

  return (
    <>
      <SearchBox onSearch={setLastSearch} />
      <p>Last search: {lastSearch ?? "(none yet)"}</p>
    </>
  );
};

// ============================================================
// 7. Object state and Partial
// Update one field without writing every field: Partial<Profile> from
// Part 5. The updater (p) => ({ ...p, ...changes }) builds a new object.
// ============================================================
interface Profile {
  name: string;
  age: number;
  city: string;
}

const ProfileCard = () => {
  const [profile, setProfile] = useState<Profile>({
    name: "Anu",
    age: 25,
    city: "Chennai",
  });

  const update = (changes: Partial<Profile>): void => {
    // (p) => ... is the updater form: React calls your function with the latest state as p. ...p → { name: "Anu", age: 26, city: "Chennai" }
    // ...changes  → { city: "Delhi" } - The second spread overwrites matching keys, so the result is: { name: "Anu", age: 26, city: "Delhi" }
    // The ( ... ) around { ... }: An arrow function body that starts with { is read as a code block.
    // Wrapping it in parentheses tells JavaScript it's an object being returned.
    setProfile((p) => ({ ...p, ...changes }));
  };

  return (
    <div>
      <p>
        {profile.name}, {profile.age}, {profile.city}
      </p>
      <button onClick={() => update({ age: profile.age + 1 })}>Birthday</button>{" "}
      <button onClick={() => update({ city: "Delhi" })}>Move to Delhi</button>{" "}
      <button onClick={() => update({ name: "Ravi", city: "Mumbai" })}>
        Switch Person
      </button>{" "}
    </div>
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

    <Section title="3. Events and a DOM ref">
      <NameForm />
    </Section>

    <Section title="4. A ref that does not re-render">
      <ClickLogger />
    </Section>

    <Section title="5. Handler props: pass the setter">
      <SearchDemo />
    </Section>

    <Section title="6. Object state and Partial">
      <ProfileCard />
    </Section>
  </div>
);
export default StateEvents;

// ============================================================
// 9. Break it on purpose (type errors)
// Uncomment ONE line at a time, read the message in VS Code or in
// `npx tsc -b`, paste it after error:, then comment the line out again.
// (Also see a "never read" message for the unused name: ignore it.)
// ============================================================
// const bad1: Status = "paused";                                              // error: Type '"paused"' is not assignable to type 'Status'. (TS2322)
// const bad2 = useState<Status>("idle")[1]("paused");                         // error: Argument of type '"paused"' is not assignable to parameter of type 'SetStateAction<Status>'. (TS2345)
// const bad3 = useState([])[1](["a"]);                                        // error: Type 'string' is not assignable to type 'never'. (TS2322)
// const bad4 = useRef<HTMLInputElement>(null).current.focus();                // error: Object is possibly 'null'. (TS2531)
// const bad5 = <input onChange={(e: ChangeEvent<HTMLTextAreaElement>) => console.log(e)} />;   // error: Type '(e: ChangeEvent<HTMLTextAreaElement>) => void' is not assignable to type 'ChangeEventHandler<HTMLInputElement, HTMLInputElement>'. (TS2322)
// const bad6 = (e: SubmitEvent<HTMLFormElement>) => e.submitter.click();      // error: 'e.submitter' is possibly 'null'. (TS18047)
// const bad7 = <SearchBox onSearch={(text: number) => console.log(text)} />;  // error: Type '(text: number) => void' is not assignable to type '(text: string) => void'. (TS2322)
// const bad8: Partial<Profile> = { nmae: "x" };                               // error: Object literal may only specify known properties, and 'nmae' does not exist in type 'Partial<Profile>'. (TS2353)

// ============================================================
// 10. What you should see
// Page on load, top to bottom:
//   1. Count: 0                      [+1] [+2 (updater twice)] [Reset]
//   2. Status: idle                  [Start] [Finish] [Reset]
//      Not signed in                 [Sign in]
//      Todos: 0                      [Add todo]
//   3. [Type a name] [Add] [Clear]
//      Typing: (nothing)
//      Added: (none)
//   4. [Log a click (see the console)]
//   5. [Search] [Search]            Last search: (none yet)
//   6. Anu, 25, Chennai              [Birthday] [Move to Delhi] [Switch person]
//
// Try these, in order, and compare:
//   +1                  -> Count: 1
//   +2 (updater twice)  -> Count: 3        (the updater form sees the latest value)
//   Start / Finish      -> Status: loading / Status: done
//   Sign in / Sign out  -> Signed in as Anu / Not signed in
//   Add todo, twice     -> Todos: 2 (last: Todo 2)
//   type Anu, Enter     -> Typing: (nothing), Added: Anu, and the cursor is back in the input
//   type Ravi, Enter    -> Added: Anu, Ravi
//   type xyz, Escape    -> Typing: (nothing)
//   Clear               -> Added: (none), cursor back in the input
//   Enter on blank text -> nothing is added
//   search hooks, Enter -> Last search: hooks
//   Birthday            -> Anu, 26, Chennai
//   Move to Delhi       -> Anu, 26, Delhi
//   Switch person       -> Ravi, 26, Mumbai
//
// Browser console (F12), after you click Clear and then "Log a click" 3 times:
//   Clicked: Clear
//   Clicks so far: 1
//   Clicks so far: 2
//   Clicks so far: 3
// ============================================================
