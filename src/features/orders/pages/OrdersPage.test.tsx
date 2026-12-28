import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ordersMock = vi.hoisted(() => ({
  useOrdersQuery: vi.fn(),
}));

vi.mock("../hooks/useOrders", () => ({
  useOrdersQuery: ordersMock.useOrdersQuery,
}));

import OrdersPage from "./OrdersPage";

describe("OrdersPage", () => {
  beforeEach(() => {
    ordersMock.useOrdersQuery.mockReset();
  });

  it("shows loading state", () => {
    ordersMock.useOrdersQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    });

    render(
      <MemoryRouter>
        <OrdersPage />
      </MemoryRouter>,
    );

    expect(screen.getByText("Loading orders...")).toBeInTheDocument();
  });

  it("shows query error", () => {
    ordersMock.useOrdersQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error("Orders unavailable"),
    });

    render(
      <MemoryRouter>
        <OrdersPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to load orders: Orders unavailable",
    );
  });

  it("renders order list and create order action", () => {
    ordersMock.useOrdersQuery.mockReturnValue({
      data: [
        {
          id: "1",
          customerId: "10",
          items: [],
          status: "New",
          orderDate: "2026-12-15",
          totalPrice: 25,
        },
      ],
      isLoading: false,
      error: null,
    });

    render(
      <MemoryRouter>
        <OrdersPage />
      </MemoryRouter>,
    );

    expect(screen.getByText("Orders")).toBeInTheDocument();
    expect(screen.getByText("+ Create Order")).toBeInTheDocument();
    expect(screen.getByText("Order List")).toBeInTheDocument();
  });
});
