import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [loading, setLoading] = useState(false);
  const [realTimeData, setRealTimeData] = useState({
    totalUsers: 1247,
    activeUsers: 893,
    newUsers: 42,
    userGrowth: 12.5,
    engagementRate: 68.3,
    avgSession: 24.7,
    retentionRate: 45.2,
    bounceRate: 32.1,
    pageViews: 12457,
    conversions: 234
  });
  
  const [chartData, setChartData] = useState({
    userGrowth: [],
    engagement: [],
    retention: [],
    pageViews: [],
    conversions: []
  });

  const navigate = useNavigate();

  // Simulate real-time data updates
  useEffect(() => {
    // Initial data load
    generateChartData();
    
    // Real-time updates every 5 seconds
    const interval = setInterval(() => {
      updateRealTimeData();
      generateChartData();
    }, 5000);

    return () => clearInterval(interval);
  }, [timeRange]);

  const updateRealTimeData = () => {
    setRealTimeData(prev => ({
      ...prev,
      activeUsers: Math.max(800, Math.min(1200, prev.activeUsers + Math.floor(Math.random() * 10) - 5)),
      newUsers: prev.newUsers + Math.floor(Math.random() * 3),
      pageViews: prev.pageViews + Math.floor(Math.random() * 50),
      conversions: prev.conversions + Math.floor(Math.random() * 5),
      engagementRate: Math.max(60, Math.min(75, prev.engagementRate + (Math.random() - 0.5))),
      avgSession: Math.max(20, Math.min(30, prev.avgSession + (Math.random() - 0.3)))
    }));
  };

  const generateChartData = () => {
    const baseData = {
      userGrowth: [120, 190, 300, 500, 800, 1247],
      engagement: [65, 59, 80, 81, 56, 55, 40],
      retention: [35, 40, 45, 42, 48, 45, 52],
      pageViews: [2450, 3120, 2980, 3450, 4120, 3870, 4560],
      conversions: [45, 52, 48, 65, 72, 68, 80]
    };

    // Add some random variation to simulate real data
    const variedData = {};
    Object.keys(baseData).forEach(key => {
      variedData[key] = baseData[key].map(value => 
        Math.max(0, value + (Math.random() - 0.5) * value * 0.1)
      );
    });

    setChartData(variedData);
  };

  const recentActivities = [
    { user: 'John Doe', action: 'Created account', time: '2 mins ago', type: 'success', value: '+1' },
    { user: 'Sarah Wilson', action: 'Upgraded to Pro', time: '1 hour ago', type: 'upgrade', value: '+$99' },
    { user: 'Mike Johnson', action: 'Downloaded report', time: '3 hours ago', type: 'info', value: 'Report' },
    { user: 'Emily Davis', action: 'Cancelled subscription', time: '5 hours ago', type: 'warning', value: '-1' },
    { user: 'Alex Brown', action: 'Logged in', time: 'Yesterday', type: 'success', value: 'Login' }
  ];

  const topPages = [
    { page: '/dashboard', visits: 1245, bounceRate: '12%', avgTime: '4:32' },
    { page: '/analytics', visits: 987, bounceRate: '8%', avgTime: '6:15' },
    { page: '/users', visits: 856, bounceRate: '15%', avgTime: '3:45' },
    { page: '/settings', visits: 654, bounceRate: '22%', avgTime: '2:30' },
    { page: '/reports', visits: 543, bounceRate: '18%', avgTime: '5:12' }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'success': return 'fas fa-check-circle';
      case 'upgrade': return 'fas fa-arrow-up';
      case 'info': return 'fas fa-info-circle';
      case 'warning': return 'fas fa-exclamation-triangle';
      default: return 'fas fa-circle';
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'success': return '#27ae60';
      case 'upgrade': return '#3498db';
      case 'info': return '#f39c12';
      case 'warning': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const handleExport = (format) => {
    switch (format) {
      case 'csv':
        toast.success('Analytics data exported as CSV');
        break;
      case 'pdf':
        toast.success('Analytics report generated as PDF');
        break;
      case 'excel':
        toast.success('Data exported to Excel format');
        break;
      default:
        toast.success('Export completed successfully');
    }
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      generateChartData();
      setLoading(false);
      toast.success(`Time range updated to ${getTimeRangeLabel(range)}`);
    }, 1000);
  };

  const getTimeRangeLabel = (range) => {
    switch (range) {
      case '24h': return 'Last 24 Hours';
      case '7d': return 'Last 7 Days';
      case '30d': return 'Last 30 Days';
      case '90d': return 'Last 90 Days';
      default: return range;
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      generateChartData();
      setLoading(false);
      toast.success('Analytics data refreshed');
    }, 1500);
  };

  const handleViewDetails = (metric) => {
    toast.success(`Opening detailed view for ${metric}`);
    // In a real app, this would navigate to a detailed analytics page
  };

  return (
    <div>
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: 0 }}>Analytics Dashboard</h2>
            <p style={{ color: '#666', margin: '5px 0 0 0' }}>
              Real-time insights and performance metrics
              {loading && <span style={{ marginLeft: '10px', color: '#3498db' }}>
                <i className="fas fa-sync fa-spin"></i> Updating...
              </span>}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <select 
                value={timeRange}
                onChange={(e) => handleTimeRangeChange(e.target.value)}
                style={{ 
                  padding: '8px 35px 8px 12px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px',
                  background: 'white',
                  cursor: 'pointer',
                  minWidth: '140px'
                }}
                disabled={loading}
              >
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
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
            
            <button 
              className="btn btn-secondary"
              onClick={handleRefresh}
              disabled={loading}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <i className={`fas fa-sync ${loading ? 'fa-spin' : ''}`}></i> Refresh
            </button>

            <div style={{ position: 'relative' }}>
              <button 
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <i className="fas fa-download"></i> Export
              </button>
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                background: 'white',
                border: '1px solid #ddd',
                borderRadius: '4px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                padding: '8px 0',
                minWidth: '120px',
                display: 'none',
                zIndex: 1000
              }} className="export-dropdown">
                <div style={{ padding: '8px 16px', cursor: 'pointer', fontSize: '14px' }} onClick={() => handleExport('csv')}>
                  CSV Format
                </div>
                <div style={{ padding: '8px 16px', cursor: 'pointer', fontSize: '14px' }} onClick={() => handleExport('pdf')}>
                  PDF Report
                </div>
                <div style={{ padding: '8px 16px', cursor: 'pointer', fontSize: '14px' }} onClick={() => handleExport('excel')}>
                  Excel File
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #3498db', cursor: 'pointer' }} onClick={() => handleViewDetails('users')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
            <i className="fas fa-users" style={{ color: '#3498db', fontSize: '1.5rem' }}></i>
            <h3 style={{ margin: 0, color: '#2c3e50' }}>{realTimeData.totalUsers.toLocaleString()}</h3>
          </div>
          <p style={{ margin: 0, color: '#666', fontWeight: '500' }}>Total Users</p>
          <small style={{ color: '#27ae60' }}>+{realTimeData.userGrowth}% growth</small>
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#3498db' }}>
            <i className="fas fa-chart-line"></i> View Details
          </div>
        </div>

        <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #27ae60', cursor: 'pointer' }} onClick={() => handleViewDetails('active users')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
            <i className="fas fa-user-check" style={{ color: '#27ae60', fontSize: '1.5rem' }}></i>
            <h3 style={{ margin: 0, color: '#2c3e50' }}>{realTimeData.activeUsers.toLocaleString()}</h3>
          </div>
          <p style={{ margin: 0, color: '#666', fontWeight: '500' }}>Active Users</p>
          <small style={{ color: '#27ae60' }}>{realTimeData.engagementRate}% engagement</small>
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#27ae60' }}>
            <i className="fas fa-chart-line"></i> View Details
          </div>
        </div>

        <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #e74c3c', cursor: 'pointer' }} onClick={() => handleViewDetails('conversions')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
            <i className="fas fa-chart-line" style={{ color: '#e74c3c', fontSize: '1.5rem' }}></i>
            <h3 style={{ margin: 0, color: '#2c3e50' }}>{realTimeData.newUsers}</h3>
          </div>
          <p style={{ margin: 0, color: '#666', fontWeight: '500' }}>New Users (Today)</p>
          <small style={{ color: '#27ae60' }}>+15% from yesterday</small>
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#e74c3c' }}>
            <i className="fas fa-chart-line"></i> View Details
          </div>
        </div>

        <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #f39c12', cursor: 'pointer' }} onClick={() => handleViewDetails('sessions')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
            <i className="fas fa-clock" style={{ color: '#f39c12', fontSize: '1.5rem' }}></i>
            <h3 style={{ margin: 0, color: '#2c3e50' }}>{realTimeData.avgSession}m</h3>
          </div>
          <p style={{ margin: 0, color: '#666', fontWeight: '500' }}>Avg. Session</p>
          <small style={{ color: '#27ae60' }}>+2.3m from last week</small>
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#f39c12' }}>
            <i className="fas fa-chart-line"></i> View Details
          </div>
        </div>
      </div>

      {/* Charts and Detailed Analytics */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Main Chart Area */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>User Growth Overview</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-outline active" style={{ padding: '6px 12px', fontSize: '12px' }}>Users</button>
              <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>Engagement</button>
              <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>Revenue</button>
            </div>
          </div>
          <div style={{ padding: '20px', height: '300px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '8px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <div style={{ textAlign: 'center' }}>
              <i className="fas fa-chart-line" style={{ fontSize: '3rem', marginBottom: '15px' }}></i>
              <h3>Real-time Analytics</h3>
              <p>Live data updates every 5 seconds</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{realTimeData.pageViews}</div>
                  <div style={{ fontSize: '12px', opacity: 0.9 }}>Page Views</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{realTimeData.conversions}</div>
                  <div style={{ fontSize: '12px', opacity: 0.9 }}>Conversions</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{realTimeData.bounceRate}%</div>
                  <div style={{ fontSize: '12px', opacity: 0.9 }}>Bounce Rate</div>
                </div>
              </div>
            </div>
            <div style={{ position: 'absolute', top: '15px', right: '15px', background: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: '12px', fontSize: '12px' }}>
              <i className="fas fa-circle" style={{ color: '#2ecc71', marginRight: '5px', fontSize: '8px' }}></i>
              Live
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>Recent Activity</h3>
            <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
              View All
            </button>
          </div>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {recentActivities.map((activity, index) => (
              <div key={index} style={{ 
                padding: '12px', 
                borderBottom: '1px solid #eee',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'background-color 0.2s'
              }} onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f8f9fa';
              }} onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}>
                <i 
                  className={getActivityIcon(activity.type)} 
                  style={{ color: getActivityColor(activity.type), fontSize: '16px' }}
                ></i>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '500', color: '#2c3e50' }}>{activity.user}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>{activity.action}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ 
                    fontSize: '11px', 
                    color: '#999',
                    background: '#f8f9fa',
                    padding: '2px 6px',
                    borderRadius: '10px'
                  }}>{activity.time}</span>
                  <span style={{ 
                    fontSize: '11px', 
                    fontWeight: '500',
                    color: getActivityColor(activity.type),
                    background: 'rgba(52, 152, 219, 0.1)',
                    padding: '2px 6px',
                    borderRadius: '10px'
                  }}>{activity.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Analytics Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Top Pages */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>Top Pages</h3>
            <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
              <i className="fas fa-expand"></i>
            </button>
          </div>
          <div style={{ padding: '15px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <th style={{ textAlign: 'left', padding: '8px', fontSize: '12px', color: '#666', fontWeight: '500' }}>Page</th>
                  <th style={{ textAlign: 'right', padding: '8px', fontSize: '12px', color: '#666', fontWeight: '500' }}>Visits</th>
                  <th style={{ textAlign: 'right', padding: '8px', fontSize: '12px', color: '#666', fontWeight: '500' }}>Bounce Rate</th>
                  <th style={{ textAlign: 'right', padding: '8px', fontSize: '12px', color: '#666', fontWeight: '500' }}>Avg. Time</th>
                </tr>
              </thead>
              <tbody>
                {topPages.map((page, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #f8f9fa' }}>
                    <td style={{ padding: '10px 8px', fontSize: '13px' }}>{page.page}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', fontSize: '13px', fontWeight: '500' }}>{page.visits.toLocaleString()}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', fontSize: '13px', color: page.bounceRate > '15%' ? '#e74c3c' : '#27ae60' }}>{page.bounceRate}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', fontSize: '13px' }}>{page.avgTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Demographics */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>User Demographics</h3>
            <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
              <i className="fas fa-expand"></i>
            </button>
          </div>
          <div style={{ padding: '20px' }}>
            {[
              { region: 'North America', percentage: 42, color: '#3498db' },
              { region: 'Europe', percentage: 31, color: '#27ae60' },
              { region: 'Asia Pacific', percentage: 18, color: '#f39c12' },
              { region: 'Other', percentage: 9, color: '#e74c3c' }
            ].map((item, index) => (
              <div key={index} style={{ marginBottom: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '500' }}>{item.region}</span>
                  <span style={{ fontSize: '13px', fontWeight: '500' }}>{item.percentage}%</span>
                </div>
                <div style={{ 
                  width: '100%', 
                  height: '8px', 
                  background: '#ecf0f1', 
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${item.percentage}%`,
                    height: '100%',
                    background: item.color,
                    borderRadius: '4px',
                    transition: 'width 0.5s ease'
                  }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Quick Actions</h3>
        </div>
        <div style={{ padding: '20px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/users')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <i className="fas fa-users"></i> User Management
          </button>
          <button 
            className="btn btn-success"
            onClick={() => handleExport('pdf')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <i className="fas fa-file-pdf"></i> Generate Report
          </button>
          <button 
            className="btn btn-info"
            onClick={handleRefresh}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <i className="fas fa-sync"></i> Refresh Data
          </button>
          <button 
            className="btn btn-warning"
            onClick={() => toast.success('Advanced analytics features coming soon!')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <i className="fas fa-chart-bar"></i> Advanced Analytics
          </button>
        </div>
      </div>
    </div>
  );
};

export default Analytics;