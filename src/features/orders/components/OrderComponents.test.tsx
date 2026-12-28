import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import OrderList from "./OrderList";
import type { Order } from "../types";

const order: Order = {
  id: "3",
  customerId: "12",
  items: [
    {
      comicId: "1",
      title: "Batman",
      quantity: 2,
      unitPrice: 10,
      subtotal: 20,
    },
  ],
  status: "Processing",
  orderDate: "2026-12-15",
  totalPrice: 20,
};

describe("OrderList", () => {
  it("renders an empty state", () => {
    render(
      <MemoryRouter>
        <OrderList orders={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByText("No orders found.")).toBeInTheDocument();
  });

  it("renders order values and status", () => {
    render(
      <MemoryRouter>
        <OrderList orders={[order]} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Order List")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("2026-12-15")).toBeInTheDocument();
    expect(screen.getByText("€20.00")).toBeInTheDocument();
    expect(screen.getByText("Processing")).toBeInTheDocument();
  });

  it("provides an order details link", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <OrderList orders={[order]} />
      </MemoryRouter>,
    );

    const orderLink = screen.getByRole("button", { name: "3" });
    expect(orderLink).toBeInTheDocument();
    await user.click(orderLink);
  });

  it("contains an order with no items", () => {
    render(
      <MemoryRouter>
        <OrderList
          orders={[
            {
              ...order,
              items: [],
            },
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
