import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import CustomerList from "./CustomerList";
import AddCustomerForm from "./AddCustomerForm";
import EditCustomerForm from "./EditCustomerForm";
import CustomerDetails from "./CustomerDetails";
import type { Customer } from "../types/types";

vi.mock("./CustomerOrderHistory", () => ({
  default: () => <p>Mock customer order history</p>,
}));

const customer: Customer = {
  id: "1",
  name: "Ada Lovelace",
  email: "ada@example.com",
  phone: "123",
  isMember: true,
};

describe("customer components", () => {
  it("renders customer list and handles actions", async () => {
    const onViewDetails = vi.fn();
    const onEditCustomer = vi.fn();
    const onDeleteCustomer = vi.fn();
    const user = userEvent.setup();

    render(
      <CustomerList
        customers={[customer]}
        onViewDetails={onViewDetails}
        onEditCustomer={onEditCustomer}
        onDeleteCustomer={onDeleteCustomer}
      />,
    );

    await user.click(screen.getByRole("button", { name: "View Details" }));
    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(onViewDetails).toHaveBeenCalledWith(customer);
    expect(onEditCustomer).toHaveBeenCalledWith(customer);
    expect(onDeleteCustomer).toHaveBeenCalledWith(customer);
  });

  it("renders the empty customer list", () => {
    render(
      <CustomerList
        customers={[]}
        onViewDetails={vi.fn()}
        onEditCustomer={vi.fn()}
        onDeleteCustomer={vi.fn()}
      />,
    );

    expect(screen.getByText("No customers found.")).toBeInTheDocument();
  });

  it("submits add customer form values", async () => {
    const onAddCustomer = vi.fn();
    const user = userEvent.setup();

    render(
      <AddCustomerForm
        onAddCustomer={onAddCustomer}
        onCancel={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText("Name *"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email *"), "ada@example.com");
    await user.type(screen.getByLabelText("Phone"), "123");
    await user.selectOptions(
      screen.getByLabelText("Membership Status"),
      "member",
    );
    await user.click(screen.getByRole("button", { name: "Add Customer" }));

    expect(onAddCustomer).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Ada Lovelace",
        email: "ada@example.com",
        phone: "123",
        isMember: true,
      }),
    );
  });

  it("submits updated customer form values", async () => {
    const onUpdateCustomer = vi.fn();
    const user = userEvent.setup();

    render(
      <EditCustomerForm
        customer={customer}
        onUpdateCustomer={onUpdateCustomer}
        onCancel={vi.fn()}
      />,
    );

    const nameInput = screen.getByLabelText("Name *");
    await user.clear(nameInput);
    await user.type(nameInput, "Ada Byron");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(onUpdateCustomer).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "1",
        name: "Ada Byron",
        email: "ada@example.com",
        isMember: true,
      }),
    );
  });

  it("shows customer details and calls back", async () => {
    const onBack = vi.fn();
    const user = userEvent.setup();

    render(
      <CustomerDetails customer={customer} onBack={onBack} />,
    );

    expect(
      screen.getByRole("region", { name: "Customer details" }),
    ).toBeInTheDocument();
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.getByText("Mock customer order history")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Back to Customers" }),
    );
    expect(onBack).toHaveBeenCalled();
  });
});
