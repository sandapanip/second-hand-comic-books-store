
import {
  BookOpen,
  Users,
  ShoppingCart,
  Banknote,
} from "lucide-react";

import StatCard from "../components/StatCard";
import RecentOrders from "../components/RecentOrders";
import QuickActions from "../components/QuickActions";
import InventoryChart from "../components/InventoryChart";
import { useDashboard } from "../hooks/useDashboard";
import type {
  QuickAction,
  StatCardData,
} from "../type";
import "../styles/dashboard.css";

const quickActions: QuickAction[] = [
  {
    title: "View Comics",
    description: "Manage your comic collection",
    icon: BookOpen,
    path: "/comics",
  },
  {
    title: "View Customers",
    description: "Manage registered customers",
    icon: Users,
    path: "/customers",
  },
  {
    title: "Create New Order",
    description: "Create a customer order",
    icon: ShoppingCart,
    path: "/orders/create",
  },
];


const Dashboard = () => {
  const {
    data: dashboardData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useDashboard();

  if (isLoading) {
    return (
      <div className="dashboard-loading" role="status">
        <span className="dashboard-spinner" aria-hidden="true" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="dashboard-error" role="alert">
        <p>
          Unable to load dashboard:{" "}
          {error instanceof Error
            ? error.message
            : "An unexpected error occurred."}
        </p>
        <button type="button" onClick={() => void refetch()}>
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboardData) {
    return null;
  }

  const statistics: StatCardData[] = [
    {
      title: "Total Comics",
      value: dashboardData.statistics.totalComics,
      description: "Comics in catalogue",
      icon: BookOpen,
      iconBackground: "blue",
      iconColor: "blue",
    },
    {
      title: "Total Customers",
      value: dashboardData.statistics.totalCustomers,
      description: "Registered customers",
      icon: Users,
      iconBackground: "green",
      iconColor: "green",
    },
    {
      title: "Total Orders",
      value: dashboardData.statistics.totalOrders,
      description: "Orders received",
      icon: ShoppingCart,
      iconBackground: "orange",
      iconColor: "orange",
    },
    {
      title: "Inventory Value",
      value: new Intl.NumberFormat("en-FI", {
        style: "currency",
        currency: "EUR",
      }).format(dashboardData.statistics.inventoryValue),
      description: "Current stock value",
      icon: Banknote,
      iconBackground: "purple",
      iconColor: "purple",
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <h1>Dashboard</h1>
        {isFetching && <p>Refreshing dashboard...</p>}
      </div>

      {dashboardData.statistics.totalComics === 0 &&
        dashboardData.statistics.totalCustomers === 0 &&
        dashboardData.statistics.totalOrders === 0 &&
        dashboardData.inventory.length === 0 &&
        dashboardData.recentOrders.length === 0 && (
          <div className="dashboard-empty-state">
            <h2>No store data yet</h2>
            <p>Add comics, customers, or orders to see dashboard insights.</p>
          </div>
        )}

      <section className="dashboard-section">

        <div className="section-heading">
          <h2>Store Statistics</h2>
          <p>Overview of your store performance</p>
        </div>

        <div className="statistics-grid">

          {statistics.map((stat) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              description={stat.description}
              icon={stat.icon}
              iconBackground={stat.iconBackground}
              iconColor={stat.iconColor}
            />
          ))}

        </div>
      </section>
      

      <InventoryChart data={dashboardData.inventory} />
      

      <RecentOrders orders={dashboardData.recentOrders} />
      

      <QuickActions actions={quickActions} />

    </div>
  );
};

export default Dashboard;
