
import { Outlet } from "react-router-dom";
import { useState } from "react";

import Sidebar from "./Sidebar.tsx";
import Header from "./Header";
import "../../styles/Header.css";

const AppLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleOpenSidebar = () => {
    setIsSidebarOpen(true);
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="app-container">

      
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
      />
      
      <div className="main-container">
        
        <Header onMenuClick={handleOpenSidebar} />
        
        <main className="page-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default AppLayout;
