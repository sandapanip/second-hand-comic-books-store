
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  BookOpen,
  Users,
  ShoppingCart,
  UserRound,
  Settings,
} from "lucide-react";
import "../../styles/Sidebar.css";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

const navigationItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Comics",
    path: "/comics",
    icon: BookOpen,
  },
  {
    name: "Customers",
    path: "/customers",
    icon: Users,
  },
  {
    name: "Orders",
    path: "/orders",
    icon: ShoppingCart,
  },
  {
    name: "Profile",
    path: "/profile",
    icon: UserRound,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="sidebar-overlay"
        />
      )}

      <aside
        aria-label="Main navigation"
        className={`sidebar ${isOpen ? "sidebar-open" : ""}`}
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-copy">
            <h1>Comic Store</h1>
            <p>Management System</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="sidebar-close"
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main menu">
          <p className="sidebar-menu-label">Main Menu</p>

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-nav-link ${isActive ? "sidebar-nav-link-active" : ""}`
                }
              >
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <p>Comic Store Management</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
