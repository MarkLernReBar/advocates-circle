import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminNavigation from '../components/shared/AdminNavigation';
import Footer from '../components/shared/Footer';

const AdminLayout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <AdminNavigation />
      <div className="flex-grow container mx-auto px-4 py-6">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};

export default AdminLayout; 