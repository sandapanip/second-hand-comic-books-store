import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const dashboardMock = vi.hoisted(() => ({
  useDashboard: vi.fn(),
}));

vi.mock("../hooks/useDashboard", () => ({
  useDashboard: dashboardMock.useDashboard,
}));

vi.mock("../components/InventoryChart", () => ({
  default: ({ data }: { data: unknown[] }) => (
    <section>Inventory chart: {data.length}</section>
  ),
}));

vi.mock("../components/RecentOrders", () => ({
  default: ({ orders }: { orders: unknown[] }) => (
    <section>Recent orders: {orders.length}</section>
  ),
}));

vi.mock("../components/QuickActions", () => ({
  default: () => <section>Quick actions</section>,
}));

import Dashboard from "./DashboardPage";

function renderDashboard() {
  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );
}

describe("DashboardPage", () => {
  beforeEach(() => {
    dashboardMock.useDashboard.mockReset();
  });

  it("shows a loading indicator", () => {
    dashboardMock.useDashboard.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderDashboard();

    expect(screen.getByRole("status")).toHaveTextContent("Loading dashboard");
  });

  it("shows an error and retry button", () => {
    const refetch = vi.fn();
    dashboardMock.useDashboard.mockReturnValue({
      data: undefined,
      isLoading: false,
      isFetching: false,
      isError: true,
      error: new Error("Supabase is unavailable"),
      refetch,
    });

    renderDashboard();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to load dashboard: Supabase is unavailable",
    );
  });

  it("shows the empty state when all dashboard data is empty", () => {
    dashboardMock.useDashboard.mockReturnValue({
      data: {
        statistics: {
          totalComics: 0,
          totalCustomers: 0,
          totalOrders: 0,
          inventoryValue: 0,
        },
        inventory: [],
        recentOrders: [],
      },
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderDashboard();

    expect(screen.getByText("No store data yet")).toBeInTheDocument();
    expect(screen.getByText("Inventory chart: 0")).toBeInTheDocument();
    expect(screen.getByText("Recent orders: 0")).toBeInTheDocument();
  });

  it("renders dashboard statistics and data", () => {
    dashboardMock.useDashboard.mockReturnValue({
      data: {
        statistics: {
          totalComics: 12,
          totalCustomers: 4,
          totalOrders: 7,
          inventoryValue: 240,
        },
        inventory: [{ category: "Superhero", comics: 12 }],
        recentOrders: [
          {
            id: "1",
            customer: "Ada",
            date: "15 Dec 2026",
            total: 25,
            status: "Completed",
          },
        ],
      },
      isLoading: false,
      isFetching: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderDashboard();

    expect(screen.getByText("Refreshing dashboard...")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText("Inventory chart: 1")).toBeInTheDocument();
    expect(screen.getByText("Recent orders: 1")).toBeInTheDocument();
  });
});
