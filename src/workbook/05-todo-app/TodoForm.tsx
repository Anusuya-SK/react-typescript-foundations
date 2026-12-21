import { useRef, useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";

// 1. Props: the form does not know about the list.
// It only tells its parent "add this title".
interface TodoFormProps {
  onAdd: (title: string) => void;
}

function TodoForm({ onAdd }: TodoFormProps) {
  // 2. The text being typed belongs to the form, so it lives here
  const [title, setTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  // 3. Submit works for the Add button and for the Enter key
  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed === "") return; // ignore empty titles
    onAdd(trimmed);
    setTitle("");
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        value={title}
        onChange={handleChange}
        placeholder="What needs doing?"
      />{" "}
      <button type="submit">Add</button>
    </form>
  );
}

export default TodoForm;
