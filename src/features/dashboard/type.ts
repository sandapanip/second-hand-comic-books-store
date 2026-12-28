
import type { LucideIcon } from "lucide-react";
import { z } from "zod";

export type DashboardStatistics = {
  totalComics: number;
  totalCustomers: number;
  totalOrders: number;
  inventoryValue: number;
}

export type InventoryCategory = {
  category: string;
  comics: number;
}

export type RecentOrder = {
  id: string;
  customer: string;
  date: string;
  total: number;
  status: OrderStatus;
}

export type OrderStatus =
  | "Completed"
  | "Pending"
  | "Processing"
  | "Cancelled";


export type StatCardData = {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  iconBackground: string;
  iconColor: string;
}

export type DashboardData = {
  statistics: DashboardStatistics;
  inventory: InventoryCategory[];
  recentOrders: RecentOrder[];
}

export type QuickAction = {
  title: string;
  description: string;
  icon: LucideIcon;
  path: string;
}

export const dashboardStatisticsSchema = z.object({
  totalComics: z.number().nonnegative(),
  totalCustomers: z.number().nonnegative(),
  totalOrders: z.number().nonnegative(),
  inventoryValue: z.number().nonnegative(),
});

export const inventoryCategorySchema = z.object({
  category: z.string().trim().min(1),
  comics: z.number().nonnegative(),
});

export const orderStatusSchema = z.enum([
  "Completed",
  "Pending",
  "Processing",
  "Cancelled",
]);

export const recentOrderSchema = z.object({
  id: z.string().trim().min(1),
  customer: z.string().trim().min(1),
  date: z.string().trim().min(1),
  total: z.number().nonnegative(),
  status: orderStatusSchema,
});

export const dashboardDataSchema = z.object({
  statistics: dashboardStatisticsSchema,
  inventory: z.array(inventoryCategorySchema),
  recentOrders: z.array(recentOrderSchema),
});
