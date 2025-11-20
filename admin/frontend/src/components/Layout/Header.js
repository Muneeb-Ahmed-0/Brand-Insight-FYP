import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Header = ({ user }) => {
  const { logout } = useAuth();

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="header">
      <h1>Admin Dashboard</h1>
      <div className="user-info">
        <div className="user-avatar">
          {getInitials(user?.full_name || 'Admin')}
        </div>
        <span>{user?.full_name}</span>
        <button 
          onClick={logout}
          className="btn btn-secondary"
          style={{ padding: '8px 16px', fontSize: '14px' }}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;