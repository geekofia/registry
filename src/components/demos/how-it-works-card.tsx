import { DatabaseIcon, ShieldCheckIcon } from "lucide-react";
import { HowItWorksCard } from "@/components/how-it-works-card";

export default function HowItWorksCardDemo() {
  return (
    <HowItWorksCard
      className="max-w-sm"
      icon={<DatabaseIcon />}
      badge={<ShieldCheckIcon />}
      title="How backups work"
      points={[
        "A complete copy of your organization: every record and file.",
        "It includes bank and ID numbers, so only owners see this page.",
        "Encrypted with your passphrase, and restored into a new organization.",
      ]}
      links={[
        { href: "#destinations", label: "Manage destinations" },
        { href: "#learn-more", label: "Learn more" },
      ]}
    />
  );
}
