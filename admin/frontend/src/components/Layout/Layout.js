import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="main-content">
        <Header user={user} />
        <main>{children}</main>
      </div>
    </div>
  );
};

export default Layout;