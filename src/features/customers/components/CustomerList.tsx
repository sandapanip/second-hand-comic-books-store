
import type { Customer } from "../types/types";

type CustomerListProps = {
  customers: Customer[];
  onViewDetails: (customer: Customer) => void;
  onEditCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customer: Customer) => void;
};

export default function CustomerList({
  customers,
  onViewDetails,
  onEditCustomer,
  onDeleteCustomer,
}: CustomerListProps) {
  if (customers.length === 0) {
    return <p>No customers found.</p>;
  }

  return (
    <table>
      <caption>Customer list</caption>

      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Email</th>
          <th scope="col">Phone</th>
          <th scope="col">Membership</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>

      <tbody>
        {customers.map((customer) => (
          <tr key={customer.id}>
            <td>{customer.name}</td>
            <td>{customer.email}</td>
            <td>{customer.phone || "—"}</td>
            <td>{customer.isMember ? "Member" : "Regular"}</td>
            <td>
              <div className="customer-actions">
                <button
                  type="button"
                  className="btn-view"
                  onClick={() => onViewDetails(customer)}
                >
                  View Details
                </button>

                <button
                  type="button"
                  className="btn-edit"
                  onClick={() => onEditCustomer(customer)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="btn-delete"
                  onClick={() => onDeleteCustomer(customer)}
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

