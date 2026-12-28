import { useQuery } from "@tanstack/react-query";
import { orderService } from "../services/orderService";

export const orderKeys = {
  all: ["orders"] as const,
};

export function useOrdersQuery() {
  return useQuery({
    queryKey: orderKeys.all,
    queryFn: orderService.getOrders,
    staleTime: 1000 * 60,
    retry: 1,
  });
}
