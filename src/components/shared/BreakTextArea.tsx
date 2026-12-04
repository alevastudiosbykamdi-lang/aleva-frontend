"use client";

import DOMPurify from "dompurify";

interface BreakTextareaProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  rows?: number;
  /** Optional style overrides so the same component fits any page's look. */
  labelClassName?: string;
  inputClassName?: string;
  previewClassName?: string;
}

/**
 * Textarea that writes <br/> line breaks into its value.
 *  - Enter        -> <br/>
 *  - Double-click -> <br/><br/> (paragraph break)
 * Shows a sanitized preview underneath (only <br> is allowed).
 */
export function BreakTextarea({
  value,
  onChange,
  label = "Description",
  placeholder = "Short description...",
  rows = 4,
  labelClassName = "block text-sm font-medium",
  inputClassName = "w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-black",
  previewClassName = "mt-2 rounded-lg border bg-muted/40 p-3",
}: BreakTextareaProps) {
  // Inserts `text` at the cursor (replacing any selection), then restores
  // the cursor right after the inserted text.
  const insertAtCursor = (textarea: HTMLTextAreaElement, text: string) => {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    onChange(value.slice(0, start) + text + value.slice(end));

    requestAnimationFrame(() => {
      const cursorPos = start + text.length;
      textarea.selectionStart = textarea.selectionEnd = cursorPos;
      textarea.focus();
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      insertAtCursor(event.currentTarget, "<br/>");
    }
  };

  const handleDoubleClick = (event: React.MouseEvent<HTMLTextAreaElement>) => {
    insertAtCursor(event.currentTarget, "<br/><br/>");
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className={labelClassName}>{label}</label>

        <span className="text-xs text-muted-foreground">
          Enter = line break · double-click = paragraph break
        </span>
      </div>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleDoubleClick}
        placeholder={placeholder}
        rows={rows}
        className={inputClassName}
      />

      {value.trim() && (
        <div className={previewClassName}>
          <p className="mb-1 text-xs font-medium text-muted-foreground">
            Preview
          </p>

          <div
            className="text-sm"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(value, {
                ALLOWED_TAGS: ["br"],
                ALLOWED_ATTR: [],
              }),
            }}
          />
        </div>
      )}
    </div>
  );
}