import type { Comic } from "../types";

interface ComicCardProps {
  comic: Comic;
  onEdit: (comic: Comic) => void;
  onDelete: (comic: Comic) => void;
  onDetails: (comic: Comic) => void;
}

function ComicCard({ comic, onEdit, onDelete, onDetails }: ComicCardProps) {
  return (
    <tr className="comic-table-row">
      <td className="comic-title-cell">
        <strong>{comic.title}</strong>
      </td>

      <td>{comic.author}</td>

      <td>{comic.publisher}</td>

      <td>
        <span className="comic-category-badge">{comic.category}</span>
      </td>

      <td>{comic.publication_year ?? "—"}</td>

      <td>{comic.condition}</td>

      <td className="comic-card-price">€{comic.price.toFixed(2)}</td>

      <td>
        <div className="comic-card-actions">
          <button
            type="button"
            className="comic-details-button"
            onClick={() => onDetails(comic)}
          >
            View Details
          </button>

          <button
            type="button"
            className="comic-edit-button"
            onClick={() => onEdit(comic)}
          >
            Edit
          </button>

          <button
            type="button"
            className="comic-delete-button"
            onClick={() => onDelete(comic)}
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

export default ComicCard;
