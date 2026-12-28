
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../lib/supabaseClient";
import "../styles/customers.css";

type CustomerOrderHistoryProps = {
  customer: {
    id: string;
    name: string;
  };
};

type CustomerOrder = {
  id: number;
  customer_id: number;
  status: string;
  order_date: string | null;
  total_price: number;
};

export default function CustomerOrderHistory({
  customer,
}: CustomerOrderHistoryProps) {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCustomerOrders = async () => {
      setLoading(true);
      setError(null);

      const customerId = Number(customer.id);

      if (!Number.isFinite(customerId)) {
        setError("Invalid customer ID.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select("id, customer_id, status, order_date, total_price")
        .eq("customer_id", customerId)
        .order("order_date", { ascending: false });

      if (error) {
        console.error("Error fetching customer orders:", error);
        setError(error.message);
        setLoading(false);
        return;
      }

      setOrders(
        (data ?? []).map((order) => ({
          ...order,
          id: Number(order.id),
          customer_id: Number(order.customer_id),
          total_price: Number(order.total_price),
        }))
      );

      setLoading(false);
    };

    fetchCustomerOrders();
  }, [customer.id]);

  if (loading) {
    return (
      <div className="customer-order-history">
        <h2>Order History</h2>
        <p>Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="customer-order-history">
        <h2>Order History</h2>
        <p>Error loading orders: {error}</p>
      </div>
    );
  }

  return (
    <div className="customer-order-history">
      <h2>Order History</h2>

      {orders.length === 0 ? (
        <p>No order history found.</p>
      ) : (
        <div className="customer-orders-list">
          {orders.map((order) => (
            <div className="customer-order-card" key={order.id}>
              <div className="customer-order-info">
                <div>
                  <span className="customer-info-label">Order ID</span>
                  <p className="customer-info-value">{order.id}</p>
                </div>

                <div>
                  <span className="customer-info-label">Order Date</span>
                  <p className="customer-info-value">
                    {order.order_date
                      ? new Date(order.order_date).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>

                <div>
                  <span className="customer-info-label">Total Price</span>
                  <p className="customer-info-value">
                    €{order.total_price.toFixed(2)}
                  </p>
                </div>

                <div>
                  <span className="customer-info-label">Status</span>
                  <p className="customer-info-value">{order.status}</p>
                </div>
              </div>

              <button
                className="btn-view"
                onClick={() => navigate(`/orders/${order.id}`)}
              >
                View Order
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
