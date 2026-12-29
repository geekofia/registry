import { useState } from "react";
import { ShieldCheckIcon, ShieldOffIcon, UserCogIcon } from "lucide-react";
import { ChoiceCard, ChoiceCardGroup } from "@/components/choice-card";

const badge = (text: string) => (
  <span className="bg-secondary text-secondary-foreground rounded-full px-2 py-0.5 text-xs font-medium">
    {text}
  </span>
);

export default function ChoiceCardDemo() {
  const [value, setValue] = useState("everyone");
  return (
    <ChoiceCardGroup
      aria-label="Who must use an authenticator"
      value={value}
      onValueChange={(next) => setValue(next as string)}
      className="max-w-lg"
    >
      <ChoiceCard
        value="everyone"
        icon={<ShieldCheckIcon />}
        title="Everyone"
        badge={badge("Recommended")}
        description="Every login: owners, admins and members."
      />
      <ChoiceCard
        value="admins"
        icon={<UserCogIcon />}
        title="Owners and admins only"
        description="The people who see the most. Members choose."
      />
      <ChoiceCard
        value="optional"
        icon={<ShieldOffIcon />}
        title="No one"
        description="Each person chooses."
      />
    </ChoiceCardGroup>
  );
}
