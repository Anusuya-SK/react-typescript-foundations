// Part 4: Effects and fetch
// Run it: open the "4. Effects and fetch" tab in the app. It needs internet,
// because it loads sample users from https://jsonplaceholder.typicode.com
import { useEffect, useState, type ReactNode } from "react";

// =====================================================================
// 1. Plain React first (no TypeScript)
// =====================================================================
// useEffect runs code AFTER the component is drawn. Use it for things outside
// React: timers, subscriptions, network requests.
//
//   useEffect(() => {
//     const id = setInterval(tick, 1000);   // do something
//     return () => clearInterval(id);       // cleanup: undo it
//   }, []);                                 // dependency list
//
// The dependency list decides when it runs:
//   []        once, after the first draw
//   [id]      after the first draw, and again whenever id changes
//   (nothing) after every draw (rarely what you want)
//
// Fetching data in plain React:
//
//   useEffect(() => {
//     fetch(url)
//       .then((res) => res.json())
//       .then((data) => setUsers(data));
//   }, [url]);
//
// Plain JS has no idea what `data` looks like, and nothing tells you to handle
// "still loading" or "failed". TypeScript helps with both.

// =====================================================================
// 2. An effect with cleanup: a clock
// =====================================================================
const Clock = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    console.log("clock started");
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearInterval(id);
      console.log("clock stopped");
    };
  }, []);

  return <p>Time: {now.toLocaleTimeString()}</p>;
};

const ClockDemo = () => {
  const [show, setShow] = useState(true);

  return (
    <div>
      <button onClick={() => setShow((s) => !s)}>
        {show ? "Hide" : "Show"} clock
      </button>
      {show && <Clock />}
    </div>
  );
};

// =====================================================================
// 3. Typing the data that comes back
// =====================================================================
interface User {
  id: number;
  name: string;
  email: string;
}

const API = "https://jsonplaceholder.typicode.com";

// =====================================================================
// 4. The fetch state as a discriminated union
// =====================================================================
// A request is in exactly one of three situations. `status` tells which one,
// and each situation carries only the data that makes sense for it.

type Loaded<T> =
  | { status: "error"; message: string }
  | { status: "success"; data: T };

type FetchState<T> = { status: "loading" } | Loaded<T>;

// =====================================================================
// 5. A generic hook: useFetch<T>
// =====================================================================
// We remember which url a result belongs to. If the url has changed and the
// new result has not arrived yet, we answer "loading" instead of showing the
// old data.
interface Settled<T> {
  url: string;
  result: Loaded<T>;
}
// const useFetch = <T>(url: string): FetchState<T> wont work in jsx.
// `<T extends unknown>`) stops `.tsx` from reading it as a JSX tag. So used as function
function useFetch<T>(url: string): FetchState<T> {
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    // AbortController lets us cancel the request when the url changes
    // or the component goes away.
    const controller = new AbortController(); //new cancel button is created
    // The effect function itself cannot be async, so we write one inside.
    const load = async () => {
      try {
        const res = await fetch(url, { signal: controller.signal });
        // fetch does NOT throw on 404 or 500, so check res.ok yourself
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        // res.json() is typed `any`: "as T" is a promise from you, not a check
        const data = (await res.json()) as T;
        setSettled({ url, result: { status: "success", data } });
      } catch (err) {
        if (controller.signal.aborted) return; // we cancelled it: ignore
        // `err` is `unknown`, so check what it is before using it
        const message = err instanceof Error ? err.message : "Unknown error";
        setSettled({ url, result: { status: "error", message } });
      }
    };

    void load(); // without void, linter: did you forget await. void changes nothing at runtime.
    return () => controller.abort(); // "abort LATER when URL changes"
  }, [url]);

  if (settled === null || settled.url !== url) return { status: "loading" };
  return settled.result;
}

// ***Order of events (url changes while a call is in flight)***
// Effect run #1: a new cancel button is created (controller1), void load() starts, and the call to /todos/1 is wired to it 'controller.signal'
// The url changes to /todos/2 before the shop answers
// React runs the cleanup: controller1.abort() presses the button
// The wired call to /todos/1 is hung up, and fetch throws a burnt note
// In catch: controller1.signal.aborted is true, so it returns quietly
// Effect run #2: a new button (controller2) and a new call to /todos/2
// That call finishes normally and writes the result on the notepad

// =====================================================================
// 6. Using it: narrowing on `status`
// =====================================================================
const UserList = () => {
  const state = useFetch<User[]>(`${API}/users`);

  switch (state.status) {
    case "loading":
      return <p>Loading users...</p>;
    case "error":
      return <p role="alert">Could not load users: {state.message}</p>;
    case "success":
      // Only here does TypeScript know that `state.data` exists
      return (
        <ul>
          {state.data.map((u) => (
            <li key={u.id}>
              {u.name} ({u.email})
            </li>
          ))}
        </ul>
      );
  }
};

// =====================================================================
// 7. When the dependency changes, it fetches again
// =====================================================================
const USER_IDS = [1, 2, 3, 99] as const; // 99 does not exist: it gives a 404

const UserDetail = () => {
  const [id, setId] = useState<number>(1);
  const state = useFetch<User>(`${API}/users/${id}`);

  return (
    <div>
      <p>
        {USER_IDS.map((n) => (
          <button key={n} onClick={() => setId(n)} disabled={n === id}>
            User {n}
          </button>
        ))}
      </p>
      {state.status === "loading" && <p>Loading user {id}...</p>}
      {state.status === "error" && (
        <p role="alert">
          Could not load user {id}: {state.message}
        </p>
      )}
      {state.status === "success" && (
        <p>
          {state.data.name}, {state.data.email}
        </p>
      )}
    </div>
  );
};

// =====================================================================
// 8. The page
// =====================================================================
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section
      style={{
        border: "1px solid #8884",
        borderRadius: 8,
        padding: 12,
        margin: "12px 0",
      }}
    >
      <h3>{title}</h3>
      {children}
    </section>
  );
}

const EffectsFetch = () => {
  return (
    <div>
      <h2>Part 4: Effects and fetch</h2>
      <Section title="1. Effect with cleanup (clock)">
        <ClockDemo />
      </Section>
      <Section title="2. useFetch<User[]>: all users">
        <UserList />
      </Section>
      <Section title="3. useFetch<User>: refetch when the id changes">
        <UserDetail />
      </Section>
    </div>
  );
};

export default EffectsFetch;

// =====================================================================
// 9. Break it on purpose
// =====================================================================
// Uncomment ONE line at a time and read the error. Comment it again after.
//
// const bad1: FetchState<User[]> = { status: "success" };  // error: Property 'data' is missing in type '{ status: "success"; }' but required in type '{ status: "success"; data: User[]; }'. (TS2322)
// const bad2: FetchState<User[]> = { status: "loading", data: [] };  // error: Object literal may only specify known properties, and 'data' does not exist in type '{ status: "loading"; }'. (TS2353)
// const bad3 = (s: FetchState<User[]>) => s.data;  // error: Property 'data' does not exist on type 'FetchState<User[]>'. (TS2339)
// const bad4 = useEffect(async () => { await fetch(API); }, []);  // error: Argument of type '() => Promise<void>' is not assignable to parameter of type 'EffectCallback'. (TS2345)
// const bad5: User = { id: "1", name: "Anu", email: "a@b.c" };  // error: Type 'string' is not assignable to type 'number'. (TS2322)
// const bad6 = useFetch<User[]>(42);  // error: Argument of type 'number' is not assignable to parameter of type 'string'. (TS2345)
// const bad7 = (s: FetchState<User[]>) => { if (s.status === "done") return 1; };  // error: This comparison appears to be unintentional because the types '"error" | "loading" | "success"' and '"done"' have no overlap. (TS2367)
// const bad8 = () => { try { JSON.parse("x"); } catch (err) { return err.message; } };  // error: 'err' is of type 'unknown'. (TS18046)

// =====================================================================
// 10. Expected output
// =====================================================================
// Section 1: "Time: 5:30:01 PM" ticking every second. Hide clock removes it.
//   Console: "Clock started". After Hide: "Clock stopped".
//   In development, each time the clock appears you see "started, stopped,
//   started". That is React's StrictMode running every effect twice to catch
//   a missing cleanup. It does not happen in a production build.
// Section 2: "Loading users..." for a moment, then a list of 10 names with emails.
//   Switch off your internet and reload: "Could not load users: Failed to fetch".
// Section 3: User 1 loads. User 2 and 3 load when clicked. "User 99" shows
//   "Could not load user 99: HTTP 404". Click quickly between users: the page
//   always ends up showing the last one you clicked.
