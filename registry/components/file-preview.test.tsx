import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FilePreview } from "./file-preview";

type Props = Parameters<typeof FilePreview>[0];

const setup = (props: Partial<Props> = {}) => {
  const preview = (extra: Partial<Props> = {}) => (
    <FilePreview kind="image" src="/a.png" title="a.png" {...props} {...extra} />
  );
  const view = render(preview());
  return { ...view, rerenderWith: (extra: Partial<Props>) => view.rerender(preview(extra)) };
};

describe("FilePreview", () => {
  it("keeps its height and shows the loader until an image loads", () => {
    const onStatusChange = vi.fn();
    const { container } = setup({ onStatusChange });
    const frame = container.firstElementChild;

    expect(frame).toHaveClass("h-[60vh]");
    expect(frame).toHaveAttribute("data-status", "loading");
    expect(screen.getByRole("status", { name: "Loading the file" })).toBeInTheDocument();
    const image = screen.getByRole("img", { name: "a.png" });
    expect(image).toHaveClass("invisible");

    fireEvent.load(image);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(image).not.toHaveClass("invisible");
    expect(frame).toHaveAttribute("data-status", "loaded");
    expect(onStatusChange).toHaveBeenCalledWith("loaded");
  });

  it("says when an image didn't load, in its own words", () => {
    setup({ failed: <a href="/a.png?download">Download it</a> });

    fireEvent.error(screen.getByRole("img", { name: "a.png" }));

    expect(screen.getByRole("alert")).toContainElement(
      screen.getByRole("link", { name: "Download it" }),
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("says so in English by default", () => {
    setup();
    fireEvent.error(screen.getByRole("img", { name: "a.png" }));
    expect(screen.getByRole("alert")).toHaveTextContent("The file didn't load.");
  });

  it("shows the loader until a PDF's frame loads", () => {
    setup({ kind: "pdf", src: "/a.pdf", title: "a.pdf", loadingLabel: "Chargement" });

    expect(screen.getByRole("status", { name: "Chargement" })).toBeInTheDocument();
    fireEvent.load(screen.getByTitle("a.pdf"));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("takes a loader of its own", () => {
    setup({ loader: <p>Wait</p> });
    expect(screen.getByText("Wait")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("loads again for another file, and takes another height", () => {
    const { container, rerenderWith } = setup();
    fireEvent.load(screen.getByRole("img", { name: "a.png" }));

    rerenderWith({ src: "/b.png", title: "b.png", className: "h-[70vh]" });

    expect(screen.getByRole("status", { name: "Loading the file" })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("h-[70vh]");
    expect(container.firstElementChild).not.toHaveClass("h-[60vh]");
  });
});
