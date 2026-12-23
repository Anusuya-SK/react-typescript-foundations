import type { Filter } from "./types";

interface FilterBarProps {
  current: Filter;
  onChange: (filter: Filter) => void;
}

const FILTERS: Filter[] = ["all", "active", "done"];

// Record<Filter, string>: every filter MUST have a label.
// Add a new Filter 'later' and TypeScript shows an error here until you add its label.
const LABELS: Record<Filter, string> = {
  all: "All",
  active: "Active",
  done: "Done",
};

function FilterBar({ current, onChange }: FilterBarProps) {
  return (
    <div>
      {FILTERS.map((f) => (
        <button
          key={f}
          disabled={f === current}
          onClick={() => onChange(f)}
          aria-pressed={f === current}
        >
          {LABELS[f]}
        </button>
      ))}
    </div>
  );
}

export default FilterBar;
