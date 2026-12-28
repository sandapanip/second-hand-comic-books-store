import { useState, type FormEvent } from "react";
import type { Customer } from "../types/types";

type AddCustomerFormProps = {
  onAddCustomer: (customer: Customer) => void;
  onCancel: () => void;
};

export default function AddCustomerForm({
  onAddCustomer,
  onCancel,
}: AddCustomerFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isMember, setIsMember] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newCustomer: Customer = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      isMember,
    };

    onAddCustomer(newCustomer);
  };

  return (
    <section className="customer-form-section">
      <h2>Add Customer</h2>

      <form className="customer-form" onSubmit={handleSubmit}>
        <div className="customer-form-field">
          <label htmlFor="customer-name">Name *</label>
          <input
            id="customer-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            minLength={2}
            maxLength={100}
          />
        </div>

        <div className="customer-form-field">
          <label htmlFor="customer-email">Email *</label>
          <input
            id="customer-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={254}
          />
        </div>

        <div className="customer-form-field">
          <label htmlFor="customer-phone">Phone</label>
          <input
            id="customer-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            maxLength={30}
          />
        </div>

        <div className="customer-form-field">
          <label htmlFor="customer-membership">Membership Status</label>
          <select
            id="customer-membership"
            value={isMember ? "member" : "regular"}
            onChange={(event) => setIsMember(event.target.value === "member")}
          >
            <option value="regular">Regular</option>
            <option value="member">Member</option>
          </select>
        </div>

        <div className="customer-form-actions">
          <button type="submit">Add Customer</button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
