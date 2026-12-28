import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const supabaseMock = vi.hoisted(() => ({
  from: vi.fn(),
}));

vi.mock("../../../lib/supabaseClient", () => ({
  supabase: supabaseMock,
}));

import CustomersPage from "./CustomersPage";

function createCustomerBuilder(result: {
  data?: unknown;
  error?: unknown;
}) {
  const builder: Record<string, unknown> = {};
  builder.select = vi.fn(() => builder);
  builder.insert = vi.fn(() => builder);
  builder.update = vi.fn(() => builder);
  builder.delete = vi.fn(() => builder);
  builder.eq = vi.fn(() => builder);
  builder.single = vi.fn(() =>
    Promise.resolve({
      data: result.data ?? null,
      error: result.error ?? null,
    }),
  );
  builder.then = (
    resolve: (value: unknown) => unknown,
    reject?: (reason: unknown) => unknown,
  ) =>
    Promise.resolve({
      data: result.data ?? null,
      error: result.error ?? null,
    }).then(resolve, reject);

  return builder;
}

describe("CustomersPage", () => {
  beforeEach(() => {
    supabaseMock.from.mockReset();
  });

  it("loads and displays customers", async () => {
    supabaseMock.from.mockReturnValue(
      createCustomerBuilder({
        data: [
          {
            id: 1,
            name: "Ada Lovelace",
            email: "ada@example.com",
            phone: "123",
            membership: true,
          },
          {
            id: 2,
            name: "Grace Hopper",
            email: "grace@example.com",
            phone: null,
            membership: false,
          },
        ],
      }),
    );

    render(<CustomersPage />);

    expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
    expect(screen.getByText("Showing 2 of 2 customers")).toBeInTheDocument();
  });

  it("shows an empty customer state", async () => {
    supabaseMock.from.mockReturnValue(createCustomerBuilder({ data: [] }));

    render(<CustomersPage />);

    expect(await screen.findByText("No customers found.")).toBeInTheDocument();
  });

  it("searches customers by name or email", async () => {
    supabaseMock.from.mockReturnValue(
      createCustomerBuilder({
        data: [
          {
            id: 1,
            name: "Ada Lovelace",
            email: "ada@example.com",
            phone: null,
            membership: true,
          },
          {
            id: 2,
            name: "Grace Hopper",
            email: "grace@example.com",
            phone: null,
            membership: false,
          },
        ],
      }),
    );
    const user = userEvent.setup();

    render(<CustomersPage />);
    await screen.findByText("Ada Lovelace");

    await user.type(
      screen.getByPlaceholderText("Search by name or email..."),
      "grace",
    );
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
    expect(screen.queryByText("Ada Lovelace")).not.toBeInTheDocument();
  });

  it("filters regular and member customers", async () => {
    supabaseMock.from.mockReturnValue(
      createCustomerBuilder({
        data: [
          {
            id: 1,
            name: "Ada Lovelace",
            email: "ada@example.com",
            phone: null,
            membership: true,
          },
          {
            id: 2,
            name: "Grace Hopper",
            email: "grace@example.com",
            phone: null,
            membership: false,
          },
        ],
      }),
    );
    const user = userEvent.setup();

    render(<CustomersPage />);
    await screen.findByText("Ada Lovelace");

    await user.selectOptions(
      screen.getByLabelText("Membership"),
      "regular",
    );

    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
    expect(screen.queryByText("Ada Lovelace")).not.toBeInTheDocument();
  });

  it("adds a customer", async () => {
    const initialBuilder = createCustomerBuilder({ data: [] });
    const addBuilder = createCustomerBuilder({
      data: {
        id: 3,
        name: "Alan Turing",
        email: "alan@example.com",
        phone: "555",
        membership: true,
      },
    });

    supabaseMock.from.mockImplementation(() => {
      return supabaseMock.from.mock.calls.length <= 1
        ? initialBuilder
        : addBuilder;
    });
    const user = userEvent.setup();

    render(<CustomersPage />);
    await screen.findByText("No customers found.");

    await user.click(screen.getByRole("button", { name: "+ Add Customer" }));
    await user.type(screen.getByLabelText("Name *"), "Alan Turing");
    await user.type(
      screen.getByLabelText("Email *"),
      "alan@example.com",
    );
    await user.type(screen.getByLabelText("Phone"), "555");
    await user.selectOptions(
      screen.getByLabelText("Membership Status"),
      "member",
    );
    await user.click(screen.getByRole("button", { name: "Add Customer" }));

    await waitFor(() => {
      expect(screen.getByText("Alan Turing")).toBeInTheDocument();
    });
  });

  it("shows a fetch failure without customer results", async () => {
    supabaseMock.from.mockReturnValue(
      createCustomerBuilder({
        error: new Error("Customers unavailable"),
      }),
    );

    render(<CustomersPage />);

    expect(await screen.findByText("No customers found.")).toBeInTheDocument();
  });
});
