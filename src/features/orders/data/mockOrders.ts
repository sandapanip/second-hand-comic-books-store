import type { Order } from "../types";

export const mockOrders: Order[] = [
  {
    id: "ORD-001",
    customerId: "CUST-001",
    items: [
      {
        comicId: "COMIC-001",
        title: "Spider-Man",
        quantity: 2,
        unitPrice: 12,
        subtotal: 24,
      },
    ],
    status: "New",
    orderDate: "2026-11-08",
    totalPrice: 24,
  },
  {
    id: "ORD-002",
    customerId: "CUST-002",
    items: [
      {
        comicId: "COMIC-002",
        title: "Batman",
        quantity: 1,
        unitPrice: 15,
        subtotal: 15,
      },
      {
        comicId: "COMIC-003",
        title: "Superman",
        quantity: 2,
        unitPrice: 10,
        subtotal: 20,
      },
    ],
    status: "Processing",
    orderDate: "2026-11-09",
    totalPrice: 35,
  },
  {
    id: "ORD-003",
    customerId: "CUST-003",
    items: [
      {
        comicId: "COMIC-004",
        title: "The Avengers",
        quantity: 1,
        unitPrice: 18,
        subtotal: 18,
      },
    ],
    status: "Completed",
    orderDate: "2026-11-09",
    totalPrice: 18,
  },
  {
    id: "ORD-004",
    customerId: "CUST-004",
    items: [
      {
        comicId: "COMIC-005",
        title: "Iron Man",
        quantity: 3,
        unitPrice: 8,
        subtotal: 24,
      },
    ],
    status: "Cancelled",
    orderDate: "2026-11-10",
    totalPrice: 24,
  },
  {
    id: "ORD-005",
    customerId: "CUST-005",
    items: [
      {
        comicId: "COMIC-006",
        title: "Wonder Woman",
        quantity: 2,
        unitPrice: 14,
        subtotal: 28,
      },
    ],
    status: "New",
    orderDate: "2026-11-11",
    totalPrice: 28,
  },
];