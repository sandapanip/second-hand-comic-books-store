import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const themeMock = vi.hoisted(() => ({
  setTheme: vi.fn(),
}));

vi.mock("../hooks/useTheme", () => ({
  useTheme: () => ({
    theme: "light",
    setTheme: themeMock.setTheme,
  }),
}));

import SettingsPage from "./SettingsPage";

describe("SettingsPage", () => {
  beforeEach(() => {
    themeMock.setTheme.mockReset();
  });

  it("renders appearance and notification sections", () => {
    render(<SettingsPage />);

    expect(screen.getByText("Appearance")).toBeInTheDocument();
    expect(screen.getByText("Notifications")).toBeInTheDocument();
  });

  it("changes theme", async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    await user.click(screen.getByRole("radio", { name: "Dark" }));

    expect(themeMock.setTheme).toHaveBeenCalledWith("dark");
  });

  it("toggles a notification preference", async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const toggle = screen.getByRole("switch", {
      name: "New order notifications: enabled",
    });

    await user.click(toggle);

    expect(
      screen.getByRole("switch", {
        name: "New order notifications: disabled",
      }),
    ).toBeInTheDocument();
  });
});
