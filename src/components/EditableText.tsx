import { KeyboardEvent, MouseEvent, ReactNode, useEffect, useRef, useState } from 'react';

interface EditableTextProps {
  value: string;
  enabled: boolean;
  onChange: (nextValue: string) => void;
  multiline?: boolean;
  className?: string;
  inputClassName?: string;
  children?: ReactNode;
  placeholder?: string;
}

export function EditableText({
  value,
  enabled,
  onChange,
  multiline = false,
  className = '',
  inputClassName = '',
  children,
  placeholder,
}: EditableTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!enabled && editing) {
      setEditing(false);
    }
  }, [enabled, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  // Public view: render plain content with ZERO admin markup or attributes
  if (!enabled) {
    return <>{children ?? value}</>;
  }

  const commit = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed !== value) {
      onChange(trimmed || value);
    }
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  const handleTriggerClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraft(value);
    setEditing(true);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    } else if (e.key === 'Enter' && (!multiline || e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      commit();
    }
  };

  if (editing) {
    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={draft}
          rows={Math.min(6, Math.max(2, Math.ceil(draft.length / 55)))}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          placeholder={placeholder}
          className={`w-full rounded-lg bg-obsidian-950/95 border border-cyan-400 px-2 py-1 text-inherit font-inherit leading-inherit focus:outline-none ring-2 ring-cyan-400/30 ${inputClassName}`}
        />
      );
    }

    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type="text"
        value={draft}
        size={Math.max(4, Math.min(48, draft.length + 2))}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        placeholder={placeholder}
        className={`max-w-full rounded-md bg-obsidian-950/95 border border-cyan-400 px-1.5 py-0.5 text-inherit font-inherit leading-inherit focus:outline-none ring-2 ring-cyan-400/30 ${inputClassName}`}
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={handleTriggerClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          setDraft(value);
          setEditing(true);
        }
      }}
      title="Click to edit text inline"
      className={`inline rounded-sm outline-1 outline-dashed outline-cyan-400/40 hover:outline-cyan-300 hover:bg-cyan-400/15 transition cursor-text ${className}`}
    >
      {children ?? value}
    </span>
  );
}
