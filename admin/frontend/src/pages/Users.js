import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import UserList from '../components/Users/UserList';
import UserForm from '../components/Users/UserForm';
import toast from 'react-hot-toast';

const Users = () => {
  const [users, setUsers] = useState({ users: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    page: 1,
    size: 10,
    status: 'all',
    role: 'all',
    plan: 'all'
  });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    admins: 0,
    inactive: 0
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUsers(filters);
      setUsers(response);
      
      // Calculate stats
      const userList = response.users || [];
      setStats({
        total: userList.length,
        active: userList.filter(u => u.is_active).length,
        admins: userList.filter(u => u.is_admin).length,
        inactive: userList.filter(u => !u.is_active).length
      });
    } catch (error) {
      console.error('Failed to load users:', error);
      // For demo purposes, create some mock data
      const mockUsers = {
        users: [
          {
            id: 1,
            email: "admin@brandwatch.com",
            username: "admin",
            full_name: "System Administrator",
            is_active: true,
            is_admin: true,
            phone: "+1 (555) 123-4567",
            company: "BrandWatch Inc.",
            position: "Administrator",
            subscription_plan: "enterprise",
            subscription_status: "active",
            created_at: "2024-01-01T00:00:00",
            last_login: "2024-01-15T10:30:00"
          },
          {
            id: 2,
            email: "john.doe@example.com",
            username: "johndoe",
            full_name: "John Doe",
            is_active: true,
            is_admin: false,
            phone: "+1 (555) 987-6543",
            company: "Tech Corp",
            position: "Marketing Manager",
            subscription_plan: "pro",
            subscription_status: "active",
            created_at: "2024-01-10T14:20:00",
            last_login: "2024-01-15T09:15:00"
          },
          {
            id: 3,
            email: "sarah.wilson@example.com",
            username: "sarahw",
            full_name: "Sarah Wilson",
            is_active: false,
            is_admin: false,
            phone: "+1 (555) 456-7890",
            company: "Design Studio",
            position: "UI/UX Designer",
            subscription_plan: "free",
            subscription_status: "inactive",
            created_at: "2024-01-05T11:45:00",
            last_login: "2024-01-10T16:30:00"
          }
        ],
        total: 3,
        page: 1,
        size: 10
      };
      setUsers(mockUsers);
      setStats({
        total: 3,
        active: 2,
        admins: 1,
        inactive: 1
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [filters]);

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleDeleteUser = async (userId) => {
    const user = users.users.find(u => u.id === userId);
    if (user && user.is_admin) {
      toast.error('Cannot delete administrator accounts');
      return;
    }

    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await usersAPI.deleteUser(userId);
        toast.success('User deleted successfully');
        loadUsers();
        window.dispatchEvent(new Event('userDataChanged'));
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  const handleFormSubmit = async (userData) => {
    try {
      if (editingUser) {
        await usersAPI.updateUser(editingUser.id, userData);
        toast.success('User updated successfully');
      } else {
        await usersAPI.createUser(userData);
        toast.success('User created successfully');
      }
      setShowForm(false);
      loadUsers();
      window.dispatchEvent(new Event('userDataChanged'));
    } catch (error) {
      toast.error(error.message || 'Operation failed');
    }
  };

  const handleSearch = (searchTerm) => {
    setFilters(prev => ({ ...prev, search: searchTerm, page: 1 }));
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({ ...prev, [filterType]: value, page: 1 }));
  };

  const handleBulkAction = (action) => {
    switch (action) {
      case 'export':
        // Simulate export functionality
        const csvContent = "data:text/csv;charset=utf-8," +
          "Name,Email,Username,Status,Role,Plan,Company\n" +
          users.users.map(user => 
            `"${user.full_name}","${user.email}","${user.username}","${user.is_active ? 'Active' : 'Inactive'}","${user.is_admin ? 'Admin' : 'User'}","${user.subscription_plan}","${user.company || ''}"`
          ).join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "users_export.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success('Users exported successfully as CSV');
        break;
      default:
        toast.info(`Bulk ${action} feature coming soon`);
    }
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      page: 1,
      size: 10,
      status: 'all',
      role: 'all',
      plan: 'all'
    });
  };

  // Apply filters to users
  const getFilteredUsers = () => {
    let filtered = users.users || [];

    // Apply status filter
    if (filters.status === 'active') {
      filtered = filtered.filter(user => user.is_active);
    } else if (filters.status === 'inactive') {
      filtered = filtered.filter(user => !user.is_active);
    }

    // Apply role filter
    if (filters.role === 'admin') {
      filtered = filtered.filter(user => user.is_admin);
    } else if (filters.role === 'user') {
      filtered = filtered.filter(user => !user.is_admin);
    }

    // Apply plan filter
    if (filters.plan !== 'all') {
      filtered = filtered.filter(user => user.subscription_plan === filters.plan);
    }

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(user =>
        user.full_name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.username.toLowerCase().includes(searchLower) ||
        (user.company && user.company.toLowerCase().includes(searchLower))
      );
    }

    return {
      ...users,
      users: filtered,
      total: filtered.length
    };
  };

  const filteredUsers = getFilteredUsers();

  return (
    <div>
      {/* Header with Stats */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0 }}>User Management</h2>
            <p style={{ color: '#666', margin: '5px 0 0 0' }}>Manage system users and permissions</p>
          </div>
          <button 
            className="btn btn-success"
            onClick={handleCreateUser}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <i className="fas fa-user-plus"></i> Add New User
          </button>
        </div>

        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', padding: '20px', background: '#f8f9fa', borderBottom: '1px solid #eee' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3498db' }}>{stats.total}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Total Users</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27ae60' }}>{stats.active}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Active</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e74c3c' }}>{stats.admins}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Administrators</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f39c12' }}>{stats.inactive}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Inactive</div>
          </div>
        </div>

        {/* Filters and Search */}
        <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
          <div className="search-filters">
            <div className="search-box">
              <div style={{ position: 'relative' }}>
                <i className="fas fa-search" style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: '#999' 
                }}></i>
                <input
                  type="text"
                  placeholder="Search users by name, email, or company..."
                  value={filters.search}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ paddingLeft: '35px', width: '100%' }}
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              {/* Status Filter */}
              <div style={{ position: 'relative' }}>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  style={{ 
                    padding: '8px 35px 8px 12px', 
                    border: '1px solid #ddd', 
                    borderRadius: '4px', 
                    minWidth: '140px',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
                <i className="fas fa-chevron-down" style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#666',
                  pointerEvents: 'none'
                }}></i>
              </div>

              {/* Role Filter */}
              <div style={{ position: 'relative' }}>
                <select
                  value={filters.role}
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                  style={{ 
                    padding: '8px 35px 8px 12px', 
                    border: '1px solid #ddd', 
                    borderRadius: '4px', 
                    minWidth: '140px',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">All Roles</option>
                  <option value="admin">Administrators</option>
                  <option value="user">Users Only</option>
                </select>
                <i className="fas fa-chevron-down" style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#666',
                  pointerEvents: 'none'
                }}></i>
              </div>

              {/* Plan Filter */}
              <div style={{ position: 'relative' }}>
                <select
                  value={filters.plan}
                  onChange={(e) => handleFilterChange('plan', e.target.value)}
                  style={{ 
                    padding: '8px 35px 8px 12px', 
                    border: '1px solid #ddd', 
                    borderRadius: '4px', 
                    minWidth: '140px',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">All Plans</option>
                  <option value="free">Free</option>
                  <option value="pro">Pro</option>
                  <option value="enterprise">Enterprise</option>
                </select>
                <i className="fas fa-chevron-down" style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#666',
                  pointerEvents: 'none'
                }}></i>
              </div>

              {/* Action Buttons */}
              <button 
                className="btn btn-primary"
                onClick={() => handleBulkAction('export')}
                style={{ 
                  padding: '8px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <i className="fas fa-download"></i> Export CSV
              </button>

              {(filters.status !== 'all' || filters.role !== 'all' || filters.plan !== 'all' || filters.search) && (
                <button 
                  className="btn btn-secondary"
                  onClick={handleClearFilters}
                  style={{ 
                    padding: '8px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <i className="fas fa-times"></i> Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Active Filters Display */}
          {(filters.status !== 'all' || filters.role !== 'all' || filters.plan !== 'all') && (
            <div style={{ marginTop: '15px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '14px', color: '#666' }}>Active filters:</span>
              {filters.status !== 'all' && (
                <span className="badge badge-info" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Status: {filters.status === 'active' ? 'Active' : 'Inactive'}
                  <i 
                    className="fas fa-times" 
                    style={{ cursor: 'pointer', fontSize: '10px' }}
                    onClick={() => handleFilterChange('status', 'all')}
                  ></i>
                </span>
              )}
              {filters.role !== 'all' && (
                <span className="badge badge-info" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Role: {filters.role === 'admin' ? 'Administrators' : 'Users'}
                  <i 
                    className="fas fa-times" 
                    style={{ cursor: 'pointer', fontSize: '10px' }}
                    onClick={() => handleFilterChange('role', 'all')}
                  ></i>
                </span>
              )}
              {filters.plan !== 'all' && (
                <span className="badge badge-info" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Plan: {filters.plan.charAt(0).toUpperCase() + filters.plan.slice(1)}
                  <i 
                    className="fas fa-times" 
                    style={{ cursor: 'pointer', fontSize: '10px' }}
                    onClick={() => handleFilterChange('plan', 'all')}
                  ></i>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* User List */}
      <UserList
        users={filteredUsers}
        loading={loading}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
        onSearch={handleSearch}
        filters={filters}
        onFiltersChange={setFilters}
      />

      {showForm && (
        <UserForm
          user={editingUser}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default Users;