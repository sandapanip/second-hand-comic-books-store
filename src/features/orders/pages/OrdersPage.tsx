import { useNavigate } from "react-router-dom";
import Button from "../../../components/common/Button";
import OrderList from "../components/OrderList";
import { useOrdersQuery } from "../hooks/useOrders";
import "../../../styles/CommonStyles.css";

export default function OrdersPage() {
  const navigate = useNavigate();
  const { data: orders = [], isLoading, error } = useOrdersQuery();

  if (isLoading) {
    return <main className="orders-page"><p>Loading orders...</p></main>;
  }

  if (error) {
    return (
      <main className="orders-page">
        <p role="alert">Unable to load orders: {error.message}</p>
      </main>
    );
  }

  return (
    <main className="orders-page">
      <div className="orders-header">
        <div>
          <h1 className="h1">Orders</h1>
          <p className="orders-description">
            Manage customer orders and track their status.
          </p>
        </div>

        <Button onClick={() => navigate("/orders/create")}>
          + Create Order
        </Button>
      </div>

      <OrderList orders={orders} />
    </main>
  );
}
