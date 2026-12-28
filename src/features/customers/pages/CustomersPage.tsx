import { useEffect,useState, type FormEvent } from "react";
import CustomerList from "../components/CustomerList";
import CustomerDetails from "../components/CustomerDetails";
import type { Customer } from "../types/types";
import "../styles/customers.css";
import AddCustomerForm from "../components/AddCustomerForm";
import EditCustomerForm from "../components/EditCustomerForm";
import { supabase } from "../../../lib/supabaseClient";
import Button from "../../../components/common/Button";
import "../../../styles/CommonStyles.css";





// Membership filter options
type MembershipFilter = "all" | "member" | "regular";

export default function CustomersPage() {
  // Current text in the search input
  const [searchInput, setSearchInput] = useState("");

  // Search keyword confirmed by clicking Search
  const [appliedSearchTerm, setAppliedSearchTerm] = useState("");
  // Membership filter
  const [membershipFilter, setMembershipFilter] =
    useState<MembershipFilter>("all");

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
  const fetchCustomers = async () => {
    const { data, error } = await supabase
      .from("customers")
      .select("*");

    if (error) {
      console.error("Error fetching customers:", error);
      return;
    }

    const mappedCustomers: Customer[] = (data ?? []).map((customer) => ({
      id: String(customer.id),
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      isMember: customer.membership,
    }));

    setCustomers(mappedCustomers);
  };

  fetchCustomers();
}, []);

  const [showAddForm, setShowAddForm] = useState(false);

  const [editingCustomer, setEditingCustomer] =
  useState<Customer | null>(null);


  // Apply search when the form is submitted
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedSearchTerm(searchInput.trim());
  };
  const handleViewDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  const handleBackToList = () => {
    setSelectedCustomer(null);
  };

  const handleAddCustomer = async (newCustomer: Customer) => {
  const { data, error } = await supabase
    .from("customers")
    .insert({
      name: newCustomer.name,
      email: newCustomer.email,
      phone: newCustomer.phone ?? null,
      membership: newCustomer.isMember,
    })
    .select()
    .single();

  if (error) {
    console.error("Error adding customer:", error);
    window.alert(`Failed to add customer: ${error.message}`);
    return;
  }

  const savedCustomer: Customer = {
    id: String(data.id),
    name: data.name,
    email: data.email,
    phone: data.phone ?? undefined,
    isMember: data.membership,
  };

  setCustomers((previousCustomers) => [
    savedCustomer,
    ...previousCustomers,
  ]);

  setShowAddForm(false);
};



  const handleEditCustomer = (customer: Customer) => {
  setEditingCustomer(customer);
};

const handleUpdateCustomer = async (updatedCustomer: Customer) => {
  const customerId = Number(updatedCustomer.id);

  if (!Number.isFinite(customerId)) {
    window.alert("Invalid customer ID.");
    return;
  }

  const { data, error } = await supabase
    .from("customers")
    .update({
      name: updatedCustomer.name,
      email: updatedCustomer.email,
      phone: updatedCustomer.phone ?? null,
      membership: updatedCustomer.isMember,
    })
    .eq("id", customerId)
    .select()
    .single();

  if (error) {
    console.error("Error updating customer:", error);
    window.alert(`Failed to update customer: ${error.message}`);
    return;
  }

  const savedCustomer: Customer = {
    id: String(data.id),
    name: data.name,
    email: data.email,
    phone: data.phone ?? undefined,
    isMember: data.membership,
  };

  setCustomers((previousCustomers) =>
    previousCustomers.map((customer) =>
      customer.id === savedCustomer.id
        ? savedCustomer
        : customer
    )
  );

  setSelectedCustomer((previousCustomer) =>
    previousCustomer?.id === savedCustomer.id
      ? savedCustomer
      : previousCustomer
  );

  setEditingCustomer(null);
};


const handleDeleteCustomer = async (customer: Customer) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${customer.name}?`
  );

  if (!confirmed) {
    return;
  }

  const customerId = Number(customer.id);

  if (!Number.isFinite(customerId)) {
    window.alert("Invalid customer ID.");
    return;
  }

  const { data, error } = await supabase
    .from("customers")
    .delete()
    .eq("id", customerId)
    .select("id");

  console.log("Delete result:", data);
  console.log("Delete error:", error);

  if (error) {
    console.error("Error deleting customer:", error);
    window.alert(`Failed to delete customer: ${error.message}`);
    return;
  }

  if (!data || data.length === 0) {
    window.alert(
      "No customer was deleted. Please check the customer ID and database permissions."
    );
    return;
  }

  setCustomers((previousCustomers) =>
    previousCustomers.filter(
      (existingCustomer) => existingCustomer.id !== customer.id
    )
  );

  setSelectedCustomer((previousCustomer) =>
    previousCustomer?.id === customer.id
      ? null
      : previousCustomer
  );
};

  

  // Filter customers by search term and membership status
  const filteredCustomers = customers.filter((customer) => {
    const normalizedSearchTerm = appliedSearchTerm.trim().toLowerCase();

    const matchesSearch =
      customer.name.toLowerCase().includes(normalizedSearchTerm) ||
      customer.email.toLowerCase().includes(normalizedSearchTerm);

    const matchesMembership =
      membershipFilter === "all" ||
      (membershipFilter === "member" && customer.isMember) ||
      (membershipFilter === "regular" && !customer.isMember);

    return matchesSearch && matchesMembership;
  });

  return (
    <main className="customers-page">
      {/* Page Header */}
      <header className="customers-header">
        <div>
          <h1>Customers</h1>
          <p>Manage your customer database and membership information.</p>
        </div>
        <Button onClick={() => setShowAddForm(true)}>
          + Add Customer
        </Button>
      </header>

      {/* customer summary */}
      <section className="customers-summary" aria-label="Custemer Summary">
        <div className="customer-stat-card">
          <span className="stat-label">Total </span>
          <span className="stat-value">{customers.length} </span>
          <span className="stat-description"> Custemers in the database</span>
        </div>
      </section>
      {/* Search and Membership Filter */}
      <section
        className="customers-controls"
        aria-label="Customer search and filters"
      >
        <form className="customers-search" onSubmit={handleSearch}>
          <label htmlFor="customer-search">Search Customers</label>
          <div className="customers-search-row">
            <input
              id="customer-search"
              type="search"
              placeholder="Search by name or email..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
            <button type="submit">Search</button>
          </div>
        </form>

        <div className="customers-filter">
          <label htmlFor="membership-filter">Membership</label>

          <select
            id="membership-filter"
            value={membershipFilter}
            onChange={(event) =>
              setMembershipFilter(event.target.value as MembershipFilter)
            }
          >
            <option value="all">All Customers</option>
            <option value="member">Members</option>
            <option value="regular">Regular Customers</option>
          </select>
        </div>
      </section>

      {/* customer list */}
      <section className="customers-list-section" aria-label="Customer list">
        <p className="customers-results-count">
          Showing {filteredCustomers.length} of {customers.length} customers
        </p>
        {selectedCustomer ? (
          <CustomerDetails
            customer={selectedCustomer}
            onBack={handleBackToList}
          />
        ) : editingCustomer ? (
          <EditCustomerForm
          customer={editingCustomer}
          onUpdateCustomer={handleUpdateCustomer}
          onCancel={() => setEditingCustomer(null)}
        />

        ) : showAddForm ? (
          <AddCustomerForm
            onAddCustomer={handleAddCustomer}
            onCancel={() => setShowAddForm(false)}
          />
        ) : (
          <CustomerList
           customers={filteredCustomers}
           onViewDetails={handleViewDetails}
           onEditCustomer={handleEditCustomer}
           onDeleteCustomer={handleDeleteCustomer}
           />
          
        )}
      </section>
    </main>
  );
}
