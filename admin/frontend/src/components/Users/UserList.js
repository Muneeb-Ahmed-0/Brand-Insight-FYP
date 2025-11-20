import React from 'react';

const UserList = ({ 
  users, 
  loading, 
  onEdit, 
  onDelete, 
  onSearch, 
  filters,
  onFiltersChange 
}) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatLastLogin = (dateString) => {
    if (!dateString) return 'Never logged in';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return formatDate(dateString);
  };

  if (loading) {
    return (
      <div className="card">
        <div className="loading" style={{ padding: '40px' }}>
          <i className="fas fa-spinner fa-spin" style={{ marginRight: '10px' }}></i>
          Loading users...
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>
                <input type="checkbox" />
              </th>
              <th>User</th>
              <th>Contact</th>
              <th>Company</th>
              <th>Status</th>
              <th>Role</th>
              <th>Plan</th>
              <th>Last Activity</th>
              <th style={{ width: '100px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.users && users.users.length > 0 ? (
              users.users.map(user => (
                <tr key={user.id}>
                  <td>
                    <input type="checkbox" />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '14px'
                      }}>
                        {user.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: '500', color: '#2c3e50' }}>{user.full_name}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>@{user.username}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: '500' }}>{user.email}</div>
                    {user.phone && (
                      <div style={{ fontSize: '12px', color: '#666' }}>{user.phone}</div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: '500' }}>{user.company || '-'}</div>
                    {user.position && (
                      <div style={{ fontSize: '12px', color: '#666' }}>{user.position}</div>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${user.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {user.is_active ? (
                        <>
                          <i className="fas fa-check" style={{ marginRight: '4px' }}></i>
                          Active
                        </>
                      ) : (
                        <>
                          <i className="fas fa-times" style={{ marginRight: '4px' }}></i>
                          Inactive
                        </>
                      )}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.is_admin ? 'badge-info' : 'badge-secondary'}`}>
                      {user.is_admin ? 'Administrator' : 'User'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${
                      user.subscription_plan === 'enterprise' ? 'badge-warning' :
                      user.subscription_plan === 'pro' ? 'badge-primary' : 'badge-secondary'
                    }`}>
                      {user.subscription_plan}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '12px' }}>
                      <div style={{ fontWeight: '500' }}>{formatLastLogin(user.last_login)}</div>
                      <div style={{ color: '#666' }}>Joined {formatDate(user.created_at)}</div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        className="btn btn-primary"
                        style={{ padding: '6px 10px', fontSize: '12px' }}
                        onClick={() => onEdit(user)}
                        title="Edit User"
                      >
                        <i className="fas fa-edit"></i>
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '6px 10px', fontSize: '12px' }}
                        onClick={() => onDelete(user.id)}
                        disabled={user.is_admin}
                        title={user.is_admin ? 'Cannot delete admin' : 'Delete User'}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '6px 10px', fontSize: '12px' }}
                        title="View Profile"
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '40px' }}>
                  <i className="fas fa-users" style={{ fontSize: '3rem', color: '#ddd', marginBottom: '15px' }}></i>
                  <div style={{ color: '#666', fontSize: '16px' }}>No users found</div>
                  <div style={{ color: '#999', fontSize: '14px', marginTop: '5px' }}>
                    {filters.search ? 'Try adjusting your search criteria' : 'Get started by adding your first user'}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {users.total > 0 && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          padding: '20px',
          borderTop: '1px solid #eee',
          background: '#f8f9fa'
        }}>
          <div style={{ color: '#666', fontSize: '14px' }}>
            Showing {((filters.page - 1) * filters.size) + 1} to {Math.min(filters.page * filters.size, users.total)} of {users.total} users
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className="btn btn-secondary"
              disabled={filters.page === 1}
              onClick={() => onFiltersChange({ ...filters, page: filters.page - 1 })}
              style={{ padding: '8px 16px' }}
            >
              <i className="fas fa-chevron-left"></i> Previous
            </button>
            <button
              className="btn btn-secondary"
              disabled={filters.page * filters.size >= users.total}
              onClick={() => onFiltersChange({ ...filters, page: filters.page + 1 })}
              style={{ padding: '8px 16px' }}
            >
              Next <i className="fas fa-chevron-right"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;