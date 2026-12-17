// ============================================================
// REACT + TYPESCRIPT, PART 1: typing props
// A component is a function. Its props are the ONE object it receives,
// so typing props is the object types you already know (Part 2),
// plus unions (Part 3) and callback types (Part 4).
// ============================================================

import type { PropsWithChildren, ReactNode } from "react";

// ============================================================
// 1. Plain React (no TypeScript)
// Nothing describes the props, so nothing checks them:
//
//   function Greeting({ name }) { return <p>Hello, {name}</p>; }
//
//   <Greeting />             // Hello,         (no warning)
//   <Greeting name={42} />   // Hello, 42      (no warning)
//   <Greeting nmae="Anu" />  // Hello,         (typo, no warning)
//
// In a .tsx file the same untyped function is an error (see bad7).
// ============================================================

// ============================================================
// 2. Props with an interface
// Describe the props object, then put that type after the destructuring.
// Pattern: ({ name }: GreetingProps)
// Gotcha: write ({ name }: GreetingProps), NOT ({ name: GreetingProps }).
// After a colon inside { }, you are RENAMING the variable, not typing it.
// The return type is inferred (JSX), so you do not write it.
// ============================================================
interface GreetingProps {
  name: string;
}
const Greeting = ({ name }: GreetingProps) => <p>Hello, {name}</p>;

// ============================================================
// 3. Optional prop and default value
// ? means the caller may leave it out (the value is string | undefined).
// A default in the destructuring removes the undefined inside.
// Optional is NOT the same as null: greeting={null} is an error (bad8).
// ============================================================
interface WelcomeProps {
  name: string;
  greeting?: string;
}

const Welcome = ({ name, greeting = "Welcome" }: WelcomeProps) => (
  <p>
    {greeting}, {name}
  </p>
);

// ============================================================
// 4. A union of literals as a prop, and a callback prop
// variant can only be one of two exact strings (Part 3).
// onClick: () => void is a function that takes nothing and returns
// nothing useful (Part 2, void).
// ============================================================
type Varient = "Primary" | "Secondary";

interface ButtonProps {
  label: string;
  varient?: Varient;
  onClick: () => void;
}

const Button = ({ label, varient = "Primary", onClick }: ButtonProps) => (
  <button
    onClick={onClick}
    style={{ fontWeight: varient === "Primary" ? "bold" : "normal" }}
  >
    {label} ({varient})
  </button>
);

// ============================================================
// 5. Object and array props
// Name the object's shape once and reuse it. ?? gives the optional
// inStock a default (Part 6).
// ============================================================
interface Product {
  id: number;
  name: string;
  price: number;
  tags: string[];
  inStock?: boolean;
}

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => (
  <p>
    {product.name}, {product.price}, [{product.tags.join(", ")}]{" "}
    {(product.inStock ?? true) ? "In Stock" : "Out of Stock"}
  </p>
);

// ============================================================
// 6. A callback that takes a parameter
// onSelect: (id: number) => void means the child calls onSelect with a
// number, and the parent's function must accept a number.
// ============================================================
interface ProductRowProps {
  product: Product;
  onSelect: (id: number) => void;
}
const ProductRow = ({ product, onSelect }: ProductRowProps) => (
  <p>
    {product.name} <button onClick={() => onSelect(product.id)}>Select</button>
  </p>
);

// ============================================================
// 7. children
// Whatever you put between <Card> and </Card> arrives as children.
// ReactNode covers everything React can render: text, numbers, JSX,
// arrays of those, null and undefined. Prefer it over a narrower type.
// ============================================================
interface CardProps {
  title: string;
  children: ReactNode;
}
const Card = ({ title, children }: CardProps) => (
  <section style={{ border: "1px solid gray", padding: 12, margin: 12 }}>
    <h3>{title}</h3>
    {children}
  </section>
);

// The same idea with a helper: PropsWithChildren<T> adds children to T.
// (It makes children optional, so a bare <Panel title="x" /> is allowed.)
const Panel = ({ title, children }: PropsWithChildren<{ title: string }>) => (
  <p>
    <strong>{title}</strong> {children}
  </p>
);

// ============================================================
// 8. The demo: renders every component above
// handleSelect has the exact shape that onSelect asks for.
// ============================================================
const handleSelect = (id: number): void => {
  console.log(`selcted product ${id}`);
};
const pen: Product = {
  id: 1,
  name: "Pen",
  price: 5,
  tags: ["tools", "office"],
};
const apple: Product = {
  id: 2,
  name: "Apple",
  price: 3,
  tags: ["food"],
  inStock: false,
};

const Props = () => (
  <div>
    <h2>Part 1: Typing props</h2>

    <Card title="1. Required prop">
      <Greeting name="Anu" />
    </Card>

    <Card title="2. Optional prop and default">
      <Welcome name="Anu" />
      <Welcome name="Ravi" greeting="Hi" />
    </Card>

    <Card title="3. Union prop and callback">
      <Button label="Save" onClick={() => console.log("Save clicked")} />{" "}
      <Button
        label="Cancel"
        varient="Secondary"
        onClick={() => console.log("Cancel clicked")}
      />
    </Card>

    <Card title="4. Object and array props">
      <ProductCard product={pen} />
      <ProductCard product={apple} />
    </Card>

    <Card title="5. Callback with a parameter">
      <ProductRow product={pen} onSelect={handleSelect} />
      <ProductRow product={apple} onSelect={handleSelect} />
    </Card>

    <Card title="6. children">
      Plain text is a valid child.
      <Panel title="Panel">uses PropsWithChildren</Panel>
    </Card>
  </div>
);

export default Props;

// ============================================================
// 9. Break it on purpose (type errors)
// Uncomment ONE line at a time, read the message in VS Code or in
// `npx tsc -b`, paste it after error:, then comment the line out again.
// ============================================================
// const bad1 = <Greeting />;                                     // error: Property 'name' is missing in type '{}' but required in type 'GreetingProps'. (TS2741)
// const bad2 = <Greeting name={42} />;                           // error: Type 'number' is not assignable to type 'string'. (TS2322)
// const bad3 = <Button label="Save" variant="danger" onClick={() => {}} />;   // error: Type '"danger"' is not assignable to type 'Variant | undefined'. (TS2322)
// const bad4 = <Greeting name="Anu" age={25} />;                 // error: Property 'age' does not exist on type 'IntrinsicAttributes & GreetingProps'. (TS2322)
// const bad5 = <ProductRow product={pen} onSelect={(id: string) => console.log(id)} />;   // error: Type '(id: string) => void' is not assignable to type '(id: number) => void'. (TS2322)
// const bad6 = <Card title="No children" />;                     // error: Property 'children' is missing in type '{ title: string; }' but required in type 'CardProps'. (TS2741)
// const NoTypes = ({ name }) => <p>{name}</p>;                   // bad7, error: Binding element 'name' implicitly has an 'any' type. (TS7031)
// const bad8 = <Welcome name="Anu" greeting={null} />;           // error: Type 'null' is not assignable to type 'string | undefined'. (TS2322)

// ============================================================
// 10. What you should see
// In the browser (npm run dev), top to bottom:
//   Part 1: typing props
//   1. Required prop            -> Hello, Anu
//   2. Optional prop and default -> Welcome, Anu / Hi, Ravi
//   3. Union prop and callback  -> two buttons: "Save (primary)" in bold,
//                                  "Cancel (secondary)" in normal weight
//   4. Object and array props   -> Pen: 5 [tools, office] In stock
//                                  Apple: 3 [food] Out of stock
//   5. Callback with a parameter -> Pen [Select]   Apple [Select]
//   6. children                 -> Plain text is a valid child.
//                                  Panel: uses PropsWithChildren
//
// In the browser console (F12), after clicking the buttons in order:
//   Save clicked
//   Cancel clicked
//   Selected product 1
//   Selected product 2
// ============================================================
