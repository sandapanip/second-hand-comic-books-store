import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="chart-container">{children}</div>
  ),
  BarChart: ({ data }: { data: unknown[] }) => (
    <div data-testid="bar-chart">Chart rows: {data.length}</div>
  ),
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
}));

import InventoryChart from "./InventoryChart";
import RecentOrders from "./RecentOrders";

describe("InventoryChart", () => {
  it("renders inventory categories", () => {
    render(
      <InventoryChart
        data={[
          { category: "Superhero", comics: 8 },
          { category: "Horror", comics: 3 },
        ]}
      />,
    );

    expect(screen.getByTestId("chart-container")).toBeInTheDocument();
    expect(screen.getByText("Chart rows: 2")).toBeInTheDocument();
  });

  it("renders an empty inventory state", () => {
    render(<InventoryChart data={[]} />);

    expect(
      screen.getByText("No inventory information available."),
    ).toBeInTheDocument();
  });
});

describe("RecentOrders", () => {
  const orders = Array.from({ length: 6 }, (_, index) => ({
    id: String(index + 1),
    customer: `Customer ${index + 1}`,
    date: "15 Dec 2026",
    total: index + 10,
    status: "Completed" as const,
  }));

  it("renders only the five latest orders", () => {
    render(
      <MemoryRouter>
        <RecentOrders orders={orders} />
      </MemoryRouter>,
    );

    expect(screen.queryByText("Customer 6")).not.toBeInTheDocument();
    expect(screen.getByText("Customer 5")).toBeInTheDocument();
  });

  it("renders an empty orders state", () => {
    render(
      <MemoryRouter>
        <RecentOrders orders={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByText("No orders available yet.")).toBeInTheDocument();
  });
});
