import { useState } from "react";

type NotificationPreference = {
  id: string;
  label: string;
  enabled: boolean;
};

const STORAGE_KEY = "comic-store-notification-settings";

const defaultPreferences: NotificationPreference[] = [
  { id: "newOrders", label: "New order notifications", enabled: true },
  { id: "lowStock", label: "Low stock alerts", enabled: true },
  { id: "outOfStock", label: "Out-of-stock alerts", enabled: true },
  { id: "email", label: "Email notifications", enabled: true },
];

function getInitialPreferences(): NotificationPreference[] {
  const savedPreferences = localStorage.getItem(STORAGE_KEY);

  if (!savedPreferences) {
    return defaultPreferences;
  }

  try {
    const savedValues = JSON.parse(savedPreferences) as Record<string, boolean>;

    return defaultPreferences.map((preference) => ({
      ...preference,
      enabled:
        typeof savedValues[preference.id] === "boolean"
          ? savedValues[preference.id]
          : preference.enabled,
    }));
  } catch {
    return defaultPreferences;
  }
}

export default function NotificationSettings() {
  const [preferences, setPreferences] =
    useState<NotificationPreference[]>(getInitialPreferences);

  const togglePreference = (id: string) => {
    setPreferences((currentPreferences) => {
      const updatedPreferences = currentPreferences.map((preference) =>
        preference.id === id
          ? { ...preference, enabled: !preference.enabled }
          : preference,
      );

      const savedValues = Object.fromEntries(
        updatedPreferences.map((preference) => [
          preference.id,
          preference.enabled,
        ]),
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedValues));

      return updatedPreferences;
    });
  };

  return (
    <div className="notification-settings">
      {preferences.map((preference) => (
        <div className="notification-setting-row" key={preference.id}>
          <span>{preference.label}</span>

          <button
            type="button"
            role="switch"
            aria-checked={preference.enabled}
            aria-label={`${preference.label}: ${
              preference.enabled ? "enabled" : "disabled"
            }`}
            className={`settings-toggle ${
              preference.enabled ? "settings-toggle-active" : ""
            }`}
            onClick={() => togglePreference(preference.id)}
          >
            <span className="settings-toggle-thumb" />
          </button>
        </div>
      ))}
    </div>
  );
}
