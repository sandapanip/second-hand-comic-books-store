import type { Comic } from "../types";
import ComicCard from "./ComicCard";

interface ComicListProps {
  comics: Comic[];
  onEdit: (comic: Comic) => void;
  onDelete: (comic: Comic) => void;
  onDetails: (comic: Comic) => void;
}

function ComicList({ comics, onEdit, onDelete, onDetails }: ComicListProps) {
  if (comics.length === 0) {
    return (
      <div className="comic-empty-state">
        <h3>No comic books available yet.</h3>
        <p>Add your first comic book to get started.</p>
      </div>
    );
  }

  return (
    <div className="comic-list-container">
      <h3 className="comic-list-title">Comic List</h3>

      <div className="comic-table-wrapper">
        <table className="comic-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Publisher</th>
              <th>Category</th>
              <th>Year</th>
              <th>Condition</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {comics.map((comic) => (
              <ComicCard
                key={comic.id}
                comic={comic}
                onEdit={onEdit}
                onDelete={onDelete}
                onDetails={onDetails}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ComicList;
