import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

interface User {
  uid: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  isActive?: boolean;
  isFake?: boolean;
  deactivatedAt?: string;
  deactivationReason?: string;
}

export default function ProfileDeactivation() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deactivationReason, setDeactivationReason] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      // Fetch all users, you can filter by isFake or isActive
      const q = query(usersRef, orderBy('createdAt', 'desc'), limit(100));

      const snapshot = await getDocs(q);
      const usersData: User[] = [];

      snapshot.forEach((doc) => {
        usersData.push({ uid: doc.id, ...doc.data() } as User);
      });

      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (userId: string) => {
    if (!deactivationReason.trim()) {
      alert('Please provide a reason for deactivation');
      return;
    }

    if (!confirm('Deactivate this profile? This action can be reversed later.')) return;

    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        isActive: false,
        isFake: true,
        deactivatedAt: serverTimestamp(),
        deactivationReason: deactivationReason,
        updatedAt: serverTimestamp(),
      });

      setUsers(users.map(u => u.uid === userId ? { ...u, isActive: false, isFake: true } : u));
      alert('Profile deactivated successfully');
      setSelectedUser(null);
      setDeactivationReason('');
    } catch (error) {
      console.error('Error deactivating profile:', error);
      alert('Failed to deactivate profile');
    }
  };

  const handleReactivate = async (userId: string) => {
    if (!confirm('Reactivate this profile?')) return;

    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        isActive: true,
        isFake: false,
        deactivatedAt: null,
        deactivationReason: null,
        updatedAt: serverTimestamp(),
      });

      setUsers(users.map(u => u.uid === userId ? { ...u, isActive: true, isFake: false } : u));
      alert('Profile reactivated successfully');
    } catch (error) {
      console.error('Error reactivating profile:', error);
      alert('Failed to reactivate profile');
    }
  };

  const filteredUsers = users.filter(user => {
    const search = searchTerm.toLowerCase();
    return (
      user.name?.toLowerCase().includes(search) ||
      user.email?.toLowerCase().includes(search) ||
      user.phoneNumber?.includes(search) ||
      (user.isFake && 'fake').includes(search)
    );
  });

  const fakeProfiles = filteredUsers.filter(u => u.isFake || u.isActive === false);
  const activeProfiles = filteredUsers.filter(u => u.isActive !== false && !u.isFake);

  if (loading) {
    return <div className="admin-loading">Loading profiles...</div>;
  }

  return (
    <div>
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Profile Deactivation</h2>
          <div>
            <input
              type="text"
              placeholder="Search profiles..."
              className="admin-search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginBottom: '20px', display: 'flex', gap: '12px' }}>
          <span className="admin-badge danger">Fake/Deactivated: {fakeProfiles.length}</span>
          <span className="admin-badge active">Active: {activeProfiles.length}</span>
        </div>

        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email/Phone</th>
                <th>Status</th>
                <th>Deactivation Reason</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="admin-empty">No profiles found</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.uid}>
                    <td>{user.name || 'N/A'}</td>
                    <td>{user.email || user.phoneNumber || 'N/A'}</td>
                    <td>
                      {user.isFake || user.isActive === false ? (
                        <span className="admin-badge inactive">Deactivated</span>
                      ) : (
                        <span className="admin-badge active">Active</span>
                      )}
                    </td>
                    <td>{user.deactivationReason || 'N/A'}</td>
                    <td>
                      {user.isActive !== false && !user.isFake ? (
                        <button
                          className="admin-button danger"
                          onClick={() => setSelectedUser(user)}
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          className="admin-button success"
                          onClick={() => handleReactivate(user.uid)}
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Deactivate Profile</h2>
            <button
              className="admin-button secondary"
              onClick={() => {
                setSelectedUser(null);
                setDeactivationReason('');
              }}
            >
              Cancel
            </button>
          </div>

          <div className="admin-form-group">
            <label>User: {selectedUser.name || selectedUser.email || selectedUser.phoneNumber}</label>
            <label>Reason for Deactivation (Required)</label>
            <textarea
              value={deactivationReason}
              onChange={(e) => setDeactivationReason(e.target.value)}
              placeholder="Enter reason for deactivation..."
              rows={4}
              className="admin-textarea"
            />
          </div>

          <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
            <button
              className="admin-button danger"
              onClick={() => handleDeactivate(selectedUser.uid)}
            >
              Confirm Deactivation
            </button>
            <button
              className="admin-button secondary"
              onClick={() => {
                setSelectedUser(null);
                setDeactivationReason('');
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

