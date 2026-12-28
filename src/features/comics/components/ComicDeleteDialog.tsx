import type { Comic } from "../types";

interface ComicDeleteDialogProps {
  comic: Comic;
  onConfirm: () => void;
  onCancel: () => void;
}

function ComicDeleteDialog({
  comic,
  onConfirm,
  onCancel,
}: ComicDeleteDialogProps) {
  return (
    <div className="comic-dialog-overlay">
      <div className="comic-delete-dialog">
        <h3>Delete Comic</h3>

        <p>
          Are you sure you want to delete
          <strong> {comic.title}</strong>?
        </p>

        <p>This action cannot be undone.</p>

        <div className="comic-dialog-actions">
          <button type="button" onClick={onConfirm}>
            Confirm
          </button>

          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default ComicDeleteDialog;
