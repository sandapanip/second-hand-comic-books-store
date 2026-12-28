import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  profileSchema,
  type ProfileFormValues,
} from "../schemas/profileSchema";

type ProfileFormProps = {
  email: string;
  initialValues: ProfileFormValues;
  saving: boolean;
  onSubmit: (values: ProfileFormValues) => void;
  onCancel: () => void;
};

export default function ProfileForm({
  email,
  initialValues,
  saving,
  onSubmit,
  onCancel,
}: ProfileFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  return (
    <form
      className="profile-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="profile-form-grid">
        <div className="form-field">
          <label className="label" htmlFor="fullName">
            Full Name
          </label>
          <input
            id="fullName"
            className="input"
            type="text"
            autoComplete="name"
            {...register("fullName")}
          />
          {errors.fullName && (
            <span className="profile-field-error">
              {errors.fullName.message}
            </span>
          )}
        </div>

        <div className="form-field">
          <label className="label" htmlFor="email">
            Email Address
          </label>
          <input
            id="email"
            className="input"
            type="email"
            value={email}
            disabled
          />
        </div>

        <div className="form-field">
          <label className="label" htmlFor="phone">
            Phone Number
          </label>
          <input
            id="phone"
            className="input"
            type="tel"
            autoComplete="tel"
            placeholder="+1 555 123 4567"
            {...register("phone")}
          />
          {errors.phone && (
            <span className="profile-field-error">
              {errors.phone.message}
            </span>
          )}
        </div>

        <div className="form-field profile-bio-field">
          <label className="label" htmlFor="bio">
            Bio
          </label>
          <textarea
            id="bio"
            className="profile-textarea"
            rows={4}
            placeholder="Tell us a little about yourself"
            {...register("bio")}
          />
          {errors.bio && (
            <span className="profile-field-error">
              {errors.bio.message}
            </span>
          )}
        </div>
      </div>

      <div className="profile-form-actions">
        <button
          type="button"
          className="profile-button profile-button-secondary"
          onClick={() => {
            reset(initialValues);
            onCancel();
          }}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="profile-button profile-button-primary"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
