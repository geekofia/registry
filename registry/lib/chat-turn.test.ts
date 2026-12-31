import { describe, expect, it } from "vitest";
import { CHAT_IDLE, chatTurnReducer, type ChatTurnEvent, type ChatTurnState } from "./chat-turn";

type Card = { kind: string; label: string };
type Proposal = { id: string; status: string };

const ev = (event: ChatTurnEvent<Card, Proposal>): ChatTurnEvent<Card, Proposal> => event;

const proposal = (id: string, status = "PENDING"): Proposal => ({ id, status });

const reducer = chatTurnReducer<Card, Proposal>;

const run = (...events: ChatTurnEvent<Card, Proposal>[]) =>
  events.reduce(reducer, reducer(CHAT_IDLE, { kind: "START" }));

describe("chatTurnReducer", () => {
  it("lets CHAT_IDLE start any card and proposal type", () => {
    // A type-level check: this fails to compile if the idle state needs a cast.
    const state: ChatTurnState<{ a: 1 }, { id: string; x: 1 }> = CHAT_IDLE;
    expect(state.status).toBe("idle");
  });

  it("starts running and empty", () => {
    expect(run()).toMatchObject({ status: "running", text: "", tools: [] });
  });

  it("adds text pieces, and TEXT_RESET drops them", () => {
    expect(
      run(ev({ kind: "TEXT_DELTA", text: "Hel" }), ev({ kind: "TEXT_DELTA", text: "lo" })).text,
    ).toBe("Hello");
    expect(run(ev({ kind: "TEXT_DELTA", text: "Hel" }), ev({ kind: "TEXT_RESET" })).text).toBe("");
  });

  it("tracks each tool from running to done or failed", () => {
    const card = { kind: "screen", label: "Leave" };
    const state = run(
      ev({ kind: "TOOL_STARTED", toolUseId: "t1", label: "Searching help", icon: "help" }),
      ev({ kind: "TOOL_STARTED", toolUseId: "t2", label: "Finding the screen", icon: "screen" }),
      ev({
        kind: "TOOL_FINISHED",
        toolUseId: "t1",
        label: "Searching help",
        ok: true,
        icon: "help",
        detail: "3 articles",
      }),
      ev({
        kind: "TOOL_FINISHED",
        toolUseId: "t2",
        label: "Finding the screen",
        ok: false,
        cards: [card],
      }),
    );
    expect(state.tools).toEqual([
      { id: "t1", label: "Searching help", status: "done", icon: "help", detail: "3 articles" },
      { id: "t2", label: "Finding the screen", status: "error", icon: "screen", detail: null },
    ]);
    expect(state.cards).toEqual([card]);
  });

  it("takes a tool finishing without cards as none", () => {
    const state = run(
      ev({ kind: "TOOL_STARTED", toolUseId: "t1" }),
      ev({ kind: "TOOL_FINISHED", toolUseId: "t1", ok: true }),
    );
    expect(state.cards).toEqual([]);
  });

  it("ends with DONE and its note", () => {
    expect(run(ev({ kind: "DONE", messageId: "m9", note: "tool_cap" }))).toMatchObject({
      status: "done",
      messageId: "m9",
      note: "tool_cap",
    });
  });

  it("ends with ERROR, keeping the code and message", () => {
    expect(run(ev({ kind: "ERROR", code: "BUSY", message: "Busy" }))).toMatchObject({
      status: "error",
      error: { code: "BUSY", message: "Busy" },
    });
  });

  it("keeps an ERROR code exactly as sent, or null when missing", () => {
    expect(run(ev({ kind: "ERROR", code: "SOMETHING_NEW", message: "?" })).error).toEqual({
      code: "SOMETHING_NEW",
      message: "?",
    });
    expect(run(ev({ kind: "ERROR" })).error).toEqual({ code: null, message: "" });
  });

  it("ignores events once it isn't running, and RESET goes back to idle", () => {
    const done = run(ev({ kind: "DONE", messageId: "m1" }));
    expect(reducer(done, ev({ kind: "TEXT_DELTA", text: "late" })).text).toBe("");
    expect(reducer(done, { kind: "RESET" })).toEqual(CHAT_IDLE);
  });

  it("keeps the last DONE's note, with its message, across RESET and the next START", () => {
    const done = run(ev({ kind: "DONE", messageId: "m9", note: "max_tokens" }));
    const reset = reducer(done, { kind: "RESET" });
    expect(reset).toMatchObject({ status: "idle", note: null });
    expect(reset.lastNote).toEqual({ messageId: "m9", note: "max_tokens" });
    expect(reducer(reset, { kind: "START" }).lastNote).toEqual({
      messageId: "m9",
      note: "max_tokens",
    });
  });

  it("keeps each PROPOSAL once, a repeat of the same id replacing it", () => {
    const state = run(
      ev({ kind: "PROPOSAL", proposal: proposal("p1") }),
      ev({ kind: "PROPOSAL", proposal: proposal("p2") }),
      ev({ kind: "PROPOSAL", proposal: proposal("p1", "STALE") }),
      ev({ kind: "PROPOSAL" }),
    );
    expect(state.proposals.map((p) => [p.id, p.status])).toEqual([
      ["p1", "STALE"],
      ["p2", "PENDING"],
    ]);
  });

  it("ignores a PROPOSAL once the turn is over, and START clears the last one's", () => {
    const done = run(ev({ kind: "PROPOSAL", proposal: proposal("p1") }), ev({ kind: "DONE" }));
    expect(
      reducer(done, ev({ kind: "PROPOSAL", proposal: proposal("p2") })).proposals,
    ).toHaveLength(1);
    expect(reducer(done, { kind: "START" }).proposals).toEqual([]);
  });
});
