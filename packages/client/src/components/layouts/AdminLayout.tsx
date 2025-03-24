import React, { ReactNode } from 'react';
import { Layout } from './index';

interface AdminLayoutProps {
  children: ReactNode;
}

/**
 * Admin layout that extends the basic layout with admin-specific styling
 */
const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  return (
    <Layout variant="dashboard">
      {children}
    </Layout>
  );
};

export default AdminLayout; 