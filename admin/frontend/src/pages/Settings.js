import React, { useState } from 'react';
import toast from 'react-hot-toast';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    // General Settings
    companyName: 'BrandWatch Analytics',
    timezone: 'UTC',
    language: 'English',
    dateFormat: 'MM/DD/YYYY',
    currency: 'USD',
    
    // Notification Settings
    emailNotifications: true,
    pushNotifications: false,
    securityAlerts: true,
    weeklyReports: true,
    marketingEmails: false,
    systemUpdates: true,
    
    // Security Settings
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    loginAlerts: true,
    ipWhitelist: false,
    
    // Integration Settings
    googleAnalytics: true,
    slackIntegration: false,
    zapierWebhooks: false,
    apiAccess: true,
    webhookUrl: '',
    
    // Appearance Settings
    theme: 'light',
    sidebarCollapsed: false,
    compactMode: false
  });

  const [hasChanges, setHasChanges] = useState(false);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    // Simulate API call
    setHasChanges(false);
    toast.success('Settings saved successfully!');
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all settings to default values?')) {
      setSettings({
        companyName: 'BrandWatch Analytics',
        timezone: 'UTC',
        language: 'English',
        dateFormat: 'MM/DD/YYYY',
        currency: 'USD',
        emailNotifications: true,
        pushNotifications: false,
        securityAlerts: true,
        weeklyReports: true,
        marketingEmails: false,
        systemUpdates: true,
        twoFactorAuth: false,
        sessionTimeout: 30,
        passwordExpiry: 90,
        loginAlerts: true,
        ipWhitelist: false,
        googleAnalytics: true,
        slackIntegration: false,
        zapierWebhooks: false,
        apiAccess: true,
        webhookUrl: '',
        theme: 'light',
        sidebarCollapsed: false,
        compactMode: false
      });
      setHasChanges(false);
      toast.success('Settings reset to default values');
    }
  };

  const handleDiscard = () => {
    if (window.confirm('Discard all unsaved changes?')) {
      // Reload the page to reset changes
      window.location.reload();
    }
  };

  const TabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
              <i className="fas fa-cog" style={{ color: '#3498db', fontSize: '1.2rem' }}></i>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>General Settings</h3>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Company Name</label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) => handleSettingChange('companyName', e.target.value)}
                  className="form-control"
                  placeholder="Enter your company name"
                />
                <small style={{ color: '#666', fontSize: '12px' }}>This name will appear in reports and emails</small>
              </div>
              <div className="form-group">
                <label>Default Timezone</label>
                <select
                  value={settings.timezone}
                  onChange={(e) => handleSettingChange('timezone', e.target.value)}
                  className="form-control"
                >
                  <option value="UTC">UTC (Coordinated Universal Time)</option>
                  <option value="EST">Eastern Time (EST/EDT)</option>
                  <option value="PST">Pacific Time (PST/PDT)</option>
                  <option value="CET">Central European Time (CET)</option>
                  <option value="GMT">Greenwich Mean Time (GMT)</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Language</label>
                <select
                  value={settings.language}
                  onChange={(e) => handleSettingChange('language', e.target.value)}
                  className="form-control"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Japanese">Japanese</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date Format</label>
                <select
                  value={settings.dateFormat}
                  onChange={(e) => handleSettingChange('dateFormat', e.target.value)}
                  className="form-control"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY (US Format)</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY (European Format)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (ISO Format)</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Currency</label>
                <select
                  value={settings.currency}
                  onChange={(e) => handleSettingChange('currency', e.target.value)}
                  className="form-control"
                >
                  <option value="USD">US Dollar (USD)</option>
                  <option value="EUR">Euro (EUR)</option>
                  <option value="GBP">British Pound (GBP)</option>
                  <option value="JPY">Japanese Yen (JPY)</option>
                </select>
              </div>
              <div className="form-group">
                {/* Spacer for alignment */}
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
              <i className="fas fa-bell" style={{ color: '#f39c12', fontSize: '1.2rem' }}></i>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>Notification Preferences</h3>
            </div>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              <div className="card" style={{ padding: '20px', border: '1px solid #e9ecef' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Email Notifications</h4>
                <div style={{ display: 'grid', gap: '15px' }}>
                  {[
                    { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive important updates via email' },
                    { key: 'securityAlerts', label: 'Security Alerts', description: 'Immediate security-related notifications' },
                    { key: 'weeklyReports', label: 'Weekly Reports', description: 'Automated weekly performance reports' },
                    { key: 'systemUpdates', label: 'System Updates', description: 'Product updates and feature announcements' },
                    { key: 'marketingEmails', label: 'Marketing Emails', description: 'Promotional content and tips' }
                  ].map(item => (
                    <div key={item.key} className="form-group" style={{ margin: 0 }}>
                      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <div>
                          <div style={{ fontWeight: '500', color: '#2c3e50' }}>{item.label}</div>
                          <div style={{ fontSize: '13px', color: '#666' }}>{item.description}</div>
                        </div>
                        <div style={{ position: 'relative' }}>
                          <input
                            type="checkbox"
                            checked={settings[item.key]}
                            onChange={(e) => handleSettingChange(item.key, e.target.checked)}
                            style={{ width: '44px', height: '24px' }}
                          />
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: '20px', border: '1px solid #e9ecef' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Push Notifications</h4>
                <div className="form-group" style={{ margin: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <div>
                      <div style={{ fontWeight: '500', color: '#2c3e50' }}>Browser & Mobile Notifications</div>
                      <div style={{ fontSize: '13px', color: '#666' }}>Receive real-time notifications in your browser and mobile app</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.pushNotifications}
                      onChange={(e) => handleSettingChange('pushNotifications', e.target.checked)}
                      style={{ width: '44px', height: '24px' }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        );

      case 'security':
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
              <i className="fas fa-shield-alt" style={{ color: '#e74c3c', fontSize: '1.2rem' }}></i>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>Security Settings</h3>
            </div>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              <div className="card" style={{ padding: '20px', border: '1px solid #e9ecef' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Authentication</h4>
                <div style={{ display: 'grid', gap: '15px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <div>
                        <div style={{ fontWeight: '500', color: '#2c3e50' }}>Two-Factor Authentication</div>
                        <div style={{ fontSize: '13px', color: '#666' }}>Add an extra layer of security to your account</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.twoFactorAuth}
                        onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}
                        style={{ width: '44px', height: '24px' }}
                      />
                    </label>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <div>
                        <div style={{ fontWeight: '500', color: '#2c3e50' }}>Login Alerts</div>
                        <div style={{ fontSize: '13px', color: '#666' }}>Get notified of new sign-ins from unknown devices</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.loginAlerts}
                        onChange={(e) => handleSettingChange('loginAlerts', e.target.checked)}
                        style={{ width: '44px', height: '24px' }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="card" style={{ padding: '20px', border: '1px solid #e9ecef' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Session Management</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Session Timeout</label>
                    <select
                      value={settings.sessionTimeout}
                      onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value))}
                      className="form-control"
                    >
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={60}>1 hour</option>
                      <option value={120}>2 hours</option>
                      <option value={240}>4 hours</option>
                    </select>
                    <small style={{ color: '#666', fontSize: '12px' }}>Automatically log out after period of inactivity</small>
                  </div>
                  <div className="form-group">
                    <label>Password Expiry</label>
                    <select
                      value={settings.passwordExpiry}
                      onChange={(e) => handleSettingChange('passwordExpiry', parseInt(e.target.value))}
                      className="form-control"
                    >
                      <option value={30}>30 days</option>
                      <option value={60}>60 days</option>
                      <option value={90}>90 days</option>
                      <option value={180}>180 days</option>
                      <option value={365}>1 year</option>
                    </select>
                    <small style={{ color: '#666', fontSize: '12px' }}>Require password change after this period</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'integrations':
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
              <i className="fas fa-plug" style={{ color: '#9b59b6', fontSize: '1.2rem' }}></i>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>Integration Settings</h3>
            </div>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              <div className="card" style={{ padding: '20px', border: '1px solid #e9ecef' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Third-Party Integrations</h4>
                <div style={{ display: 'grid', gap: '15px' }}>
                  {[
                    { key: 'googleAnalytics', label: 'Google Analytics', description: 'Track user behavior and analytics', connected: true },
                    { key: 'slackIntegration', label: 'Slack Integration', description: 'Receive notifications in Slack', connected: false },
                    { key: 'zapierWebhooks', label: 'Zapier Webhooks', description: 'Connect with 3000+ apps via Zapier', connected: false },
                    { key: 'apiAccess', label: 'API Access', description: 'Enable REST API for developers', connected: true }
                  ].map(item => (
                    <div key={item.key} className="form-group" style={{ margin: 0 }}>
                      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div>
                            <div style={{ fontWeight: '500', color: '#2c3e50' }}>{item.label}</div>
                            <div style={{ fontSize: '13px', color: '#666' }}>{item.description}</div>
                          </div>
                          {item.connected && (
                            <span className="badge badge-success" style={{ fontSize: '10px', padding: '2px 6px' }}>
                              Connected
                            </span>
                          )}
                        </div>
                        <input
                          type="checkbox"
                          checked={settings[item.key]}
                          onChange={(e) => handleSettingChange(item.key, e.target.checked)}
                          style={{ width: '44px', height: '24px' }}
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: '20px', border: '1px solid #e9ecef' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Webhook Configuration</h4>
                <div className="form-group">
                  <label>Webhook URL</label>
                  <input
                    type="text"
                    value={settings.webhookUrl}
                    onChange={(e) => handleSettingChange('webhookUrl', e.target.value)}
                    className="form-control"
                    placeholder="https://your-domain.com/webhook"
                  />
                  <small style={{ color: '#666', fontSize: '12px' }}>Receive real-time events via webhooks</small>
                </div>
                <button className="btn btn-outline" style={{ marginTop: '10px' }}>
                  <i className="fas fa-bolt"></i> Test Webhook
                </button>
              </div>
            </div>
          </div>
        );

      case 'appearance':
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
              <i className="fas fa-palette" style={{ color: '#2ecc71', fontSize: '1.2rem' }}></i>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>Appearance Settings</h3>
            </div>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              <div className="card" style={{ padding: '20px', border: '1px solid #e9ecef' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Theme & Layout</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Theme</label>
                    <select
                      value={settings.theme}
                      onChange={(e) => handleSettingChange('theme', e.target.value)}
                      className="form-control"
                    >
                      <option value="light">Light Theme</option>
                      <option value="dark">Dark Theme</option>
                      <option value="auto">Auto (System Preference)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Sidebar</label>
                    <select
                      value={settings.sidebarCollapsed ? 'collapsed' : 'expanded'}
                      onChange={(e) => handleSettingChange('sidebarCollapsed', e.target.value === 'collapsed')}
                      className="form-control"
                    >
                      <option value="expanded">Expanded</option>
                      <option value="collapsed">Collapsed</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-group" style={{ marginTop: '15px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <div>
                      <div style={{ fontWeight: '500', color: '#2c3e50' }}>Compact Mode</div>
                      <div style={{ fontSize: '13px', color: '#666' }}>Reduce padding and spacing for more content density</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.compactMode}
                      onChange={(e) => handleSettingChange('compactMode', e.target.checked)}
                      style={{ width: '44px', height: '24px' }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div>
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0 }}>System Settings</h2>
            <p style={{ color: '#666', margin: '5px 0 0 0' }}>Configure your platform preferences and integrations</p>
          </div>
          
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {hasChanges && (
              <span className="badge badge-warning" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <i className="fas fa-exclamation-circle"></i>
                Unsaved Changes
              </span>
            )}
            <button 
              className="btn btn-secondary" 
              onClick={handleDiscard}
              disabled={!hasChanges}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px',
                opacity: hasChanges ? 1 : 0.6
              }}
            >
              <i className="fas fa-times"></i> Discard
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handleSave}
              disabled={!hasChanges}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px',
                opacity: hasChanges ? 1 : 0.6
              }}
            >
              <i className="fas fa-save"></i> Save Changes
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', minHeight: '600px' }}>
          {/* Sidebar Navigation */}
          <div style={{ 
            width: '280px', 
            borderRight: '1px solid #eee', 
            background: '#f8f9fa',
            padding: '20px 0'
          }}>
            {[
              { id: 'general', label: 'General', icon: 'fas fa-cog', description: 'Basic platform settings' },
              { id: 'notifications', label: 'Notifications', icon: 'fas fa-bell', description: 'Alert preferences' },
              { id: 'security', label: 'Security', icon: 'fas fa-shield-alt', description: 'Security & authentication' },
              { id: 'integrations', label: 'Integrations', icon: 'fas fa-plug', description: 'Third-party services' },
              { id: 'appearance', label: 'Appearance', icon: 'fas fa-palette', description: 'UI & theme settings' }
            ].map(tab => (
              <div
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '15px 20px',
                  cursor: 'pointer',
                  background: activeTab === tab.id ? '#3498db' : 'transparent',
                  color: activeTab === tab.id ? 'white' : '#333',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  transition: 'all 0.3s',
                  borderRight: activeTab === tab.id ? '3px solid #2980b9' : '3px solid transparent'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== tab.id) {
                    e.currentTarget.style.background = '#e9ecef';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== tab.id) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <i className={tab.icon} style={{ width: '20px', textAlign: 'center' }}></i>
                <div>
                  <div style={{ fontWeight: '500', fontSize: '14px' }}>{tab.label}</div>
                  <div style={{ 
                    fontSize: '12px', 
                    opacity: activeTab === tab.id ? 0.9 : 0.6,
                    marginTop: '2px'
                  }}>
                    {tab.description}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Content Area */}
          <div style={{ flex: 1, padding: '30px', background: 'white' }}>
            <TabContent />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;