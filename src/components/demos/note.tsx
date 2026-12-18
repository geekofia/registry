import { Note } from "@/components/note";

export default function NoteDemo() {
  return (
    <div className="flex max-w-md flex-col gap-3">
      <Note>
        <ul>
          <li>On a weekend or holiday, every hour worked is overtime.</li>
          <li>A change applies from today; past days keep their rules.</li>
        </ul>
      </Note>
      <Note tone="warning" title="This can't be undone">
        Once filed, a return can only be corrected with a revised one.
      </Note>
    </div>
  );
}
