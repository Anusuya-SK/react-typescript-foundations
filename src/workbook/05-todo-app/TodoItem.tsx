import type { Todo } from "./types";

interface TodoItemProps {
  todo: Todo;
}

function TodoItem({ todo }: TodoItemProps) {
  return (
    <li>
      {todo.done ? "[x]" : "[ ]"} {todo.title}
    </li>
  );
}

export default TodoItem;
