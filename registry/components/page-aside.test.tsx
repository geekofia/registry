import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PageAsideTrigger, PageWithAside } from "./page-aside";

describe("PageWithAside", () => {
  it("shows the column beside the page, and opens it in a sheet from the trigger", async () => {
    render(
      <PageWithAside aside={<p>Encrypted with your passphrase.</p>} label="How backups work">
        <PageAsideTrigger />
        <p>The backups</p>
      </PageWithAside>,
    );

    expect(screen.getByRole("complementary")).toHaveTextContent("Encrypted with your passphrase.");
    await userEvent.click(screen.getByRole("button", { name: "How it works" }));

    const sheet = await screen.findByRole("dialog", { name: "How backups work" });
    expect(within(sheet).getByText("Encrypted with your passphrase.")).toBeInTheDocument();
    await userEvent.click(within(sheet).getByRole("button", { name: "Close" }));
  });

  it("takes the trigger's text, and has no trigger outside such a page", () => {
    const { unmount } = render(
      <PageWithAside aside="x" label="Help">
        <PageAsideTrigger>Wie es funktioniert</PageAsideTrigger>
      </PageWithAside>,
    );
    expect(screen.getByRole("button", { name: "Wie es funktioniert" })).toBeInTheDocument();
    unmount();

    render(<PageAsideTrigger />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
