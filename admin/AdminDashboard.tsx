import React, { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import UsersList from './components/UsersList';
import VerificationManagement from './components/VerificationManagement';
import ReportedProfiles from './components/ReportedProfiles';
import PaymentsHistory from './components/PaymentsHistory';
import ProfileDeactivation from './components/ProfileDeactivation';
import './AdminDashboard.css';

type TabType = 'users' | 'verifications' | 'reports' | 'payments' | 'deactivate';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('users');
  const [adminEmail, setAdminEmail] = useState('');

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setAdminEmail(user.email || '');
    }
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.location.reload();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const tabs = [
    { id: 'users' as TabType, label: 'Users', icon: '👥' },
    { id: 'verifications' as TabType, label: 'Verifications', icon: '✅' },
    { id: 'reports' as TabType, label: 'Reports', icon: '🚨' },
    { id: 'payments' as TabType, label: 'Payments', icon: '💰' },
    { id: 'deactivate' as TabType, label: 'Deactivate', icon: '🚫' },
  ];

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div className="admin-header-content">
          <h1>Admin Dashboard</h1>
          <div className="admin-header-right">
            <span className="admin-email">{adminEmail}</span>
            <button onClick={handleLogout} className="admin-logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="admin-content">
        <aside className="admin-sidebar">
          <nav className="admin-nav">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`admin-nav-item ${activeTab === tab.id ? 'active' : ''}`}
              >
                <span className="admin-nav-icon">{tab.icon}</span>
                <span className="admin-nav-label">{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="admin-main">
          {activeTab === 'users' && <UsersList />}
          {activeTab === 'verifications' && <VerificationManagement />}
          {activeTab === 'reports' && <ReportedProfiles />}
          {activeTab === 'payments' && <PaymentsHistory />}
          {activeTab === 'deactivate' && <ProfileDeactivation />}
        </main>
      </div>
    </div>
  );
}

