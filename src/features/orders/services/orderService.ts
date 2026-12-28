import { supabase } from "../../../lib/supabaseClient";
import { getComics } from "../../comics/services/comicService";
import type { Order, OrderItem, OrderStatus } from "../types";

export interface OrderCustomer {
  id: string;
  name: string;
}

export interface OrderComic {
  id: number;
  title: string;
  price: number;
}

export interface CreateOrderInput {
  customerId: string;
  employeeId: string;
  items: OrderItem[];
  totalPrice: number;
}

// Fetch customers from Supabase
async function getCustomers(): Promise<OrderCustomer[]> {
  const { data, error } = await supabase
    .from("customers")
    .select("id, name")
    .order("id", { ascending: true });

  if (error) throw error;

  return (data ?? []).map((customer) => ({
    id: String(customer.id),
    name: customer.name,
  }));
}

// Fetch comics using the existing Comic service
async function getOrderComics(): Promise<OrderComic[]> {
  const comics = await getComics();

  return comics.map((comic) => ({
    id: comic.id,
    title: comic.title,
    price: Number(comic.price),
  }));
}

// Create an order and save its items
async function createOrder(input: CreateOrderInput): Promise<string> {
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_id: Number(input.customerId),
      employee_id: input.employeeId,
      status: "New",
      order_date: new Date().toISOString(),
      total_price: input.totalPrice,
    })
    .select("id")
    .single();

  if (orderError) throw orderError;

  const orderItems = input.items.map((item) => ({
    order_id: order.id,
    comic_id: Number(item.comicId),
    quantity: item.quantity,
    unit_price: item.unitPrice,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemsError) {
    const { error: cleanupError } = await supabase
      .from("orders")
      .delete()
      .eq("id", order.id);

    if (cleanupError) {
      throw new Error(
        `Could not save order items: ${itemsError.message}. ` +
        `The incomplete order could not be deleted: ${cleanupError.message}`
      );
    }

    throw itemsError;
  }

  return String(order.id);
}


interface OrderRow {
  id: number;
  customer_id: number;
  status: string;
  order_date: string;
  total_price: number;
  customers: { name: string } | null;
  order_items: {
    comic_id: number;
    quantity: number;
    unit_price: number;
    comics: { title: string } | null;
  }[];
}

async function getOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      customer_id,
      status,
      order_date,
      total_price,
      customers(name),
      order_items(
        comic_id,
        quantity,
        unit_price,
        comics(title)
      )
    `)
    .order("order_date", { ascending: false });

  if (error) throw error;

  return ((data ?? []) as unknown as OrderRow[]).map((row) => ({
    id: String(row.id),
    customerId: String(row.customer_id),
    status: row.status as OrderStatus,
    orderDate: row.order_date,
    totalPrice: Number(row.total_price),
    items: row.order_items.map((item) => ({
      comicId: String(item.comic_id),
      title: item.comics?.title ?? "Unknown comic",
      quantity: item.quantity,
      unitPrice: Number(item.unit_price),
      subtotal: item.quantity * Number(item.unit_price),
    })),
  }));
}


async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", Number(orderId));

  if (error) throw error;
}


export const orderService = {
  getCustomers,
  getOrderComics,
  createOrder,
  getOrders,
  updateOrderStatus,
};