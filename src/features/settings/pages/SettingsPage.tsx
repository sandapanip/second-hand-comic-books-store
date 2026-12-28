import SettingsSection from "../components/SettingsSection";
import ThemeSelector from "../components/ThemeSelector";
import NotificationSettings from "../components/NotificationSettings";
import { useTheme } from "../hooks/useTheme";
import "../styles/settings.css";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="settings-page">
      <SettingsSection
        title="Appearance"
        description="Choose how Comic Store looks on this device."
      >
        <ThemeSelector value={theme} onChange={setTheme} />
      </SettingsSection>

      <SettingsSection
        title="Notifications"
        description="Choose which store notifications you want to receive."
      >
        <NotificationSettings />
      </SettingsSection>
    </div>
  );
}
