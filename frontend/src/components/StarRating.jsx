import { Star } from "lucide-react";

// Read-only star display, 1 to 5. The signature "ink mark" moment.
export function StarRating({ value, size = 16 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          strokeWidth={1.5}
          className={n <= value ? "fill-accent text-accent" : "text-ink-muted/40"}
        />
      ))}
    </span>
  );
}

// Interactive star input for the form.
export function StarInput({ value, onChange }) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
          className="rounded p-0.5 transition-transform ease hover:scale-110"
        >
          <Star
            size={24}
            strokeWidth={1.5}
            className={n <= value ? "fill-accent text-accent" : "text-ink-muted/40"}
          />
        </button>
      ))}
    </div>
  );
}
