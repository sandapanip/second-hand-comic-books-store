import { useState } from "react";
import { Pencil, ShieldCheck } from "lucide-react";
import ProfilePicture from "../components/ProfilePicture";
import ProfileForm from "../components/ProfileForm";
import { useProfile } from "../hooks/useProfile";
import type { ProfileFormValues } from "../schemas/profileSchema";
import "../styles/profile.css";

export default function ProfilePage() {
  const {
    profile,
    saving,
    error,
    setError,
    uploadAvatar,
    updateProfile,
  } = useProfile();
  const [editing, setEditing] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [avatarResetKey, setAvatarResetKey] = useState(0);

  const initialValues: ProfileFormValues = {
    fullName: profile.fullName,
    phone: profile.phone,
    bio: profile.bio,
  };

  const handleSubmit = async (values: ProfileFormValues) => {
    setError(null);
    setSuccess(null);

    try {
      let avatarUrl: string | undefined;
      if (selectedAvatar) {
        avatarUrl = await uploadAvatar(selectedAvatar);
      }

      const updated = await updateProfile(values, avatarUrl);
      if (updated) {
        setSelectedAvatar(null);
        setEditing(false);
        setAvatarResetKey((value) => value + 1);
        setSuccess("Profile updated successfully.");
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not update your profile.",
      );
    }
  };

  return (
    <div className="profile-page">
      <section className="profile-summary-card">
        <ProfilePicture
          key={avatarResetKey}
          name={profile.fullName}
          currentUrl={profile.avatarUrl}
          onFileSelect={(file) => {
            setSelectedAvatar(file);
            setEditing(true);
            setSuccess(null);
            setError(null);
          }}
        />

        <div className="profile-summary-copy">
          <span className="profile-role">
            <ShieldCheck size={15} aria-hidden="true" />
            Administrator
          </span>
          <h1>{profile.fullName}</h1>
          <p>{profile.email}</p>
        </div>

        {!editing && (
          <button
            type="button"
            className="profile-button profile-button-primary profile-edit-button"
            onClick={() => setEditing(true)}
          >
            <Pencil size={16} aria-hidden="true" />
            Edit Profile
          </button>
        )}
      </section>

      {error && (
        <div className="profile-alert profile-alert-error" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="profile-alert profile-alert-success" role="status">
          {success}
        </div>
      )}

      {editing ? (
        <section className="profile-details-card">
          <div className="profile-section-heading">
            <h2>Edit Account Information</h2>
            <p>Update your personal and contact information.</p>
          </div>
          <ProfileForm
            email={profile.email}
            initialValues={initialValues}
            saving={saving}
            onSubmit={handleSubmit}
            onCancel={() => {
              setSelectedAvatar(null);
              setAvatarResetKey((value) => value + 1);
            }}
          />
        </section>
      ) : (
        <section className="profile-details-card">
          <div className="profile-section-heading">
            <h2>Account Information</h2>
          </div>
          <dl className="profile-details">
            <div>
              <dt>Full Name</dt>
              <dd>{profile.fullName}</dd>
            </div>
            <div>
              <dt>Email Address</dt>
              <dd>{profile.email}</dd>
            </div>
            <div>
              <dt>Phone Number</dt>
              <dd>{profile.phone || "Not provided"}</dd>
            </div>
            <div>
              <dt>Bio</dt>
              <dd>{profile.bio || "Not provided"}</dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
}
