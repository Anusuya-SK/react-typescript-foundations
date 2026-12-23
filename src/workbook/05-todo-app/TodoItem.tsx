import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import type { Todo } from "./types";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, title: string) => void;
}

function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  // Whether this row is being edited, and the text typed so far.
  // Both belong to this row only, so they live here and not in the parent.
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);

  // When edit mode opens, put the cursor in the box and select the text
  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEdit = () => {
    setDraft(todo.title); // always start from the saved title
    setEditing(true);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setDraft(e.target.value);
  };

  // e.key is a string like "Enter" or "Escape"
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") cancel();
  };

  const save = () => {
    const trimmed = draft.trim();
    if (trimmed !== "") onEdit(todo.id, trimmed); // an empty title keeps the old one
    setEditing(false);
  };

  const cancel = () => {
    setEditing(false);
  };

  if (editing) {
    return (
      <li>
        <input
          ref={inputRef}
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label="Edit title"
        />{" "}
        <button onClick={save}>Save</button>{" "}
        <button onClick={cancel}>Cancel</button>
      </li>
    );
  }

  return (
    <li>
      <label>
        <input
          type="checkbox"
          checked={todo.done}
          onChange={() => onToggle(todo.id)}
        />{" "}
        <span style={{ textDecoration: todo.done ? "line-through" : "none" }}>
          {todo.title}
        </span>
      </label>{" "}
      <button onClick={startEdit} aria-label={`Edit ${todo.title}`}>
        Edit
      </button>{" "}
      <button
        onClick={() => onDelete(todo.id)}
        aria-label={`Delete ${todo.title}`}
      >
        Delete
      </button>
    </li>
  );
}

export default TodoItem;
