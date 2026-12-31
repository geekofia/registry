import { useEffect, useReducer, useRef, useState } from "react";
import { CalendarDaysIcon, CircleHelpIcon, SearchIcon, UsersIcon } from "lucide-react";
import { ChatPanel, ChatPanelFooter, ChatPanelHeader } from "@/components/chat-panel";
import {
  ChatAnswer,
  ChatBody,
  ChatComposerArea,
  ChatLiveSteps,
  ChatQuestion,
  ChatSteps,
  ChatThread,
  ChatWorking,
} from "@/components/chat-thread";
import { ChatComposer } from "@/components/chat-composer";
import { ChatWelcome } from "@/components/chat-welcome";
import {
  ChatActionCard,
  ChatActionRow,
  type ChatActionStatus,
} from "@/components/chat-action-card";
import { CHAT_IDLE, chatTurnReducer, type ChatTurnEvent } from "@/lib/chat-turn";

type Saved = {
  id: string;
  question: string;
  steps: { label: string; ok: boolean; icon: string | null; detail: string | null }[];
  reply: string;
};

const ICONS = { search: SearchIcon, people: UsersIcon, calendar: CalendarDaysIcon };
const renderIcon = (icon: string | null) => {
  const Icon = ICONS[icon as keyof typeof ICONS] ?? CircleHelpIcon;
  return <Icon />;
};

const REPLY =
  "**3 people** are off today: Asha, Ravi and Lee.\n\n- Asha: annual leave\n- Ravi: sick\n- Lee: half day";

// A canned answer, streamed with timers the way a real transport would deliver it.
const SCRIPT: ChatTurnEvent[] = [
  { kind: "TOOL_STARTED", toolUseId: "t1", label: "Looking up today's leave", icon: "calendar" },
  { kind: "TOOL_FINISHED", toolUseId: "t1", ok: true, detail: "3 found" },
  { kind: "TOOL_STARTED", toolUseId: "t2", label: "Checking the people", icon: "people" },
  { kind: "TOOL_FINISHED", toolUseId: "t2", ok: true, detail: null },
  ...REPLY.match(/.{1,24}/gs)!.map((text) => ({ kind: "TEXT_DELTA", text })),
  { kind: "DONE", messageId: "m1" },
];

const STEPS: Saved["steps"] = [
  { label: "Looking up today's leave", ok: true, icon: "calendar", detail: "3 found" },
  { label: "Checking the people", ok: true, icon: "people", detail: null },
];

export default function ChatPanelDemo() {
  const [turn, dispatch] = useReducer(chatTurnReducer<unknown, { id: string }>, CHAT_IDLE);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [question, setQuestion] = useState<string | null>(null);
  const [card, setCard] = useState<ChatActionStatus>("pending");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = (text: string) => {
    setQuestion(text);
    dispatch({ kind: "START" });
    SCRIPT.forEach((event, at) => {
      timers.current.push(window.setTimeout(() => dispatch(event), 400 + at * 120));
    });
    // Once done, the turn becomes a saved one, as a real app would reload it.
    timers.current.push(
      window.setTimeout(
        () => {
          setSaved((all) => [
            ...all,
            { id: String(all.length), question: text, steps: STEPS, reply: REPLY },
          ]);
          setQuestion(null);
          dispatch({ kind: "RESET" });
        },
        400 + SCRIPT.length * 120 + 300,
      ),
    );
  };

  const newChat = () => {
    timers.current.forEach(clearTimeout);
    setSaved([]);
    setQuestion(null);
    setCard("pending");
    dispatch({ kind: "RESET" });
  };
  const running = turn.status === "running";

  return (
    <div className="h-[34rem] w-full max-w-md overflow-hidden rounded-xl border">
      <ChatPanel
        variant="plain"
        label="Assistant"
        header={<ChatPanelHeader title="Assistant" onNewChat={newChat} onClose={newChat} />}
      >
        <ChatBody>
          <ChatThread scrollKey={[saved.length, turn.text, turn.tools.length].join(":")}>
            {saved.length === 0 && !running && (
              <ChatWelcome
                greeting="Hi there"
                title="What can I help with?"
                description="Ask about leave, people or how to do something."
                suggestions={[
                  { key: "off", label: "Who's off today?", icon: <UsersIcon className="size-4" /> },
                  {
                    key: "leave",
                    label: "How much leave do I have?",
                    icon: <CalendarDaysIcon className="size-4" />,
                  },
                  {
                    key: "how",
                    label: "How do I add a holiday?",
                    icon: <CircleHelpIcon className="size-4" />,
                  },
                ]}
                onPick={send}
              />
            )}
            {saved.map((item) => (
              <div key={item.id} className="flex flex-col gap-2">
                <ChatQuestion>{item.question}</ChatQuestion>
                <ChatSteps steps={item.steps} renderIcon={renderIcon} />
                <ChatAnswer text={item.reply} />
                <ChatActionCard
                  title="Remind them by email"
                  status={card}
                  confirmedLabel="Sent"
                  busy={false}
                  onConfirm={() => setCard("confirmed")}
                  onDismiss={() => setCard("dismissed")}
                >
                  <ChatActionRow label="To">Asha, Ravi, Lee</ChatActionRow>
                  <ChatActionRow label="Message">Enjoy your day off</ChatActionRow>
                </ChatActionCard>
              </div>
            ))}
            {running && question && (
              <div className="flex flex-col gap-2">
                <ChatQuestion>{question}</ChatQuestion>
                <ChatLiveSteps steps={turn.tools} renderIcon={renderIcon} />
                {turn.text ? <ChatAnswer text={turn.text} /> : <ChatWorking />}
              </div>
            )}
          </ChatThread>
          <ChatComposerArea>
            <ChatComposer onSend={send} disabledReason={running ? "Answering…" : null} />
          </ChatComposerArea>
        </ChatBody>
        <ChatPanelFooter>Answers can be wrong. Check before you act on them.</ChatPanelFooter>
      </ChatPanel>
    </div>
  );
}
