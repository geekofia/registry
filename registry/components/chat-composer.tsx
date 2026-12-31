import { useState } from "react";
import { ArrowUpIcon, SquareIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { chatButtonClass } from "@/components/chat-panel";

export type ChatComposerLabels = { label: string; placeholder: string; send: string; stop: string };

const ENGLISH: ChatComposerLabels = {
  label: "Your question",
  placeholder: "Ask a question",
  send: "Send",
  stop: "Stop",
};

const ROUND_BUTTON = twMerge(chatButtonClass({ size: "icon-sm" }), "rounded-full");

/** Enter sends, Shift+Enter is a new line, IME composition is respected. When it can't send, the reason is the placeholder. */
export function ChatComposer({
  onSend,
  disabledReason,
  maxLength = 4000,
  onStop,
  labels,
}: {
  onSend: (text: string) => void;
  disabledReason?: string | null;
  maxLength?: number;
  /** Shown instead of Send while given: stops the running answer. */
  onStop?: () => void;
  labels?: Partial<ChatComposerLabels>;
}) {
  const copy = { ...ENGLISH, ...labels };
  const [text, setText] = useState("");
  const disabled = disabledReason != null;
  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
  };

  return (
    <form
      className="bg-background flex items-end gap-2 rounded-2xl border p-2"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <textarea
        aria-label={copy.label}
        placeholder={disabledReason ?? copy.placeholder}
        disabled={disabled}
        value={text}
        maxLength={maxLength}
        rows={1}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            submit();
          }
        }}
        className="field-sizing-content max-h-40 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none"
      />
      {onStop ? (
        <button type="button" className={ROUND_BUTTON} aria-label={copy.stop} onClick={onStop}>
          <SquareIcon />
        </button>
      ) : (
        <button
          type="submit"
          className={ROUND_BUTTON}
          aria-label={copy.send}
          disabled={disabled || !text.trim()}
        >
          <ArrowUpIcon />
        </button>
      )}
    </form>
  );
}
