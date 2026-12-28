import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, UserRound } from "lucide-react";

type ProfilePictureProps = {
  name: string;
  currentUrl: string | null;
  onFileSelect: (file: File) => void;
};

export default function ProfilePicture({
  name,
  currentUrl,
  onFileSelect,
}: ProfilePictureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    onFileSelect(file);
  };

  const imageUrl = previewUrl ?? currentUrl;

  return (
    <div className="profile-picture-section">
      <button
        type="button"
        className="profile-picture"
        onClick={() => inputRef.current?.click()}
        aria-label="Change profile picture"
      >
        {imageUrl ? (
          <img src={imageUrl} alt={`${name}'s profile`} />
        ) : (
          <UserRound size={48} aria-hidden="true" />
        )}
        <span className="profile-picture-camera">
          <Camera size={16} aria-hidden="true" />
        </span>
      </button>

      <input
        ref={inputRef}
        className="profile-picture-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
      />

      <p>JPG, PNG or WebP. Maximum 5 MB.</p>
    </div>
  );
}
