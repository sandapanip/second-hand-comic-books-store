import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const comicMocks = vi.hoisted(() => ({
  getComics: vi.fn(),
  getCategories: vi.fn(),
  getPublishers: vi.fn(),
  addComic: vi.fn(),
  updateComic: vi.fn(),
  deleteComic: vi.fn(),
}));

vi.mock("../services/comicService", () => comicMocks);

import ComicBooksPage from "./ComicBooksPage";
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

describe("ComicBooksPage", () => {
  beforeEach(() => {
    comicMocks.getComics.mockReset();
    comicMocks.getCategories.mockReset();
    comicMocks.getPublishers.mockReset();
    comicMocks.addComic.mockReset();
    comicMocks.updateComic.mockReset();
    comicMocks.deleteComic.mockReset();
    comicMocks.getCategories.mockResolvedValue(["Superhero", "Manga"]);
    comicMocks.getPublishers.mockResolvedValue(["DC", "Image Comics"]);
  });

  it("shows loading and then renders comics", async () => {
    comicMocks.getComics.mockResolvedValue([batman]);

    render(<ComicBooksPage />);

    expect(screen.getByText("Loading comics...")).toBeInTheDocument();
    expect(await screen.findByText("Batman")).toBeInTheDocument();
    expect(screen.getByText("Showing 1 comic book(s)")).toBeInTheDocument();
  });

  it("shows an empty state when no comics exist", async () => {
    comicMocks.getComics.mockResolvedValue([]);

    render(<ComicBooksPage />);

    expect(
      await screen.findByText("No comic books available yet."),
    ).toBeInTheDocument();
  });

  it("shows a load error", async () => {
    comicMocks.getComics.mockRejectedValue(
      new Error("Comic catalogue unavailable"),
    );

    render(<ComicBooksPage />);

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Comic catalogue unavailable");
  });

  it("filters comics by title or author", async () => {
    comicMocks.getComics.mockResolvedValue([
      batman,
      {
        ...batman,
        id: 2,
        title: "Spider-Man",
        author: "Stan Lee",
        publisher: "Marvel",
      },
    ]);
    const user = userEvent.setup();

    render(<ComicBooksPage />);

    await screen.findByText("Batman");
    await user.type(
      screen.getByPlaceholderText("Search by comic title or author..."),
      "stan lee",
    );

    expect(screen.queryByText("Batman")).not.toBeInTheDocument();
    expect(screen.getByText("Spider-Man")).toBeInTheDocument();
  });

  it("loads category and publisher filter options from the database", async () => {
    comicMocks.getComics.mockResolvedValue([batman]);

    render(<ComicBooksPage />);

    await screen.findByText("Batman");

    expect(comicMocks.getCategories).toHaveBeenCalledOnce();
    expect(comicMocks.getPublishers).toHaveBeenCalledOnce();
    expect(
      screen.getByRole("option", { name: "Manga" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Image Comics" }),
    ).toBeInTheDocument();
  });

  it("adds a comic through the form", async () => {
    comicMocks.getComics.mockResolvedValue([]);
    comicMocks.addComic.mockResolvedValue(batman);
    const user = userEvent.setup();

    render(<ComicBooksPage />);
    await screen.findByText("No comic books available yet.");

    await user.click(screen.getByRole("button", { name: "+ Add Comic" }));
    await user.type(screen.getByLabelText("Title"), "Batman");
    await user.type(screen.getByLabelText("Author"), "Bob Kane");
    await user.type(screen.getByLabelText("Publisher"), "DC");
    const categorySelect = screen.getByLabelText("Category");
    await user.click(categorySelect);
    await screen.findByRole("option", { name: "Superhero" });
    await user.selectOptions(categorySelect, "Superhero");
    await user.selectOptions(screen.getByLabelText("Condition"), "Good");
    await user.clear(screen.getByLabelText("Publication Year"));
    await user.type(screen.getByLabelText("Publication Year"), "2020");
    await user.clear(screen.getByLabelText("Price (EUR)"));
    await user.type(screen.getByLabelText("Price (EUR)"), "15");
    await user.type(
      screen.getByLabelText("Description"),
      "A used Batman comic",
    );
    await user.click(screen.getByRole("button", { name: "Save Comic" }));

    await waitFor(() => {
      expect(comicMocks.addComic).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Batman",
          author: "Bob Kane",
          publisher: "DC",
          category: "Superhero",
          condition: "Good",
          price: 15,
        }),
      );
    });
  });

  it("deletes a comic after confirmation", async () => {
    comicMocks.getComics.mockResolvedValue([batman]);
    comicMocks.deleteComic.mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<ComicBooksPage />);
    await screen.findByText("Batman");

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Delete Comic")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirm" }));

    await waitFor(() => {
      expect(comicMocks.deleteComic).toHaveBeenCalledWith(1);
    });
  });
});
