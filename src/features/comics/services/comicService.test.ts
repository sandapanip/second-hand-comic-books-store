import { beforeEach, describe, expect, it, vi } from "vitest";

const supabaseMock = vi.hoisted(() => ({
  from: vi.fn(),
}));

vi.mock("../../../lib/supabaseClient", () => ({
  supabase: supabaseMock,
}));

import {
  addComic,
  deleteComic,
  getCategories,
  getComics,
  getPublishers,
  updateComic,
} from "./comicService";
import type { Comic } from "../types";

const comicRow = {
  id: 1,
  title: "Batman",
  author_id: 10,
  publisher_id: 20,
  category_id: 30,
  publication_year: 2020,
  condition: "Good",
  price: 15,
  description: "A used comic",
  authors: { name: "Bob Kane" },
  publishers: { name: "DC" },
  categories: { name: "Superhero" },
};

const comicInput: Omit<Comic, "id"> = {
  title: "Batman",
  author: "Bob Kane",
  publisher: "DC",
  category: "Superhero",
  condition: "Good",
  price: 15,
  publication_year: 2020,
  description: "A used comic",
};

function createBuilder(result: {
  data?: unknown;
  error?: unknown;
}) {
  const builder: Record<string, unknown> = {};

  builder.select = vi.fn(() => builder);
  builder.eq = vi.fn(() => builder);
  builder.insert = vi.fn(() => builder);
  builder.update = vi.fn(() => builder);
  builder.delete = vi.fn(() => builder);
  builder.order = vi.fn(() => builder);
  builder.maybeSingle = vi.fn(() =>
    Promise.resolve({
      data: result.data ?? null,
      error: result.error ?? null,
    }),
  );
  builder.single = vi.fn(() =>
    Promise.resolve({
      data: result.data ?? null,
      error: result.error ?? null,
    }),
  );
  builder.then = (
    resolve: (value: unknown) => unknown,
    reject?: (reason: unknown) => unknown,
  ) =>
    Promise.resolve({
      data: result.data ?? null,
      error: result.error ?? null,
    }).then(resolve, reject);

  return builder;
}

describe("comicService", () => {
  beforeEach(() => {
    supabaseMock.from.mockReset();
  });

  it("fetches and maps comics", async () => {
    const builder = createBuilder({ data: [comicRow] });
    supabaseMock.from.mockReturnValue(builder);

    const result = await getComics();

    expect(supabaseMock.from).toHaveBeenCalledWith("comics");
    expect(builder.order).toHaveBeenCalledWith("id", { ascending: true });
    expect(result).toEqual([
      {
        id: 1,
        title: "Batman",
        author: "Bob Kane",
        publisher: "DC",
        category: "Superhero",
        condition: "Good",
        price: 15,
        publication_year: 2020,
        description: "A used comic",
      },
    ]);
  });

  it("throws when fetching comics fails", async () => {
    const builder = createBuilder({
      error: new Error("Could not fetch comics"),
    });
    supabaseMock.from.mockReturnValue(builder);

    await expect(getComics()).rejects.toThrow("Could not fetch comics");
  });

  it("fetches category names ordered alphabetically", async () => {
    const builder = createBuilder({
      data: [{ name: "Superhero" }, { name: "Adventure" }],
    });
    supabaseMock.from.mockReturnValue(builder);

    await expect(getCategories()).resolves.toEqual(["Superhero", "Adventure"]);

    expect(supabaseMock.from).toHaveBeenCalledWith("categories");
    expect(builder.select).toHaveBeenCalledWith("name");
    expect(builder.order).toHaveBeenCalledWith("name", { ascending: true });
  });

  it("throws when fetching categories fails", async () => {
    const builder = createBuilder({
      error: new Error("Could not fetch categories"),
    });
    supabaseMock.from.mockReturnValue(builder);

    await expect(getCategories()).rejects.toThrow("Could not fetch categories");
  });

  it("fetches publisher names ordered alphabetically", async () => {
    const builder = createBuilder({
      data: [{ name: "DC" }, { name: "Marvel" }],
    });
    supabaseMock.from.mockReturnValue(builder);

    await expect(getPublishers()).resolves.toEqual(["DC", "Marvel"]);

    expect(supabaseMock.from).toHaveBeenCalledWith("publishers");
    expect(builder.select).toHaveBeenCalledWith("name");
    expect(builder.order).toHaveBeenCalledWith("name", { ascending: true });
  });

  it("throws when fetching publishers fails", async () => {
    const builder = createBuilder({
      error: new Error("Could not fetch publishers"),
    });
    supabaseMock.from.mockReturnValue(builder);

    await expect(getPublishers()).rejects.toThrow(
      "Could not fetch publishers",
    );
  });

  it("creates reference records and adds a comic", async () => {
    const comicBuilder = createBuilder({ data: comicRow });

    supabaseMock.from.mockImplementation((table: string) => {
      if (table === "comics") return comicBuilder;

      const id =
        table === "authors" ? 10 : table === "publishers" ? 20 : 30;
      const builder = createBuilder({ data: { id } });
      return builder;
    });

    const result = await addComic(comicInput);

    expect(supabaseMock.from).toHaveBeenCalledWith("authors");
    expect(supabaseMock.from).toHaveBeenCalledWith("publishers");
    expect(supabaseMock.from).toHaveBeenCalledWith("categories");
    expect(supabaseMock.from).toHaveBeenCalledWith("comics");
    expect(comicBuilder.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Batman",
        author_id: 10,
        publisher_id: 20,
        category_id: 30,
      }),
    );
    expect(result.id).toBe(1);
  });

  it("updates a comic", async () => {
    const builder = createBuilder({ data: comicRow });

    supabaseMock.from.mockImplementation((table: string) => {
      if (table === "comics") return builder;

      const id =
        table === "authors" ? 10 : table === "publishers" ? 20 : 30;
      return createBuilder({ data: { id } });
    });

    const result = await updateComic(1, comicInput);

    expect(builder.update).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Batman",
        author_id: 10,
        publisher_id: 20,
        category_id: 30,
        updated_at: expect.any(String),
      }),
    );
    expect(builder.eq).toHaveBeenCalledWith("id", 1);
    expect(result.id).toBe(1);
  });

  it("deletes a comic", async () => {
    const builder = createBuilder({ data: null });
    supabaseMock.from.mockReturnValue(builder);

    await deleteComic(1);

    expect(supabaseMock.from).toHaveBeenCalledWith("comics");
    expect(builder.delete).toHaveBeenCalled();
    expect(builder.eq).toHaveBeenCalledWith("id", 1);
  });

  it("throws when deleting fails", async () => {
    const builder = createBuilder({
      error: new Error("Delete failed"),
    });
    supabaseMock.from.mockReturnValue(builder);

    await expect(deleteComic(1)).rejects.toThrow("Delete failed");
  });
});
