// Part 3: Lists, forms and conditional rendering
// Run it: open the "3. Lists and forms" tab in the app.
import { useState } from "react";
import type { ReactNode, SubmitEvent, ChangeEvent } from "react";

// =====================================================================
// 1. Plain React first (no TypeScript)
// =====================================================================
// A list is an array turned into elements with .map(). Every item needs a
// key so React can tell the items apart when the list changes.
//
//   function Fruits({ fruits }) {
//     return (
//       <ul>
//         {fruits.map((f) => <li key={f.id}>{f.name}</li>)}
//       </ul>
//     );
//   }
//
// A controlled input shows the value from state and updates state on change:
//
//   <input value={name} onChange={(e) => setName(e.target.value)} />
//
// Conditional rendering uses &&, a ternary, or returning null:
//
//   {items.length > 0 && <p>{items.length} items</p>}
//   {isLoggedIn ? <Welcome /> : <Login />}
//
// Plain JS accepts any shape of data. Now TypeScript checks every one of them.

// =====================================================================
// 2. Typing list data
// =====================================================================
interface Fruit {
  id: number;
  name: string;
  inStock: boolean;
}

const INITIAL_FRUITS: Fruit[] = [
  { id: 1, name: "Apple", inStock: true },
  { id: 2, name: "Banana", inStock: false },
  { id: 3, name: "Cherry", inStock: true },
];

// =====================================================================
// 3. A row component: the item goes in, events come out
// =====================================================================
interface FruitRowProps {
  fruit: Fruit;
  onToggle: (id: number) => void;
  onRemove: (id: number) => void;
}

const FruitRow = ({ fruit, onToggle, onRemove }: FruitRowProps) => {
  return (
    <li style={{ listStyle: "none" }}>
      {fruit.name} - {fruit.inStock ? "In Stock" : "Sold Out"}{" "}
      <button onClick={() => onToggle(fruit.id)}>Toggle</button>{" "}
      <button onClick={() => onRemove(fruit.id)}>Remove</button>
    </li>
  );
};

// =====================================================================
// 4. The list: map with a key, filter to search, conditional rendering
// =====================================================================
const FruitList = () => {
  const [fruits, setFruits] = useState(INITIAL_FRUITS); // inferred: Fruit[]
  const [newName, setNewName] = useState("");
  const [query, setQuery] = useState("");

  const toggle = (id: number) => {
    setFruits((prev) =>
      prev.map((f) => (f.id === id ? { ...f, inStock: !f.inStock } : f)),
    );
  };

  const remove = (id: number) => {
    setFruits((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAdd = (e: SubmitEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const name = newName.trim();
    if (name === "") return;
    // fruits.map((f) => f.id)             // [1, 2, 3]       take just the ids
    // ...[1, 2, 3]                        // 1, 2, 3         spread into separate arguments
    // Math.max(0, 1, 2, 3)                // 3               biggest value
    // 3 + 1                               // 4               nextId
    const nextId = Math.max(0, ...fruits.map((f) => f.id)) + 1;
    setFruits((prev) => [...prev, { id: nextId, name, inStock: true }]);
    setNewName("");
  };

  const visible = fruits.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase()),
  );

  const soldOut = fruits.filter((f) => !f.inStock).length;

  return (
    <div>
      <input
        placeholder="Search fruits"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {/* Ternary: one thing or the other */}
      {visible.length === 0 ? (
        <p>No Fruits Added</p>
      ) : (
        <ul>
          {visible.map((f) => (
            <FruitRow
              key={f.id}
              fruit={f}
              onToggle={toggle}
              onRemove={remove}
            />
          ))}
        </ul>
      )}

      {/* &&: show something or nothing. Keep the left side a real boolean. */}
      {soldOut > 0 && <p>Sold Out:{soldOut}</p>}
      {/* Careful: {soldOut && <p>...</p>} would print a 0 on the page. */}

      <form onSubmit={handleAdd}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New fruit"
        />{" "}
        <button type="submit">Add</button>
      </form>
    </div>
  );
};

// =====================================================================
// 5. A typed form: one object for all fields
// =====================================================================
type Role = "student" | "developer" | "other";
const ROLES: readonly Role[] = ["student", "developer", "other"];

interface SignupValues {
  name: string;
  email: string;
  role: string;
  agree: boolean;
}

// Errors: some of the fields, each with a message
// Record<Keys, string> - This builds an object type where every key in Keys has the type string.
type Errors = Partial<Record<keyof SignupValues, string>>;

const EMPTY: SignupValues = {
  name: "",
  email: "",
  role: "student",
  agree: false,
};

// A type guard: a select gives a plain string, this proves it is a Role
const isRole = (value: string): value is Role => {
  return (ROLES as readonly string[]).includes(value);
};

// One generic helper keeps every field type-safe:
// the value must match the type of the field named by `key`
const updateField = <K extends keyof SignupValues>(
  values: SignupValues,
  key: K,
  value: SignupValues[K],
): SignupValues => {
  return { ...values, [key]: value };
};

const validate = (v: SignupValues): Errors => {
  const errors: Errors = {};
  if (v.name.trim() === "") errors.name = "Name is required";
  if (!v.email.includes("@")) errors.email = "Enter a valid email";
  if (!v.agree) errors.agree = "Please accept the terms";
  return errors;
};

const SignupForm = () => {
  const [values, setValues] = useState<SignupValues>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState<SignupValues | null>(null);

  const setField = <K extends keyof SignupValues>(
    key: K,
    value: SignupValues[K],
  ) => {
    setValues((prev) => updateField(prev, key, value));
  };

  // A handler written as a named function needs the event type written out
  const handleEmail = (e: ChangeEvent<HTMLInputElement>) => {
    setField("email", e.target.value);
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      setSubmitted(values);
      setValues(EMPTY);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <p>
        <label>
          Name: {/* An inline handler gets its event type for free */}
          <input
            value={values.name}
            onChange={(e) => setField("name", e.target.value)}
          />
        </label>
        {errors.name && <span role="alert">{errors.name}</span>}
      </p>

      <p>
        <label>
          Email: <input value={values.email} onChange={handleEmail} />
        </label>
        {errors.email && <span role="alert"> {errors.email}</span>}
      </p>

      <p>
        <label>
          Role: {/* An inline handler gets its event type for free */}
          <select
            value={values.role}
            onChange={(e) => {
              if (isRole(e.target.value)) setField("role", e.target.value);
            }}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
      </p>

      <p>
        <label>
          {/* A checkbox uses .checked (a boolean), not .value */}
          <input
            type="checkbox"
            checked={values.agree}
            onChange={(e) => setField("agree", e.target.checked)}
          />{" "}
          I accept the terms
        </label>
        {errors.agree && <span role="alert"> {errors.agree}</span>}
      </p>

      <button type="submit">Sign up</button>

      {submitted ? (
        <p>
          Thanks, {submitted.name} ({submitted.role})
        </p>
      ) : null}
    </form>
  );
};

// =====================================================================
// 6. The page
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

function ListForms() {
  return (
    <div>
      <h2>Part 3: Lists, forms and conditional rendering</h2>
      <Section title="1. List with keys, search and an empty state">
        <FruitList />
      </Section>

      <Section title="2. Typed signup form">
        <SignupForm />
      </Section>
    </div>
  );
}

export default ListForms;

// =====================================================================
// 7. Break it on purpose
// =====================================================================
// Uncomment ONE line at a time and read the error. Comment it again after.
// (Put the line anywhere at the top level of this file, for example here.)
//
// const bad1: Fruit = { id: 1, name: "Apple" };  // error: Property 'inStock' is missing in type '{ id: number; name: string; }' but required in type 'Fruit'. (TS2741)
// const bad2 = <FruitRow fruit={INITIAL_FRUITS[0]} onToggle={() => {}} />;  // error: Property 'onRemove' is missing in type '{ fruit: Fruit; onToggle: () => void; }' but required in type 'FruitRowProps'. (TS2741)
// const bad3 = INITIAL_FRUITS.map((f) => <li key={f}>{f.name}</li>);  // error: Type 'Fruit' is not assignable to type 'Key | null | undefined'. (TS2322)
// const bad4 = updateField(EMPTY, "role", "admin");  // error: Argument of type '"admin"' is not assignable to parameter of type 'Role'. (TS2345)
// const bad5 = updateField(EMPTY, "agree", "yes");  // error: Argument of type 'string' is not assignable to parameter of type 'boolean'. (TS2345)
// const bad6: Role = "teacher" as string;  // error: Type 'string' is not assignable to type 'Role'. (TS2322)
// const bad7: Errors = { email: 42 };  // error: Type 'number' is not assignable to type 'string'. (TS2322)
// const bad8 = <p>{{ id: 1 }}</p>;  // error: Object literal may only specify known properties, and 'id' does not exist in type 'Iterable<ReactNode> | Promise<AwaitedReactNode> | ...'. (TS2353)

// =====================================================================
// 8. Expected output
// =====================================================================
// Section 1: Apple, Banana, Cherry rows, "Sold out: 1".
//   Toggle flips in stock / sold out. Remove deletes the row.
//   Typing "an" in Search shows only Banana. "zzz" shows "No fruits found".
//   Add "Mango" adds a row and clears the box.
// Section 2: press Sign up with nothing filled in and three messages appear
//   (Name, Email, terms). Fill everything in and you get
//   "Thanks, <name> (<role>)", and the form resets.
