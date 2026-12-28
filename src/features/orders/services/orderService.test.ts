import { beforeEach, describe, expect, it, vi } from "vitest";

const supabaseMock = vi.hoisted(() => ({
  from: vi.fn(),
}));

vi.mock("../../../lib/supabaseClient", () => ({
  supabase: supabaseMock,
}));

vi.mock("../../comics/services/comicService", () => ({
  getComics: vi.fn(),
}));

import { orderService } from "./orderService";

function createBuilder(result: {
  data?: unknown;
  error?: unknown;
}) {
  const builder: Record<string, unknown> = {};
  builder.select = vi.fn(() => builder);
  builder.insert = vi.fn(() => builder);
  builder.update = vi.fn(() => builder);
  builder.delete = vi.fn(() => builder);
  builder.eq = vi.fn(() => builder);
  builder.order = vi.fn(() => builder);
  builder.single = vi.fn(() =>
    Promise.resolve({
      data: result.data ?? null,
      error: result.error ?? null,
    }),
  );
  builder.then = (
    resolve: (value: unknown) => unknown,
    reject?: (reason: unknown) => unknown,
  ) =>
    Promise.resolve({
      data: result.data ?? null,
      error: result.error ?? null,
    }).then(resolve, reject);

  return builder;
}

describe("orderService", () => {
  beforeEach(() => {
    supabaseMock.from.mockReset();
  });

  it("fetches and maps orders", async () => {
    const row = {
      id: 3,
      customer_id: 12,
      status: "Processing",
      order_date: "2026-12-15",
      total_price: 20,
      customers: { name: "Ada" },
      order_items: [
        {
          comic_id: 1,
          quantity: 2,
          unit_price: 10,
          comics: { title: "Batman" },
        },
      ],
    };
    supabaseMock.from.mockReturnValue(createBuilder({ data: [row] }));

    const result = await orderService.getOrders();

    expect(result).toEqual([
      {
        id: "3",
        customerId: "12",
        status: "Processing",
        orderDate: "2026-12-15",
        totalPrice: 20,
        items: [
          {
            comicId: "1",
            title: "Batman",
            quantity: 2,
            unitPrice: 10,
            subtotal: 20,
          },
        ],
      },
    ]);
  });

  it("throws when fetching orders fails", async () => {
    supabaseMock.from.mockReturnValue(
      createBuilder({ error: new Error("Orders unavailable") }),
    );

    await expect(orderService.getOrders()).rejects.toThrow(
      "Orders unavailable",
    );
  });

  it("updates an order status", async () => {
    const builder = createBuilder({ data: null });
    supabaseMock.from.mockReturnValue(builder);

    await orderService.updateOrderStatus("3", "Completed");

    expect(builder.update).toHaveBeenCalledWith({ status: "Completed" });
    expect(builder.eq).toHaveBeenCalledWith("id", 3);
  });

  it("throws when updating an order fails", async () => {
    supabaseMock.from.mockReturnValue(
      createBuilder({ error: new Error("Update failed") }),
    );

    await expect(
      orderService.updateOrderStatus("3", "Cancelled"),
    ).rejects.toThrow("Update failed");
  });
});
