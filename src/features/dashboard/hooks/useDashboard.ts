
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { dashboardService } from "../services/dashboardServices";
import { supabase } from "../../../lib/supabaseClient";

export const dashboardKeys = {
  all: ["dashboard"] as const,
};

export function useDashboard() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel("dashboard-data")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "comics" },
        () => {
          queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "customers" },
        () => {
          queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => {
          queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return useQuery({
    queryKey: dashboardKeys.all,
    queryFn: dashboardService.getDashboardData,
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
