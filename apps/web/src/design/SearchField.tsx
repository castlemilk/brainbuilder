// Adapted from Gamma Search field. Source and usage notes: docs/design-system/gamma-search-field.json.
import { useId, useRef, useState, type RefObject, type InputHTMLAttributes } from "react";
import { Search, X } from "./icons/glyphs";

export type SearchFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "onChange" | "children"
> & {
  label: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  clearLabel?: string;
  description?: string;
  error?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSearch?: (value: string) => void;
};

/** A labelled native search input that composes inside the consumer's form. */
export function SearchField({
  label,
  inputRef: externalRef,
  clearLabel,
  description,
  error,
  value,
  defaultValue = "",
  onChange,
  onSearch,
  disabled = false,
  readOnly = false,
  id,
  className = "",
  onKeyDown,
  ...inputProps
}: SearchFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const localRef = useRef<HTMLInputElement>(null);
  const inputRef = externalRef ?? localRef;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const query = value ?? internalValue;
  const messageId = `${inputId}-message`;

  function update(next: string) {
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  }

  function submit() {
    if (!disabled && inputRef.current?.reportValidity()) onSearch?.(query);
  }

  return (
    <div
      className={`bb-search ${className}`}
      data-disabled={disabled}
      data-error={Boolean(error)}
    >
      <label htmlFor={inputId}>{label}</label>
      <div className="bb-search-control">
        <Search size={16} className="bb-search-icon" aria-hidden="true" />
        <input
          autoComplete="off"
          {...inputProps}
          ref={inputRef}
          id={inputId}
          type="search"
          value={query}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={error ? true : inputProps["aria-invalid"]}
          aria-describedby={
            [
              inputProps["aria-describedby"],
              error || description ? messageId : "",
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={(event) => update(event.currentTarget.value)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (
              !event.defaultPrevented &&
              event.key === "Enter" &&
              !event.nativeEvent.isComposing &&
              onSearch
            ) {
              event.preventDefault();
              submit();
            }
          }}
        />
        {query && (
          <button
            type="button"
            className="bb-search-clear"
            aria-label={clearLabel ?? `Clear ${label.toLowerCase()}`}
            disabled={disabled || readOnly}
            onClick={() => {
              update("");
              inputRef.current?.focus();
            }}
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
        {onSearch && (
          <button
            type="button"
            className="bb-search-submit"
            disabled={disabled}
            onClick={submit}
          >
            Search
          </button>
        )}
      </div>
      {(error || description) && (
        <p
          id={messageId}
          className="bb-search-message"
          role={error ? "status" : undefined}
        >
          {error || description}
        </p>
      )}
    </div>
  );
}
