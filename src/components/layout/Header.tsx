import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "../../styles/Header.css";

import {
  Menu,
  LogOut,
  UserRound,
  Bell,
} from "lucide-react";

type HeaderProps = {
  onMenuClick: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  const { user, logout } = useAuth();

  const notifications = [
    {
      id: 1,
      title: "New order received",
      message: "A new comic order is waiting for processing.",
    },
    {
      id: 2,
      title: "Customer added",
      message: "A new customer was added to the store.",
    },
  ];

  const pageTitles: Record<string, string> = {
    "/": "Dashboard",
    "/dashboard": "Dashboard",
    "/comics": "Comic Books",
    "/customers": "Customers",
    "/orders": "Orders",
    "/profile": "My Profile",
    "/settings": "Settings",
  };

  const currentPage =
    pageTitles[location.pathname] ?? "Comic Store";

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="app-header">

      
      <div className="header-left">

        
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="menu-button"
        >
          <Menu size={24} strokeWidth={2} />
        </button>

        
        <div className="header-title">
          <h1>
            {currentPage}
          </h1>

          <p>
            Welcome to your comic store management system
          </p>
        </div>
      </div>

      
      <div className="header-right">

        
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="user-profile"
          aria-label="Open profile"
        >
          <div className="user-avatar">
            {typeof user?.user_metadata?.avatar_url === "string" ? (
              <img
                src={user.user_metadata.avatar_url}
                alt=""
              />
            ) : user?.email ? (
              user.email.charAt(0).toUpperCase()
            ) : (
              <UserRound size={20} />
            )}
          </div>

          <div className="user-details">
            <p className="user-email">
              {user?.email ?? "User"}
            </p>

            <p className="user-role">
              Administrator
            </p>
          </div>
        </button>

        <div className="notification-wrapper">
          <button
            type="button"
            onClick={() => setShowNotifications((visible) => !visible)}
            aria-label="View notifications"
            aria-expanded={showNotifications}
            className="notification-button"
          >
            <Bell size={22} strokeWidth={1.8} />

            {notifications.length > 0 && (
              <span className="notification-badge">
                {notifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <h3>Notifications</h3>
                <span>{notifications.length} New</span>
              </div>

              <div className="notification-list">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    className="notification-item"
                  >
                    <p>{notification.title}</p>
                    <span>{notification.message}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="logout-button"
        >
          <LogOut size={17} strokeWidth={2} />
          <span>Logout</span>
        </button>

      </div>
    </header>
  );
};

export default Header;
