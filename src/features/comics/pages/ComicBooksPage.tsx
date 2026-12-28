import { useEffect, useState } from "react";
import type { Comic } from "../types";
import {
  getComics,
  getCategories,
  getPublishers,
  addComic,
  updateComic,
  deleteComic,
} from "../services/comicService";
import ComicList from "../components/ComicList";
import ComicForm from "../components/ComicForm";
import ComicDeleteDialog from "../components/ComicDeleteDialog";
import ComicDetails from "../components/ComicDetails";
import Button from "../../../components/common/Button";
import "../../../styles/CommonStyles.css";

function ComicBooksPage() {
  const [comics, setComics] = useState<Comic[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [publishers, setPublishers] = useState<string[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editingComic, setEditingComic] = useState<Comic | null>(null);
  const [deletingComic, setDeletingComic] = useState<Comic | null>(null);
  const [selectedComic, setSelectedComic] = useState<Comic | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedPublisher, setSelectedPublisher] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Load comics from Supabase when the page opens
  useEffect(() => {
    async function loadComics() {
      try {
        setLoading(true);
        setErrorMessage("");

        const [comicData, categoryData, publisherData] = await Promise.all([
          getComics(),
          getCategories(),
          getPublishers(),
        ]);
        setComics(comicData);
        setCategories(categoryData);
        setPublishers(publisherData);
      } catch (error) {
        console.error("Error loading comics:", error);
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load comics.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadComics();
  }, []);

  const filteredComics = comics.filter((comic) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      comic.title.toLowerCase().includes(search) ||
      comic.author.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "" || comic.category === selectedCategory;

    const matchesPublisher =
      selectedPublisher === "" || comic.publisher === selectedPublisher;

    const matchesCondition =
      selectedCondition === "" || comic.condition === selectedCondition;

    return (
      matchesSearch && matchesCategory && matchesPublisher && matchesCondition
    );
  });

  async function handleAddComic(newComic: Omit<Comic, "id">) {
    try {
      setSaving(true);
      setErrorMessage("");

      const savedComic = await addComic(newComic);

      setComics((previous) => [...previous, savedComic]);
      setCategories((previous) =>
        [...new Set([...previous, savedComic.category])].sort(),
      );
      setPublishers((previous) =>
        [...new Set([...previous, savedComic.publisher])].sort(),
      );
      setShowForm(false);
    } catch (error) {
      console.error("Error adding comic:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to add comic.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleEditComic(updatedComic: Omit<Comic, "id">) {
    if (!editingComic) return;

    try {
      setSaving(true);
      setErrorMessage("");

      const savedComic = await updateComic(editingComic.id, updatedComic);

      setComics((previous) =>
        previous.map((comic) =>
          comic.id === savedComic.id ? savedComic : comic,
        ),
      );
      setCategories((previous) =>
        [...new Set([...previous, savedComic.category])].sort(),
      );
      setPublishers((previous) =>
        [...new Set([...previous, savedComic.publisher])].sort(),
      );

      if (selectedComic?.id === savedComic.id) {
        setSelectedComic(savedComic);
      }

      setEditingComic(null);
    } catch (error) {
      console.error("Error updating comic:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update comic.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteComic() {
    if (!deletingComic) return;

    try {
      setSaving(true);
      setErrorMessage("");

      await deleteComic(deletingComic.id);

      setComics((previous) =>
        previous.filter((comic) => comic.id !== deletingComic.id),
      );

      if (selectedComic?.id === deletingComic.id) {
        setSelectedComic(null);
      }

      setDeletingComic(null);
    } catch (error) {
      console.error("Error deleting comic:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete comic.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancelForm() {
    setShowForm(false);
    setEditingComic(null);
  }

  return (
    <div className="comic-books-page">
      <header className="comic-books-header">
        <div>
          <h2>Comic Books</h2>
          <p>Manage your second-hand comic book catalogue.</p>
        </div>

        <Button
          onClick={() => {
            setEditingComic(null);
            setShowForm(true);
          }}
          disabled={saving}
        >
          + Add Comic
        </Button>
      </header>

      {errorMessage && (
        <p role="alert" className="error-message">
          Error: {errorMessage}
        </p>
      )}

      {showForm && (
        <ComicForm onSave={handleAddComic} onCancel={handleCancelForm} />
      )}

      {editingComic && (
        <ComicForm
          key={editingComic.id}
          initialComic={editingComic}
          onSave={handleEditComic}
          onCancel={handleCancelForm}
        />
      )}

      {saving && <p>Saving changes...</p>}

      <div className="comic-search">
        <input
          type="text"
          placeholder="Search by comic title or author..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      <div className="comic-filters">
        <select
          aria-label="Filter by category"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by publisher"
          value={selectedPublisher}
          onChange={(event) => setSelectedPublisher(event.target.value)}
        >
          <option value="">All Publishers</option>
          {publishers.map((publisher) => (
            <option key={publisher} value={publisher}>
              {publisher}
            </option>
          ))}
        </select>

        <select
          value={selectedCondition}
          onChange={(event) => setSelectedCondition(event.target.value)}
        >
          <option value="">All Conditions</option>
          <option value="New">New</option>
          <option value="Like New">Like New</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
          <option value="Poor">Poor</option> 
        </select>
      </div>

      {loading ? (
        <p>Loading comics...</p>
      ) : (
        <>
          <p>Showing {filteredComics.length} comic book(s)</p>

          <ComicList
            comics={filteredComics}
            onEdit={(comic) => {
              setShowForm(false);
              setSelectedComic(null);
              setEditingComic(comic);
            }}
            onDelete={(comic) => {
              setSelectedComic(null);
              setDeletingComic(comic);
            }}
            onDetails={(comic) => {
              setSelectedComic(comic);
            }}
          />
        </>
      )}

      {selectedComic && (
        <ComicDetails
          comic={selectedComic}
          onClose={() => setSelectedComic(null)}
        />
      )}

      {deletingComic && (
        <ComicDeleteDialog
          comic={deletingComic}
          onConfirm={handleDeleteComic}
          onCancel={() => setDeletingComic(null)}
        />
      )}
    </div>
  );
}

export default ComicBooksPage;
