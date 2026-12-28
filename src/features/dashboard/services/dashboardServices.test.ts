import { beforeEach, describe, expect, it, vi } from "vitest";

const supabaseMock = vi.hoisted(() => ({
  from: vi.fn(),
}));

vi.mock("../../../lib/supabaseClient", () => ({
  supabase: supabaseMock,
}));

import { dashboardService } from "./dashboardServices";

type MockTable = "comics" | "customers" | "orders";

function configureSupabase(options: {
  comics?: unknown[];
  comicCount?: number;
  customerCount?: number;
  orderCount?: number;
  orders?: unknown[];
  errors?: Partial<Record<MockTable, Error>>;
}) {
  supabaseMock.from.mockImplementation((table: MockTable) => {
    const select = vi.fn(
      (_columns?: unknown, queryOptions?: { count?: string; head?: boolean }) => {
        if (queryOptions?.head) {
          const count =
            table === "comics"
              ? options.comicCount ?? options.comics?.length ?? 0
              : table === "customers"
                ? options.customerCount ?? 0
                : options.orderCount ?? options.orders?.length ?? 0;

          return Promise.resolve({
            count,
            error: options.errors?.[table] ?? null,
          });
        }

        const queryBuilder = {
          order: vi.fn(() => queryBuilder),
          limit: vi.fn(() =>
            Promise.resolve({
              data: table === "orders" ? options.orders ?? [] : options.comics ?? [],
              error: options.errors?.[table] ?? null,
            }),
          ),
          then: (
            resolve: (value: unknown) => unknown,
            reject?: (reason: unknown) => unknown,
          ) =>
            Promise.resolve({
              data:
                table === "orders"
                  ? options.orders ?? []
                  : options.comics ?? [],
              error: options.errors?.[table] ?? null,
            }).then(resolve, reject),
        };

        return queryBuilder;
      },
    );

    return { select };
  });
}

describe("dashboardService", () => {
  beforeEach(() => {
    supabaseMock.from.mockReset();
  });

  it("fetches counts and calculates inventory value", async () => {
    configureSupabase({
      comicCount: 3,
      customerCount: 2,
      orderCount: 4,
      comics: [
        { price: 12.5, stock_quantity: 2 },
        { price: 20, stock: 1 },
        { price: 8 },
      ],
    });

    const result = await dashboardService.getStatistics();

    expect(result).toEqual({
      totalComics: 3,
      totalCustomers: 2,
      totalOrders: 4,
      inventoryValue: 53,
    });
  });

  it("groups inventory quantities by category", async () => {
    configureSupabase({
      comics: [
        { categories: { name: "Superhero" }, stock_quantity: 3 },
        { category_name: "Superhero", quantity: 2 },
        { genre: "Horror", stock: 1 },
        { category: "  ", price: 5 },
      ],
    });

    const result = await dashboardService.getInventory();

    expect(result).toEqual([
      { category: "Superhero", comics: 5 },
      { category: "Horror", comics: 1 },
      { category: "Uncategorized", comics: 1 },
    ]);
  });

  it("fetches at most five latest orders and formats each row", async () => {
    configureSupabase({
      orders: [
        {
          id: 10,
          customers: { name: "Ada" },
          order_date: "2026-12-14T10:00:00Z",
          total_price: 25,
          status: "Completed",
        },
        {
          id: 9,
          customer_name: "Grace",
          created_at: "2026-12-13T10:00:00Z",
          total: 14.5,
          status: "Unknown",
        },
      ],
    });

    const result = await dashboardService.getRecentOrders();

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      id: "10",
      customer: "Ada",
      total: 25,
      status: "Completed",
    });
    expect(result[1]).toMatchObject({
      id: "9",
      customer: "Grace",
      total: 14.5,
      status: "Pending",
    });
  });

  it("returns an empty dashboard dataset", async () => {
    configureSupabase({});

    const result = await dashboardService.getDashboardData();

    expect(result).toEqual({
      statistics: {
        totalComics: 0,
        totalCustomers: 0,
        totalOrders: 0,
        inventoryValue: 0,
      },
      inventory: [],
      recentOrders: [],
    });
  });

  it("throws when a Supabase request fails", async () => {
    configureSupabase({
      errors: {
        comics: new Error("Comics unavailable"),
      },
    });

    await expect(dashboardService.getStatistics()).rejects.toThrow(
      "Comics unavailable",
    );
  });
});
