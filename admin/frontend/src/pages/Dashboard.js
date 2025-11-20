import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    adminUsers: 0,
    inactiveUsers: 0
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  const loadStats = async () => {
    try {
      const response = await usersAPI.getUsers({ limit: 1000 }); // Get all users
      const users = response.users || [];
      
      const totalUsers = users.length;
      const activeUsers = users.filter(u => u.is_active).length;
      const adminUsers = users.filter(u => u.is_admin).length;
      const inactiveUsers = users.filter(u => !u.is_active).length;
      
      setStats({
        totalUsers,
        activeUsers,
        adminUsers,
        inactiveUsers
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
      // Fallback to default stats
      setStats({
        totalUsers: 1,
        activeUsers: 1,
        adminUsers: 1,
        inactiveUsers: 0
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
    
    // Listen for user data changes
    const handleUserDataChange = () => {
      loadStats();
    };
    
    window.addEventListener('userDataChanged', handleUserDataChange);
    
    return () => {
      window.removeEventListener('userDataChanged', handleUserDataChange);
    };
  }, []);

  const handleQuickAction = (action) => {
    switch (action) {
      case 'users':
        navigate('/users');
        break;
      case 'analytics':
        navigate('/analytics');
        break;
      case 'settings':
        navigate('/settings');
        break;
      default:
        break;
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2>Dashboard Overview</h2>
          <button 
            className="btn btn-primary"
            onClick={loadStats}
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            <i className="fas fa-refresh"></i> Refresh
          </button>
        </div>
        <div className="card-body">
          <p>Welcome back, <strong>{user?.full_name}</strong>! Here's your system overview.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px' }}>
            <div className="card" style={{ textAlign: 'center', borderLeft: '4px solid #3498db' }}>
              <h3>Total Users</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3498db' }}>{stats.totalUsers}</p>
              <small>Registered users</small>
            </div>
            <div className="card" style={{ textAlign: 'center', borderLeft: '4px solid #27ae60' }}>
              <h3>Active Users</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#27ae60' }}>{stats.activeUsers}</p>
              <small>Currently active</small>
            </div>
            <div className="card" style={{ textAlign: 'center', borderLeft: '4px solid #e74c3c' }}>
              <h3>Admin Users</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#e74c3c' }}>{stats.adminUsers}</p>
              <small>Administrators</small>
            </div>
            <div className="card" style={{ textAlign: 'center', borderLeft: '4px solid #f39c12' }}>
              <h3>Inactive Users</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f39c12' }}>{stats.inactiveUsers}</p>
              <small>Suspended accounts</small>
            </div>
          </div>

          {/* Quick Actions Section */}
          <div style={{ marginTop: '40px' }}>
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Quick Actions</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
              {/* User Management Card */}
              <div 
                className="card" 
                style={{ 
                  textAlign: 'center', 
                  cursor: 'pointer', 
                  transition: 'all 0.3s ease',
                  border: '1px solid #e9ecef'
                }}
                onClick={() => handleQuickAction('users')}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}
              >
                <i className="fas fa-users" style={{ fontSize: '2.5rem', color: '#3498db', marginBottom: '15px' }}></i>
                <h4 style={{ color: '#2c3e50', marginBottom: '10px' }}>Manage Users</h4>
                <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.4' }}>
                  View, edit, and manage all system users, permissions, and access levels
                </p>
                <div style={{ marginTop: '15px', color: '#3498db', fontWeight: '500', fontSize: '14px' }}>
                  Go to User Management <i className="fas fa-arrow-right" style={{ marginLeft: '5px' }}></i>
                </div>
              </div>

              {/* Analytics Card */}
              <div 
                className="card" 
                style={{ 
                  textAlign: 'center', 
                  cursor: 'pointer', 
                  transition: 'all 0.3s ease',
                  border: '1px solid #e9ecef'
                }}
                onClick={() => handleQuickAction('analytics')}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}
              >
                <i className="fas fa-chart-bar" style={{ fontSize: '2.5rem', color: '#27ae60', marginBottom: '15px' }}></i>
                <h4 style={{ color: '#2c3e50', marginBottom: '10px' }}>View Analytics</h4>
                <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.4' }}>
                  Access detailed analytics, user behavior insights, and performance metrics
                </p>
                <div style={{ marginTop: '15px', color: '#27ae60', fontWeight: '500', fontSize: '14px' }}>
                  View Analytics <i className="fas fa-arrow-right" style={{ marginLeft: '5px' }}></i>
                </div>
              </div>

              {/* Settings Card */}
              <div 
                className="card" 
                style={{ 
                  textAlign: 'center', 
                  cursor: 'pointer', 
                  transition: 'all 0.3s ease',
                  border: '1px solid #e9ecef'
                }}
                onClick={() => handleQuickAction('settings')}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}
              >
                <i className="fas fa-cog" style={{ fontSize: '2.5rem', color: '#e74c3c', marginBottom: '15px' }}></i>
                <h4 style={{ color: '#2c3e50', marginBottom: '10px' }}>System Settings</h4>
                <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.4' }}>
                  Configure system preferences, security settings, and integration options
                </p>
                <div style={{ marginTop: '15px', color: '#e74c3c', fontWeight: '500', fontSize: '14px' }}>
                  Configure Settings <i className="fas fa-arrow-right" style={{ marginLeft: '5px' }}></i>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity Section */}
          <div style={{ marginTop: '40px' }}>
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Recent Activity</h3>
            <div className="card">
              <div style={{ padding: '20px' }}>
                <div style={{ display: 'grid', gap: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '12px', background: '#f8f9fa', borderRadius: '6px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#27ae60' }}></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '500', color: '#2c3e50' }}>New user registration</div>
                      <div style={{ fontSize: '13px', color: '#666' }}>John Doe created a new account</div>
                    </div>
                    <div style={{ fontSize: '12px', color: '#999' }}>2 minutes ago</div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '12px', background: '#f8f9fa', borderRadius: '6px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3498db' }}></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '500', color: '#2c3e50' }}>Plan upgrade</div>
                      <div style={{ fontSize: '13px', color: '#666' }}>Sarah Wilson upgraded to Pro plan</div>
                    </div>
                    <div style={{ fontSize: '12px', color: '#999' }}>1 hour ago</div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '12px', background: '#f8f9fa', borderRadius: '6px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f39c12' }}></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '500', color: '#2c3e50' }}>Report generated</div>
                      <div style={{ fontSize: '13px', color: '#666' }}>Monthly analytics report was generated</div>
                    </div>
                    <div style={{ fontSize: '12px', color: '#999' }}>3 hours ago</div>
                  </div>
                </div>
                
                <div style={{ textAlign: 'center', marginTop: '20px' }}>
                  <button 
                    className="btn btn-outline"
                    onClick={() => navigate('/analytics')}
                    style={{ padding: '8px 20px', fontSize: '14px' }}
                  >
                    View All Activity <i className="fas fa-arrow-right" style={{ marginLeft: '5px' }}></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;