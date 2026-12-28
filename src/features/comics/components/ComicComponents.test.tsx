import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

const comicServiceMocks = vi.hoisted(() => ({
  getCategories: vi.fn(),
}));

vi.mock("../services/comicService", () => ({
  getCategories: comicServiceMocks.getCategories,
}));

import ComicCard from "./ComicCard";
import ComicList from "./ComicList";
import ComicForm from "./ComicForm";
import ComicDetails from "./ComicDetails";
import ComicDeleteDialog from "./ComicDeleteDialog";
import type { Comic } from "../types";

const batman: Comic = {
  id: 1,
  title: "Batman",
  author: "Bob Kane",
  publisher: "DC",
  category: "Superhero",
  condition: "Good",
  price: 15,
  publication_year: 2020,
  description: "A used Batman comic",
};

describe("comic components", () => {
  it("renders a comic card and handles actions", async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onDetails = vi.fn();
    const user = userEvent.setup();

    render(
      <table>
        <tbody>
          <ComicCard
            comic={batman}
            onEdit={onEdit}
            onDelete={onDelete}
            onDetails={onDetails}
          />
        </tbody>
      </table>,
    );

    await user.click(screen.getByRole("button", { name: "View Details" }));
    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(onDetails).toHaveBeenCalledWith(batman);
    expect(onEdit).toHaveBeenCalledWith(batman);
    expect(onDelete).toHaveBeenCalledWith(batman);
  });

  it("renders the comic empty state", () => {
    render(
      <ComicList
        comics={[]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onDetails={vi.fn()}
      />,
    );

    expect(
      screen.getByText("No comic books available yet."),
    ).toBeInTheDocument();
  });

  it("submits add form values", async () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();
    const user = userEvent.setup();
    comicServiceMocks.getCategories.mockResolvedValue(["Science Fiction"]);

    render(<ComicForm onSave={onSave} onCancel={onCancel} />);

    await user.type(screen.getByLabelText("Title"), "Batman");
    await user.type(screen.getByLabelText("Author"), "Bob Kane");
    await user.type(screen.getByLabelText("Publisher"), "DC");
    const categorySelect = screen.getByLabelText("Category");
    await user.click(categorySelect);
    expect(
      await screen.findByRole("option", { name: "Science Fiction" }),
    ).toBeInTheDocument();
    expect(comicServiceMocks.getCategories).toHaveBeenCalledOnce();
    await user.selectOptions(categorySelect, "Science Fiction");
    await user.selectOptions(screen.getByLabelText("Condition"), "Good");
    await user.clear(screen.getByLabelText("Publication Year"));
    await user.type(screen.getByLabelText("Publication Year"), "2020");
    await user.clear(screen.getByLabelText("Price (EUR)"));
    await user.type(screen.getByLabelText("Price (EUR)"), "15");
    await user.click(screen.getByRole("button", { name: "Save Comic" }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Batman",
        author: "Bob Kane",
        publisher: "DC",
        category: "Science Fiction",
        condition: "Good",
        price: 15,
        publication_year: 2020,
        description: "",
      }),
    );
  });

  it("shows comic details and closes", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<ComicDetails comic={batman} onClose={onClose} />);

    expect(screen.getByText("Comic Details")).toBeInTheDocument();
    expect(screen.getByText("Bob Kane")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("confirms or cancels comic deletion", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const user = userEvent.setup();

    render(
      <ComicDeleteDialog
        comic={batman}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Confirm" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onConfirm).toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalled();
  });
});
