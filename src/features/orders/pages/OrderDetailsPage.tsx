import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Button from "../../../components/common/Button";
import { useOrdersQuery, orderKeys } from "../hooks/useOrders";
import { orderService } from "../services/orderService";
import "../../../styles/CommonStyles.css";
import type { OrderStatus } from "../types";

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: orders = [], isLoading, error } = useOrdersQuery();

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: OrderStatus;
    }) => orderService.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });

  if (isLoading) {
    return (
      <main className="orders-page">
        <p>Loading order details...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="orders-page">
        <p role="alert">Unable to load order details: {error.message}</p>
        <Button onClick={() => navigate("/orders")}>
          Back to Orders
        </Button>
      </main>
    );
  }

  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return (
      <main className="orders-page">
        <h1 className="h1">Order Not Found</h1>
        <p>The requested order could not be found.</p>
        <Button onClick={() => navigate("/orders")}>
          Back to Orders
        </Button>
      </main>
    );
  }

  return (
    <main className="orders-page">
      <div className="orders-header">
        <div>
          <h1 className="h1">Order Details</h1>
          <p className="orders-description">
            Details for order {order.id}
          </p>
        </div>

        <Button onClick={() => navigate("/orders")}>
          Back to Orders
        </Button>
      </div>

      <section className="order-details-section">
        <div className="order-details-card">
          <h2>Order Information</h2>

          <p>
            <strong>Order ID:</strong> {order.id}
          </p>

          <p>
            <strong>Order Date:</strong> {order.orderDate}
          </p>

          <p>
            <strong>Current Status:</strong> {order.status}
          </p>

          <div className="order-status-update">
            <label htmlFor="order-status">Update Status</label>

            <select
              id="order-status"
              value={order.status}
              disabled={statusMutation.isPending}
              onChange={(event) =>
                statusMutation.mutate({
                  id: order.id,
                  status: event.target.value as OrderStatus,
                })
              }
            >
              <option value="New">New</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            {statusMutation.isPending && <p>Updating status...</p>}

            {statusMutation.isError && (
              <p role="alert">
                Unable to update status: {statusMutation.error.message}
              </p>
            )}
          </div>
        </div>

        <div className="order-details-card">
          <h2>Customer Information</h2>

          <p>
            <strong>Customer ID:</strong> {order.customerId}
          </p>

          <p className="order-details-note">
            Additional customer information is not available in the
            current order data.
          </p>
        </div>
      </section>

      <section className="order-details-card">
        <h2>Ordered Comic Books</h2>

        <div className="orders-table-container">
          <table className="orders-table">
            <caption>Items in this order</caption>

            <thead>
              <tr>
                <th scope="col">Comic Book</th>
                <th scope="col">Quantity</th>
                <th scope="col">Unit Price</th>
                <th scope="col">Subtotal</th>
              </tr>
            </thead>

            <tbody>
              {order.items.map((item) => (
                <tr key={item.comicId}>
                  <td>{item.title}</td>
                  <td>{item.quantity}</td>
                  <td>€{item.unitPrice.toFixed(2)}</td>
                  <td>€{item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="order-details-total">
          <strong>Total Price:</strong>
          <strong>€{order.totalPrice.toFixed(2)}</strong>
        </div>
      </section>
    </main>
  );
}
