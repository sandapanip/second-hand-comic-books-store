import type { Comic } from "../types";

interface ComicDetailsProps {
  comic: Comic;
  onClose: () => void;
}

function ComicDetails({ comic, onClose }: ComicDetailsProps) {
  return (
    <div className="comic-dialog-overlay">
      <div className="comic-details-dialog">
        <h2>Comic Details</h2>

        {comic.image && (
          <img
            src={comic.image}
            alt={comic.title}
            className="comic-details-image"
          />
        )}

        <div className="comic-details-content">
          <h3>{comic.title}</h3>
          <p>
            <strong>Author:</strong> {comic.author}
          </p>
          <p>
            <strong>Publisher:</strong> {comic.publisher}
          </p>
          <p>
            <strong>Category:</strong> {comic.category}
          </p>
          <p>
            <strong>Condition:</strong> {comic.condition}
          </p>
          <p className="comic-card-price">
            Price: EUR {comic.price.toFixed(2)}
          </p>
          <p>
            <strong>Description:</strong>
          </p>
          <p>{comic.description}</p>
        </div>

        <div className="comic-dialog-actions">
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ComicDetails;
