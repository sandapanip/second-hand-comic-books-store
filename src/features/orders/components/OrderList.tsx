import { useNavigate } from "react-router-dom";
import type { Order } from "../types";

type OrderListProps = {
  orders: Order[];
};

export default function OrderList({ orders }: OrderListProps) {
  const navigate = useNavigate();

  if (orders.length === 0) {
    return <p>No orders found.</p>;
  }

  return (
    <div className="orders-table-container">
      <table className="orders-table">
        <caption>Order List</caption>

        <thead>
          <tr>
            <th scope="col">Order ID</th>
            <th scope="col">Customer ID</th>
            <th scope="col">Order Date</th>
            <th scope="col">Items</th>
            <th scope="col">Total Price</th>
            <th scope="col">Status</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <button
                  type="button"
                  className="order-link"
                  onClick={() => navigate(`/orders/${order.id}`)}
                >
                  {order.id}
                </button>
              </td>
              <td>{order.customerId}</td>
              <td>{order.orderDate}</td>
              <td>{order.items.length}</td>
              <td>€{order.totalPrice.toFixed(2)}</td>
              <td>
                <span
                  className={`order-status order-status-${order.status.toLowerCase()}`}
                >
                  {order.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
