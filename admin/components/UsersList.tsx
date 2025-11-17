import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit, startAfter, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import './UsersList.css';

interface User {
  uid: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  gender?: string;
  age?: number;
  plan?: string;
  isActive?: boolean;
  createdAt?: any;
}

export default function UsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      const q = query(usersRef, orderBy('createdAt', 'desc'), limit(50));
      
      const snapshot = await getDocs(q);
      const usersData: User[] = [];
      
      snapshot.forEach((doc) => {
        usersData.push({ uid: doc.id, ...doc.data() } as User);
      });

      setUsers(usersData);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === 50);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (userId: string) => {
    if (!confirm('Are you sure you want to deactivate this user?')) return;

    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        isActive: false,
        deactivatedAt: new Date().toISOString(),
      });
      
      setUsers(users.map(u => u.uid === userId ? { ...u, isActive: false } : u));
      alert('User deactivated successfully');
    } catch (error) {
      console.error('Error deactivating user:', error);
      alert('Failed to deactivate user');
    }
  };

  const handleActivate = async (userId: string) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        isActive: true,
        deactivatedAt: null,
      });
      
      setUsers(users.map(u => u.uid === userId ? { ...u, isActive: true } : u));
      alert('User activated successfully');
    } catch (error) {
      console.error('Error activating user:', error);
      alert('Failed to activate user');
    }
  };

  const filteredUsers = users.filter(user => {
    const search = searchTerm.toLowerCase();
    return (
      user.name?.toLowerCase().includes(search) ||
      user.email?.toLowerCase().includes(search) ||
      user.phoneNumber?.includes(search)
    );
  });

  if (loading) {
    return <div className="admin-loading">Loading users...</div>;
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">All Users</h2>
        <div>
          <input
            type="text"
            placeholder="Search users..."
            className="admin-search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email/Phone</th>
              <th>Gender</th>
              <th>Age</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={7} className="admin-empty">No users found</td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.uid}>
                  <td>{user.name || 'N/A'}</td>
                  <td>{user.email || user.phoneNumber || 'N/A'}</td>
                  <td>{user.gender || 'N/A'}</td>
                  <td>{user.age || 'N/A'}</td>
                  <td>
                    <span className={`admin-badge ${user.plan === 'free' ? 'secondary' : 'success'}`}>
                      {user.plan || 'free'}
                    </span>
                  </td>
                  <td>
                    <span className={`admin-badge ${user.isActive !== false ? 'active' : 'inactive'}`}>
                      {user.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    {user.isActive !== false ? (
                      <button
                        className="admin-button danger"
                        onClick={() => handleDeactivate(user.uid)}
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        className="admin-button success"
                        onClick={() => handleActivate(user.uid)}
                      >
                        Activate
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="admin-pagination">
        <button onClick={fetchUsers} disabled={!hasMore}>
          Load More
        </button>
        <span>Total: {filteredUsers.length} users</span>
      </div>
    </div>
  );
}

