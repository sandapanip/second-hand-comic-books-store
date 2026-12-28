import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { supabase } from "../../../lib/supabaseClient";
import type { ProfileFormValues } from "../schemas/profileSchema";

const AVATAR_BUCKET = "avatars";

export function useProfile() {
  const { user, setUserFromUpdate, refreshUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [employeeData, setEmployeeData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (!user) {
      setEmployeeData(null);
      return;
    }

    let active = true;

    supabase
      .from("employees")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active) {
          setEmployeeData(data);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  const profile = useMemo(
    () => ({
      fullName:
        typeof employeeData?.full_name === "string"
          ? employeeData.full_name
          : typeof user?.user_metadata?.fullName === "string"
          ? user.user_metadata.fullName
          : typeof user?.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : user?.email?.split("@")[0] ?? "",
      phone:
        typeof employeeData?.phone === "string"
          ? employeeData.phone
          : typeof user?.user_metadata?.phone === "string"
          ? user.user_metadata.phone
          : "",
      bio:
        typeof employeeData?.bio === "string"
          ? employeeData.bio
          : typeof user?.user_metadata?.bio === "string"
          ? user.user_metadata.bio
          : "",
      avatarUrl:
        typeof employeeData?.avatar_url === "string"
          ? employeeData.avatar_url
          : typeof user?.user_metadata?.avatar_url === "string"
          ? user.user_metadata.avatar_url
          : null,
      email: user?.email ?? "",
    }),
    [employeeData, user],
  );

  const uploadAvatar = useCallback(
    async (file: File): Promise<string> => {
      if (!user) {
        throw new Error("You must be signed in to update your profile.");
      }

      if (!file.type.startsWith("image/")) {
        throw new Error("Please select an image file.");
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Profile pictures must be 5 MB or smaller.");
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        throw new Error(
          "Could not upload the profile picture. Make sure the Supabase storage bucket named \"avatars\" exists.",
        );
      }

      const { data } = supabase.storage
        .from(AVATAR_BUCKET)
        .getPublicUrl(filePath);

      return data.publicUrl;
    },
    [user],
  );

  const updateProfile = useCallback(
    async (values: ProfileFormValues, avatarUrl?: string) => {
      setSaving(true);
      setError(null);

      try {
        if (!user) {
          throw new Error("You must be signed in to update your profile.");
        }

        const nextAvatarUrl =
          avatarUrl ??
          (typeof employeeData?.avatar_url === "string"
            ? employeeData.avatar_url
            : typeof user.user_metadata?.avatar_url === "string"
              ? user.user_metadata.avatar_url
              : null);

        const authUpdate = supabase.auth.updateUser({
          data: {
            name: values.fullName,
            fullName: values.fullName,
            full_name: values.fullName,
            phone: values.phone,
            bio: values.bio,
            ...(nextAvatarUrl ? { avatar_url: nextAvatarUrl } : {}),
          },
        });

        const employeeUpdate = supabase
          .from("employees")
          .upsert(
            {
              id: user.id,
              full_name: values.fullName,
              email: user.email,
              role:
                typeof employeeData?.role === "string"
                  ? employeeData.role
                  : "Administrator",
              phone: values.phone,
              bio: values.bio,
              ...(nextAvatarUrl ? { avatar_url: nextAvatarUrl } : {}),
            },
            { onConflict: "id" },
          );

        const [authResult, employeeResult] = await Promise.all([
          authUpdate,
          employeeUpdate,
        ]);

        if (authResult.error) {
          throw authResult.error;
        }

        if (employeeResult.error) {
          throw new Error(
            `The Auth profile was updated, but the employee record was not updated: ${employeeResult.error.message}`,
          );
        }

        if (authResult.data.user) {
          setUserFromUpdate(authResult.data.user);
          setEmployeeData((current) => ({
            ...current,
            id: user.id,
            full_name: values.fullName,
            email: user.email,
            role:
              typeof current?.role === "string"
                ? current.role
                : "Administrator",
            phone: values.phone,
            bio: values.bio,
            ...(nextAvatarUrl ? { avatar_url: nextAvatarUrl } : {}),
          }));
        } else {
          await refreshUser();
        }

        return true;
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Could not update your profile.",
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [employeeData, refreshUser, setUserFromUpdate, user],
  );

  return {
    profile,
    saving,
    error,
    setError,
    uploadAvatar,
    updateProfile,
  };
}
