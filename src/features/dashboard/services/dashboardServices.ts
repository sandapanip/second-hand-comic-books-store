import { supabase } from "../../../lib/supabaseClient";
import type {
  DashboardData,
  DashboardStatistics,
  InventoryCategory,
  OrderStatus,
  RecentOrder,
} from "../type";
import { dashboardDataSchema } from "../type";

function toError(error: unknown, fallback: string): Error {
  if (error instanceof Error) return error;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return new Error(error.message);
  }
  return new Error(fallback);
}

function getStockQuantity(comic: Record<string, unknown>): number {
  const stock = Number(
    comic.stock_quantity ?? comic.stock ?? comic.quantity,
  );

  return Number.isFinite(stock) && stock >= 0 ? stock : 1;
}

function getCategoryName(comic: Record<string, unknown>): string {
  const relation = comic.categories;
  const relatedCategory =
    Array.isArray(relation) ? relation[0] : relation;

  if (
    typeof relatedCategory === "object" &&
    relatedCategory !== null &&
    "name" in relatedCategory &&
    typeof relatedCategory.name === "string" &&
    relatedCategory.name.trim()
  ) {
    return relatedCategory.name.trim();
  }

  for (const key of ["category", "category_name", "genre"] as const) {
    const value = comic[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "Uncategorized";
}

async function getStatistics(): Promise<DashboardStatistics> {
  const [
    { count: totalComics, error: comicsError },
    { count: totalCustomers, error: customersError },
    { count: totalOrders, error: ordersError },
    { data: comics, error: inventoryError },
  ] = await Promise.all([
    supabase.from("comics").select("*", { count: "exact", head: true }),
    supabase.from("customers").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("comics").select("*"),
  ]);

  if (comicsError) throw toError(comicsError, "Could not load comic totals.");
  if (customersError) throw toError(customersError, "Could not load customer totals.");
  if (ordersError) throw toError(ordersError, "Could not load order totals.");
  if (inventoryError) throw toError(inventoryError, "Could not load inventory.");

  const inventoryValue = (comics ?? []).reduce((total, comic) => {
    const stock = getStockQuantity(comic as Record<string, unknown>);

    return (
      total +
      Number(comic.price ?? 0) * stock
    );
  }, 0);

  return {
    totalComics: totalComics ?? 0,
    totalCustomers: totalCustomers ?? 0,
    totalOrders: totalOrders ?? 0,
    inventoryValue,
  };
}

function normalizeStatus(status: unknown): OrderStatus {
  if (
    status === "Completed" ||
    status === "Pending" ||
    status === "Processing" ||
    status === "Cancelled"
  ) {
    return status;
  }

  return "Pending";
}

async function getRecentOrders(): Promise<RecentOrder[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*,customers(name)")
    .order("order_date", { ascending: false })
    .limit(5);

  if (error) throw toError(error, "Could not load recent orders.");

  return ((data ?? []) as Record<string, unknown>[]).map((order) => {
    const customerRelation = order.customers;
    const customer =
      Array.isArray(customerRelation)
        ? customerRelation[0] as { name?: unknown } | undefined
        : customerRelation as { name?: unknown } | null;

    const dateValue =
      order.order_date ??
      order.orderDate ??
      order.created_at ??
      order.date;

    const totalValue =
      order.total ??
      order.total_price ??
      order.totalPrice ??
      0;

    const parsedDate =
      typeof dateValue === "string" ? new Date(dateValue) : null;
    const formattedDate =
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? new Intl.DateTimeFormat("en-FI", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }).format(parsedDate)
        : "Unknown date";

    return {
      id: String(order.id),
      customer:
        typeof customer?.name === "string"
          ? customer.name
          : typeof order.customer_name === "string"
            ? order.customer_name
            : "Unknown customer",
      date: formattedDate,
      total: Number(totalValue),
      status: normalizeStatus(order.status),
    };
  });
}

async function getInventory(): Promise<InventoryCategory[]> {
  const { data, error } = await supabase
    .from("comics")
    .select("*,categories(name)");

  if (error) throw toError(error, "Could not load inventory.");

  const categoryTotals: Record<string, number> = {};

  for (const comic of data ?? []) {
    const record = comic as Record<string, unknown>;
    const category = getCategoryName(record);
    const stock = getStockQuantity(record);

    categoryTotals[category] =
      (categoryTotals[category] ?? 0) +
      stock;
  }

  return Object.entries(categoryTotals).map(([category, comics]) => ({
    category,
    comics,
  }));
}

async function getDashboardData(): Promise<DashboardData> {
  const [statistics, inventory, recentOrders] = await Promise.all([
    getStatistics(),
    getInventory(),
    getRecentOrders(),
  ]);

  return dashboardDataSchema.parse({
    statistics,
    inventory,
    recentOrders,
  });
}

export const dashboardService = {
  getStatistics,
  getInventory,
  getRecentOrders,
  getDashboardData,
};
