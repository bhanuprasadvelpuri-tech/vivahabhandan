import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import './VerificationManagement.css';

interface Verification {
  userId: string;
  documentType: string;
  frontImageUrl: string;
  backImageUrl?: string;
  selfieUrl: string;
  adminStatus: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  submittedAt: any;
}

export default function VerificationManagement() {
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedVerification, setSelectedVerification] = useState<Verification | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    fetchVerifications();
  }, [filter]);

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      const verificationsRef = collection(db, 'verification');
      let q = query(verificationsRef, orderBy('submittedAt', 'desc'));

      if (filter !== 'all') {
        q = query(verificationsRef, where('adminStatus', '==', filter), orderBy('submittedAt', 'desc'));
      }

      const snapshot = await getDocs(q);
      const verificationsData: Verification[] = [];

      snapshot.forEach((doc) => {
        verificationsData.push({ userId: doc.id, ...doc.data() } as Verification);
      });

      setVerifications(verificationsData);
    } catch (error) {
      console.error('Error fetching verifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId: string) => {
    if (!confirm('Approve this verification?')) return;

    try {
      const verificationRef = doc(db, 'verification', userId);
      await updateDoc(verificationRef, {
        adminStatus: 'approved',
        reviewedAt: serverTimestamp(),
        reviewedBy: (await import('firebase/auth')).auth.currentUser?.uid,
        adminNotes: adminNotes || null,
      });

      // Also update user profile
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        verificationStatus: 'approved',
        isVerified: true,
        updatedAt: serverTimestamp(),
      });

      alert('Verification approved successfully');
      setSelectedVerification(null);
      setAdminNotes('');
      fetchVerifications();
    } catch (error) {
      console.error('Error approving verification:', error);
      alert('Failed to approve verification');
    }
  };

  const handleReject = async (userId: string) => {
    if (!adminNotes.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    if (!confirm('Reject this verification?')) return;

    try {
      const verificationRef = doc(db, 'verification', userId);
      await updateDoc(verificationRef, {
        adminStatus: 'rejected',
        reviewedAt: serverTimestamp(),
        reviewedBy: (await import('firebase/auth')).auth.currentUser?.uid,
        adminNotes: adminNotes,
      });

      // Also update user profile
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        verificationStatus: 'rejected',
        isVerified: false,
        updatedAt: serverTimestamp(),
      });

      alert('Verification rejected');
      setSelectedVerification(null);
      setAdminNotes('');
      fetchVerifications();
    } catch (error) {
      console.error('Error rejecting verification:', error);
      alert('Failed to reject verification');
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading verifications...</div>;
  }

  return (
    <div>
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Verification Management</h2>
          <div className="admin-filter-buttons">
            <button
              className={`admin-button ${filter === 'all' ? 'primary' : 'secondary'}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`admin-button ${filter === 'pending' ? 'primary' : 'secondary'}`}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
            <button
              className={`admin-button ${filter === 'approved' ? 'primary' : 'secondary'}`}
              onClick={() => setFilter('approved')}
            >
              Approved
            </button>
            <button
              className={`admin-button ${filter === 'rejected' ? 'primary' : 'secondary'}`}
              onClick={() => setFilter('rejected')}
            >
              Rejected
            </button>
          </div>
        </div>

        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Document Type</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {verifications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="admin-empty">No verifications found</td>
                </tr>
              ) : (
                verifications.map((verification) => (
                  <tr key={verification.userId}>
                    <td>{verification.userId.substring(0, 8)}...</td>
                    <td>{verification.documentType}</td>
                    <td>
                      <span className={`admin-badge ${verification.adminStatus}`}>
                        {verification.adminStatus}
                      </span>
                    </td>
                    <td>
                      {verification.submittedAt
                        ? new Date(verification.submittedAt.toDate?.() || verification.submittedAt).toLocaleDateString()
                        : 'N/A'}
                    </td>
                    <td>
                      <button
                        className="admin-button primary"
                        onClick={() => setSelectedVerification(verification)}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedVerification && (
        <div className="admin-card verification-modal">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Review Verification</h2>
            <button
              className="admin-button secondary"
              onClick={() => {
                setSelectedVerification(null);
                setAdminNotes('');
              }}
            >
              Close
            </button>
          </div>

          <div className="verification-images">
            <div className="verification-image-group">
              <h3>Front Document</h3>
              <img src={selectedVerification.frontImageUrl} alt="Front" className="verification-image" />
            </div>
            {selectedVerification.backImageUrl && (
              <div className="verification-image-group">
                <h3>Back Document</h3>
                <img src={selectedVerification.backImageUrl} alt="Back" className="verification-image" />
              </div>
            )}
            <div className="verification-image-group">
              <h3>Selfie</h3>
              <img src={selectedVerification.selfieUrl} alt="Selfie" className="verification-image" />
            </div>
          </div>

          <div className="admin-form-group">
            <label>Admin Notes (Required for rejection)</label>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Enter notes or reason for rejection..."
              rows={4}
              className="admin-textarea"
            />
          </div>

          <div className="verification-actions">
            <button
              className="admin-button success"
              onClick={() => handleApprove(selectedVerification.userId)}
            >
              Approve
            </button>
            <button
              className="admin-button danger"
              onClick={() => handleReject(selectedVerification.userId)}
            >
              Reject
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

