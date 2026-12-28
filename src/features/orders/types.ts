export type OrderStatus =
  | "New"
  | "Processing"
  | "Completed"
  | "Cancelled";

  export interface OrderItem {
  comicId: string;
  title: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  orderDate: string;
  totalPrice: number;
}