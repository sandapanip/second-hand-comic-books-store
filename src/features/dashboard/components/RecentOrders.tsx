
import { useNavigate } from "react-router-dom";
import Button from "../../../components/common/Button";
import type { RecentOrder } from "../type";
import "../styles/RecentOrders.css";

type RecentOrdersProps = {
  orders: RecentOrder[];
}

const RecentOrders = ({ orders }: RecentOrdersProps) => {
  const navigate = useNavigate();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-FI", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const getStatusStyle = (status: RecentOrder["status"]) => {
    switch (status) {
      case "Completed":
        return "status-completed";

      case "Pending":
        return "status-pending";

      case "Processing":
        return "status-processing";

      case "Cancelled":
        return "status-cancelled";

      default:
        return "status-default";
    }
  };

  return (
    <section className="recent-orders">
      

      <div className="recent-orders-header">

        <div>
          <h2>Recent Orders</h2>

          <p>Latest customer orders</p>
        </div>

        <Button
          className="view-all-orders"
          variant="text"
          onClick={() => navigate("/orders")}
        >
          View All Orders →
        </Button>

      </div>
      

      <div className="orders-table-wrapper">

        <table className="recent-orders-table">

          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>

            {orders.slice(0, 5).map((order) => (

              <tr key={order.id}>

                <td className="order-id">
                  {order.id}
                </td>

                <td className="order-customer">
                  {order.customer}
                </td>

                <td className="order-date">
                  {order.date}
                </td>

                <td className="order-total">
                  {formatCurrency(order.total)}
                </td>

                <td>
                  <span
                    className={`order-status ${getStatusStyle(order.status)}`}
                  >
                    {order.status}
                  </span>
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>
      

      {orders.length === 0 && (
        <div className="orders-empty-state">
          <p>No orders available yet.</p>
        </div>
      )}

    </section>
  );
};

export default RecentOrders;
