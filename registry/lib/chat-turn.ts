// The answer being written, from a stream of events: text arriving, a reset,
// tools starting and finishing, cards and proposals, then done or an error.
// Free of React and of any transport; the app passes its events in.
export type ChatStep = {
  id: string;
  label: string;
  status: "running" | "done" | "error";
  icon: string | null;
  detail: string | null;
};

/** One event, as the app's transport delivers it; unknown kinds are ignored. */
export type ChatTurnEvent<Card = unknown, Proposal extends { id: string } = { id: string }> = {
  kind: string;
  text?: string | null;
  toolUseId?: string | null;
  label?: string | null;
  icon?: string | null;
  ok?: boolean | null;
  detail?: string | null;
  cards?: readonly Card[] | null;
  proposal?: Proposal | null;
  messageId?: string | null;
  note?: string | null;
  code?: string | null;
  message?: string | null;
};

export type ChatTurnState<Card = unknown, Proposal extends { id: string } = { id: string }> = {
  status: "idle" | "running" | "done" | "error";
  text: string;
  tools: ChatStep[];
  cards: Card[];
  /** Proposals published this turn, one per id (a repeat replaces it). */
  proposals: Proposal[];
  messageId: string | null;
  note: string | null;
  /** The code is kept as sent; mapping it to the app's own codes is up to the app. */
  error: { code: string | null; message: string } | null;
  /** The last DONE's note and its message, kept across RESET and START. */
  lastNote: { messageId: string; note: string } | null;
};

export type ChatTurnAction<Card, Proposal extends { id: string }> =
  ChatTurnEvent<Card, Proposal> | { kind: "START" } | { kind: "RESET" };

// Its arrays are empty, so it fits any card and proposal type.
export const CHAT_IDLE: ChatTurnState<never, never> = {
  status: "idle",
  text: "",
  tools: [],
  cards: [],
  proposals: [],
  messageId: null,
  note: null,
  error: null,
  lastNote: null,
};

export function chatTurnReducer<Card, Proposal extends { id: string }>(
  state: ChatTurnState<Card, Proposal>,
  action: ChatTurnAction<Card, Proposal>,
): ChatTurnState<Card, Proposal> {
  if (action.kind === "START") return { ...CHAT_IDLE, status: "running", lastNote: state.lastNote };
  if (action.kind === "RESET") return { ...CHAT_IDLE, lastNote: state.lastNote };
  if (state.status !== "running") return state;

  const event = action as ChatTurnEvent<Card, Proposal>;
  switch (event.kind) {
    case "TEXT_DELTA":
      return { ...state, text: state.text + (event.text ?? "") };
    case "TEXT_RESET":
      return { ...state, text: "" };
    case "TOOL_STARTED":
      return {
        ...state,
        tools: [
          ...state.tools,
          {
            id: event.toolUseId ?? "",
            label: event.label ?? "",
            status: "running",
            icon: event.icon ?? null,
            detail: null,
          },
        ],
      };
    case "TOOL_FINISHED":
      return {
        ...state,
        tools: state.tools.map((tool) =>
          tool.id === event.toolUseId
            ? {
                ...tool,
                status: event.ok ? "done" : "error",
                icon: event.icon ?? tool.icon,
                detail: event.detail ?? null,
              }
            : tool,
        ),
        cards: [...state.cards, ...(event.cards ?? [])],
      };
    case "PROPOSAL": {
      const proposal = event.proposal;
      if (!proposal) return state;
      return {
        ...state,
        proposals: state.proposals.some((p) => p.id === proposal.id)
          ? state.proposals.map((p) => (p.id === proposal.id ? proposal : p))
          : [...state.proposals, proposal],
      };
    }
    case "DONE":
      return {
        ...state,
        status: "done",
        messageId: event.messageId ?? null,
        note: event.note ?? null,
        lastNote:
          event.messageId && event.note
            ? { messageId: event.messageId, note: event.note }
            : state.lastNote,
      };
    case "ERROR":
      return {
        ...state,
        status: "error",
        error: { code: event.code ?? null, message: event.message ?? "" },
      };
    default:
      return state;
  }
}
