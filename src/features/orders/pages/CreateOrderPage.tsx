import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../../context/AuthContext";
import { orderService } from "../services/orderService";
import { orderKeys } from "../hooks/useOrders";
import {
  createOrderSchema,
  type CreateOrderFormData,
} from "../schemas/createOrderSchema";
import type { OrderItem } from "../types";
import "../../../styles/CommonStyles.css";

export default function CreateOrderPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, loading: authLoading } = useAuth();

  const [selectedComicId, setSelectedComicId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateOrderFormData>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      customerId: "",
      items: [],
    },
  });

  const customersQuery = useQuery({
    queryKey: ["order-customers"],
    queryFn: orderService.getCustomers,
    staleTime: 1000 * 60,
  });

  const comicsQuery = useQuery({
    queryKey: ["order-comics"],
    queryFn: orderService.getOrderComics,
    staleTime: 1000 * 60,
  });

  const customers = customersQuery.data ?? [];
  const comics = comicsQuery.data ?? [];

  const totalPrice = items.reduce(
    (total, item) => total + item.subtotal,
    0,
  );

  const createOrderMutation = useMutation({
    mutationFn: (customerId: string) => {
      if (!user?.id) {
        throw new Error("You must be logged in to create an order.");
      }

      return orderService.createOrder({
        customerId,
        employeeId: user.id,
        items,
        totalPrice,
      });
    },
    onSuccess: async (orderId) => {
      await queryClient.invalidateQueries({ queryKey: orderKeys.all });
      navigate(`/orders/${orderId}`);
    },
    onError: (error: Error) => {
      setErrorMessage(error.message);
    },
  });

  function handleAddComic() {
    const selectedComic = comics.find(
      (comic) => comic.id === Number(selectedComicId),
    );

    if (!selectedComic || quantity < 1) return;

    const existingItem = items.find(
      (item) => item.comicId === String(selectedComic.id),
    );

    const updatedItems = existingItem
      ? items.map((item) =>
          item.comicId === String(selectedComic.id)
            ? {
                ...item,
                quantity: item.quantity + quantity,
                subtotal: (item.quantity + quantity) * item.unitPrice,
              }
            : item,
        )
      : [
          ...items,
          {
            comicId: String(selectedComic.id),
            title: selectedComic.title,
            quantity,
            unitPrice: selectedComic.price,
            subtotal: selectedComic.price * quantity,
          },
        ];

    setItems(updatedItems);
    setValue("items", updatedItems, {
      shouldValidate: true,
    });

    setSelectedComicId("");
    setQuantity(1);
    setErrorMessage("");
  }

  function handleRemoveComic(comicId: string) {
    const updatedItems = items.filter(
      (item) => item.comicId !== comicId,
    );

    setItems(updatedItems);
    setValue("items", updatedItems, {
      shouldValidate: true,
    });
  }

  function handleCreateOrder(data: CreateOrderFormData) {
    setErrorMessage("");

    if (!user?.id) {
      setErrorMessage("You must be logged in to create an order.");
      return;
    }

    createOrderMutation.mutate(data.customerId);
  }

  if (authLoading || customersQuery.isLoading || comicsQuery.isLoading) {
    return (
      <main className="orders-page">
        <p>Loading order form...</p>
      </main>
    );
  }

  if (customersQuery.error || comicsQuery.error) {
    return (
      <main className="orders-page">
        <p role="alert">
          Unable to load form data:{" "}
          {customersQuery.error?.message ?? comicsQuery.error?.message}
        </p>
      </main>
    );
  }

  return (
    <main className="orders-page">
      <h1 className="h1">Create New Order</h1>

      <p className="orders-description">
        Select a customer and add comic books to create a new order.
      </p>

      {errorMessage && (
        <p role="alert" className="error-message">
          {errorMessage}
        </p>
      )}

      {createOrderMutation.isError && (
        <p role="alert" className="error-message">
          Unable to create order: {createOrderMutation.error.message}
        </p>
      )}

      <form onSubmit={handleSubmit(handleCreateOrder)}>
        <section className="create-order-section">
          <h2>Customer Information</h2>

          <div className="form-field">
            <label htmlFor="customer">Select Customer</label>

            <select
              id="customer"
              className="input"
              {...register("customerId")}
              required
            >
              <option value="">Choose a customer</option>

              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>

            {errors.customerId && (
              <p role="alert" className="error-message">
                {errors.customerId.message}
              </p>
            )}
          </div>
        </section>

        <section className="create-order-section">
          <h2>Comic Books</h2>

          <div className="form-field">
            <label htmlFor="comic">Select Comic Book</label>

            <select
              id="comic"
              className="input"
              value={selectedComicId}
              onChange={(event) => {
                setSelectedComicId(event.target.value);
                setErrorMessage("");
              }}
            >
              <option value="">Choose a comic book</option>

              {comics.map((comic) => (
                <option key={comic.id} value={comic.id}>
                  {comic.title} - {"\u20AC"}{comic.price.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="quantity">Quantity</label>

            <input
              id="quantity"
              className="input"
              type="number"
              min="1"
              value={quantity}
              onChange={(event) =>
                setQuantity(Math.max(1, Number(event.target.value)))
              }
            />
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={handleAddComic}
            disabled={!selectedComicId}
          >
            Add Comic
          </button>
        </section>

        <section className="create-order-section">
          <h2>Order Summary</h2>

          {items.length === 0 ? (
            <p>No comic books added yet.</p>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Comic Book</th>
                  <th>Unit Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.comicId}>
                    <td>{item.title}</td>
                    <td>{"\u20AC"}{item.unitPrice.toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td>{"\u20AC"}{item.subtotal.toFixed(2)}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleRemoveComic(item.comicId)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {errors.items && (
            <p role="alert" className="error-message">
              {errors.items.message}
            </p>
          )}

          <h3>Total: {"\u20AC"}{totalPrice.toFixed(2)}</h3>

          <button
            type="submit"
            className="primary-button"
            disabled={createOrderMutation.isPending}
          >
            {createOrderMutation.isPending ? "Creating Order..." : "Create Order"}
          </button>
        </section>
      </form>
    </main>
  );
}
