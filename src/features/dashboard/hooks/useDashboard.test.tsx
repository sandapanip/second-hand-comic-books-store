import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  callbacks: [] as (() => void)[],
  getDashboardData: vi.fn(),
  removeChannel: vi.fn(),
}));

vi.mock("../services/dashboardServices", () => ({
  dashboardService: {
    getDashboardData: mocks.getDashboardData,
  },
}));

vi.mock("../../../lib/supabaseClient", () => ({
  supabase: {
    channel: vi.fn(() => {
      const channel = {
        on: vi.fn(
          (
            _event: string,
            _config: unknown,
            callback: () => void,
          ) => {
            mocks.callbacks.push(callback);
            return channel;
          },
        ),
        subscribe: vi.fn(() => channel),
      };
      return channel;
    }),
    removeChannel: mocks.removeChannel,
  },
}));

import { useDashboard } from "./useDashboard";

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

describe("useDashboard", () => {
  beforeEach(() => {
    mocks.callbacks.length = 0;
    mocks.getDashboardData.mockReset();
    mocks.removeChannel.mockReset();
  });

  it("fetches dashboard data through React Query", async () => {
    const data = {
      statistics: {
        totalComics: 2,
        totalCustomers: 1,
        totalOrders: 3,
        inventoryValue: 50,
      },
      inventory: [],
      recentOrders: [],
    };
    mocks.getDashboardData.mockResolvedValue(data);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { result, unmount } = renderHook(() => useDashboard(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(data);

    unmount();
  });

  it("registers realtime updates for comics, customers, and orders", () => {
    mocks.getDashboardData.mockResolvedValue({
      statistics: {
        totalComics: 0,
        totalCustomers: 0,
        totalOrders: 0,
        inventoryValue: 0,
      },
      inventory: [],
      recentOrders: [],
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { unmount } = renderHook(() => useDashboard(), {
      wrapper: createWrapper(queryClient),
    });

    expect(mocks.callbacks).toHaveLength(3);

    mocks.callbacks[0]();
    mocks.callbacks[1]();
    mocks.callbacks[2]();

    expect(invalidateSpy).toHaveBeenCalledTimes(3);

    unmount();
  });
});
