import { supabase } from "../../../lib/supabaseClient";
import type { Comic } from "../types";

interface ComicRow {
  id: number;
  title: string;
  author_id: number;
  publisher_id: number;
  category_id: number;
  publication_year: number;
  condition: string;
  price: number;
  description: string | null;
  authors: { name: string } | null;
  publishers: { name: string } | null;
  categories: { name: string } | null;
}

function mapComic(row: ComicRow): Comic {
  return {
    id: row.id,
    title: row.title,
    author: row.authors?.name ?? "",
    publisher: row.publishers?.name ?? "",
    category: row.categories?.name ?? "",
    condition: row.condition,
    price: Number(row.price),
    publication_year: row.publication_year,
    description: row.description ?? "",
  };
}

async function getReferenceId(
  table: "authors" | "publishers" | "categories",
  name: string,
): Promise<number> {
  const cleanName = name.trim();

  const { data: existing, error: searchError } = await supabase
    .from(table)
    .select("id")
    .eq("name", cleanName)
    .maybeSingle();

  if (searchError) throw searchError;

  if (existing) return existing.id;

  const { data: created, error: insertError } = await supabase
    .from(table)
    .insert({ name: cleanName })
    .select("id")
    .single();

  if (insertError) throw insertError;

  return created.id;
}

export async function getComics(): Promise<Comic[]> {
  const { data, error } = await supabase
    .from("comics")
    .select(
      `
      id,
      title,
      author_id,
      publisher_id,
      category_id,
      publication_year,
      condition,
      price,
      description,
      authors(name),
      publishers(name),
      categories(name)
    `,
    )
    .order("id", { ascending: true });

  if (error) throw error;

  return (data as unknown as ComicRow[]).map(mapComic);
}

export async function getCategories(): Promise<string[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("name")
    .order("name", { ascending: true });

  if (error) throw error;

  return data.map(({ name }) => name);
}

export async function getPublishers(): Promise<string[]> {
  const { data, error } = await supabase
    .from("publishers")
    .select("name")
    .order("name", { ascending: true });

  if (error) throw error;

  return data.map(({ name }) => name);
}

export async function addComic(comic: Omit<Comic, "id">): Promise<Comic> {
  const [authorId, publisherId, categoryId] = await Promise.all([
    getReferenceId("authors", comic.author),
    getReferenceId("publishers", comic.publisher),
    getReferenceId("categories", comic.category),
  ]);

  const { data, error } = await supabase
    .from("comics")
    .insert({
      title: comic.title,
      author_id: authorId,
      publisher_id: publisherId,
      category_id: categoryId,
      publication_year: comic.publication_year,
      condition: comic.condition,
      price: comic.price,
      description: comic.description,
    })
    .select(
      `
      id,
      title,
      author_id,
      publisher_id,
      category_id,
      publication_year,
      condition,
      price,
      description,
      authors(name),
      publishers(name),
      categories(name)
    `,
    )
    .single();

  if (error) throw error;

  return mapComic(data as unknown as ComicRow);
}

export async function updateComic(
  id: number,
  comic: Omit<Comic, "id">,
): Promise<Comic> {
  const [authorId, publisherId, categoryId] = await Promise.all([
    getReferenceId("authors", comic.author),
    getReferenceId("publishers", comic.publisher),
    getReferenceId("categories", comic.category),
  ]);

  const { data, error } = await supabase
    .from("comics")
    .update({
      title: comic.title,
      author_id: authorId,
      publisher_id: publisherId,
      category_id: categoryId,
      publication_year: comic.publication_year,
      condition: comic.condition,
      price: comic.price,
      description: comic.description,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select(
      `
      id,
      title,
      author_id,
      publisher_id,
      category_id,
      publication_year,
      condition,
      price,
      description,
      authors(name),
      publishers(name),
      categories(name)
    `,
    )
    .single();

  if (error) throw error;

  return mapComic(data as unknown as ComicRow);
}

export async function deleteComic(id: number): Promise<void> {
  const { error } = await supabase.from("comics").delete().eq("id", id);

  if (error) throw error;
}
