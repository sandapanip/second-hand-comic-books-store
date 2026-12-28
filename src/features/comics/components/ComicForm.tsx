import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { getCategories } from "../services/comicService";
import type { Comic } from "../types";

interface ComicFormProps {
  onSave: (comic: Omit<Comic, "id">) => void;
  onCancel: () => void;
  initialComic?: Comic;
}

type FormData = Omit<Comic, "id" | "image">;
type FormField = keyof FormData;

function ComicForm({ onSave, onCancel, initialComic }: ComicFormProps) {
  const currentYear = 2026;

  const [categories, setCategories] = useState<string[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoryError, setCategoryError] = useState("");

  const [formData, setFormData] = useState<FormData>({
    title: initialComic?.title ?? "",
    author: initialComic?.author ?? "",
    publisher: initialComic?.publisher ?? "",
    category: initialComic?.category ?? "",
    condition: initialComic?.condition ?? "",
    price: initialComic?.price ?? 0,
    publication_year: initialComic?.publication_year ?? currentYear,
    description: initialComic?.description ?? "",
  });

  async function loadCategories() {
    if (categoriesLoaded || categoriesLoading) return;

    setCategoriesLoading(true);
    setCategoryError("");

    try {
      setCategories(await getCategories());
      setCategoriesLoaded(true);
    } catch (error) {
      console.error("Error loading comic categories:", error);
      setCategoryError(
        error instanceof Error ? error.message : "Failed to load categories.",
      );
    } finally {
      setCategoriesLoading(false);
    }
  }

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    const { name, value } = event.target;
    const field = name as FormField;

    setFormData((previous) => ({
      ...previous,
      [field]:
        field === "price" || field === "publication_year"
          ? Number(value)
          : value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(formData);
  }

  return (
    <form className="comic-form" onSubmit={handleSubmit}>
      <h3>{initialComic ? "Edit Comic" : "Add New Comic"}</h3>

      <div className="comic-form-grid">
        <div className="comic-form-field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="comic-form-field">
          <label htmlFor="author">Author</label>
          <input
            id="author"
            name="author"
            value={formData.author}
            onChange={handleChange}
            required
          />
        </div>

        <div className="comic-form-field">
          <label htmlFor="publisher">Publisher</label>
          <input
            id="publisher"
            name="publisher"
            value={formData.publisher}
            onChange={handleChange}
            required
          />
        </div>

        <div className="comic-form-field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            onFocus={() => void loadCategories()}
            required
          >
            <option value="">
              {categoriesLoading
                ? "Loading categories..."
                : categoryError
                  ? "Could not load categories"
                  : !categoriesLoaded
                    ? "Click to load categories"
                    : categories.length > 0
                      ? "Select Category"
                      : "No categories available"}
            </option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {categoryError && (
            <p role="alert">Could not load categories: {categoryError}</p>
          )}
        </div>

        <div className="comic-form-field">
          <label htmlFor="condition">Condition</label>
          <select
            id="condition"
            name="condition"
            value={formData.condition}
            onChange={handleChange}
            required
          >
            <option value="">Select Condition</option>
            <option value="New">New</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>
        </div>

        <div className="comic-form-field">
          <label htmlFor="publication_year">Publication Year</label>
          <input
            id="publication_year"
            name="publication_year"
            type="number"
            min="1900"
            max={currentYear}
            step="1"
            value={formData.publication_year ?? ""}
            onChange={handleChange}
            required
          />
        </div>

        <div className="comic-form-field">
          <label htmlFor="price">Price (EUR)</label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="comic-form-field comic-form-description">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="comic-form-actions">
        <button type="submit">
          {initialComic ? "Update Comic" : "Save Comic"}
        </button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ComicForm;
