
import { useState, type FormEvent } from "react";
import type { Customer }from "../types/types"

type EditCustomerFormProps = {
  customer: Customer;
  onUpdateCustomer: (updatedCustomer: Customer) => void;
  onCancel: () => void;
};

export default function EditCustomerForm({
  customer,
  onUpdateCustomer,
  onCancel,
}: EditCustomerFormProps) {
  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);
  const [phone, setPhone] = useState(customer.phone ?? "");
  const [isMember, setIsMember] = useState(customer.isMember);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const updatedCustomer: Customer = {
      ...customer,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      isMember,
    };

    onUpdateCustomer(updatedCustomer);
  };

  return (
    <section className="customer-form-section">
      <h2>Edit Customer</h2>

      <form className="customer-form" onSubmit={handleSubmit}>
        <div className="customer-form-field">
          <label htmlFor="edit-customer-name">Name *</label>
          <input
            id="edit-customer-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            minLength={2}
            maxLength={100}
          />
        </div>

        <div className="customer-form-field">
          <label htmlFor="edit-customer-email">Email *</label>
          <input
            id="edit-customer-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={254}
          />
        </div>

        <div className="customer-form-field">
          <label htmlFor="edit-customer-phone">Phone</label>
          <input
            id="edit-customer-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            maxLength={30}
          />
        </div>

        <div className="customer-form-field">
          <label htmlFor="edit-customer-membership">
            Membership Status
          </label>
          <select
            id="edit-customer-membership"
            value={isMember ? "member" : "regular"}
            onChange={(event) =>
              setIsMember(event.target.value === "member")
            }
          >
            <option value="regular">Regular</option>
            <option value="member">Member</option>
          </select>
        </div>

        <div className="customer-form-actions">
          <button type="submit">Save Changes</button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
