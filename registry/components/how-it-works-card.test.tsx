import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DatabaseIcon, ShieldCheckIcon } from "lucide-react";
import { HowItWorksCard } from "./how-it-works-card";

const card = (extra = {}) => (
  <HowItWorksCard
    icon={<DatabaseIcon />}
    badge={<ShieldCheckIcon />}
    title="How backups work"
    points={["A complete copy of your organization.", "Restored into a new one."]}
    links={[{ href: "/help/backups", label: "Learn more" }]}
    {...extra}
  />
);

describe("HowItWorksCard", () => {
  it("is a region named by its title, with its points ticked off and its links", () => {
    render(card());
    const region = screen.getByRole("region", { name: "How backups work" });
    expect(region).toHaveTextContent("A complete copy of your organization.");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Learn more" })).toHaveAttribute(
      "href",
      "/help/backups",
    );
  });

  it("draws links with renderLink, for a router's link", () => {
    render(
      card({
        renderLink: ({
          href,
          className,
          children,
        }: {
          href: string;
          className: string;
          children: React.ReactNode;
        }) => (
          <a href={`#${href}`} className={className} data-router="yes">
            {children}
          </a>
        ),
      }),
    );
    const link = screen.getByRole("link", { name: "Learn more" });
    expect(link).toHaveAttribute("href", "#/help/backups");
    expect(link).toHaveAttribute("data-router", "yes");
  });

  it("lets className win", () => {
    render(card({ className: "p-8" }));
    const region = screen.getByRole("region", { name: "How backups work" });
    expect(region).toHaveClass("p-8");
    expect(region).not.toHaveClass("p-5");
  });
});
