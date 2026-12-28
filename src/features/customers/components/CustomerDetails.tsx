import type { Customer } from "../types/types";
import CustomerOrderHistory from "./CustomerOrderHistory";


type CustomerDetailsProps = {
  customer: Customer;
  onBack: () => void;
};

export default function CustomerDetails({
  customer,
  onBack,
}: CustomerDetailsProps) {
  return (
    <section className="customer-details" aria-label="Customer details">
      <header className="customer-details-header">
        <div>
          <h2>{customer.name}</h2>

          <span
            className={`membership-badge ${
              customer.isMember ? "member" : "regular"
            }`}
          >
            {customer.isMember ? "Member" : "Regular"}
          </span>
        </div>
        <button type="button" onClick={onBack}>
          Back to Customers
        </button>
      </header>

      <div className="customer-details-content">
        <div className="customer-detail-item">
          <span className="detail-label">Customer ID</span>
          <span className="detail-value">{customer.id}</span>
        </div>

        <div className="customer-detail-item">
          <span className="detail-label">Name</span>
          <span className="detail-value">{customer.name}</span>
        </div>

        <div className="customer-detail-item">
          <span className="detail-label">Email</span>
          <span className="detail-value">{customer.email}</span>
        </div>

        <div className="customer-detail-item">
          <span className="detail-label">Phone</span>
          <span className="detail-value">
            {customer.phone || "Not provided"}
          </span>
        </div>

        <div className="customer-detail-item">
          <span className="detail-label">Membership Status</span>
          <span className="detail-value">
            {customer.isMember ? "Member" : "Regular Customer"}
          </span>
        </div>
        <CustomerOrderHistory customer={customer} />
      </div>
    </section>
  );
}
