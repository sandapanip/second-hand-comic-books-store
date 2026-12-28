import { z } from "zod";

export const createOrderSchema = z.object({
  customerId: z.string().min(1, "Please select a customer."),
  items: z
    .array(
      z.object({
        comicId: z.string().min(1),
        title: z.string(),
        quantity: z.number().int().min(1),
        unitPrice: z.number().min(0),
        subtotal: z.number().min(0),
      }),
    )
    .min(1, "Please add at least one comic book."),
});

export type CreateOrderFormData = z.infer<typeof createOrderSchema>;
