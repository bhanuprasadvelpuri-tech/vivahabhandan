import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

interface Report {
  id: string;
  reportedUserId: string;
  reportedByName?: string;
  reportedByEmail?: string;
  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: any;
}

export default function ReportedProfiles() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      // Note: You'll need to create a 'reports' collection in Firestore
      // For now, this is a placeholder structure
      const reportsRef = collection(db, 'reports');
      const q = query(reportsRef, orderBy('createdAt', 'desc'));

      const snapshot = await getDocs(q);
      const reportsData: Report[] = [];

      snapshot.forEach((doc) => {
        reportsData.push({ id: doc.id, ...doc.data() } as Report);
      });

      setReports(reportsData);
    } catch (error) {
      console.error('Error fetching reports:', error);
      // If collection doesn't exist, show empty state
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (reportId: string) => {
    try {
      const reportRef = doc(db, 'reports', reportId);
      await updateDoc(reportRef, {
        status: 'resolved',
        resolvedAt: new Date().toISOString(),
      });

      setReports(reports.map(r => r.id === reportId ? { ...r, status: 'resolved' } : r));
      alert('Report marked as resolved');
    } catch (error) {
      console.error('Error resolving report:', error);
      alert('Failed to resolve report');
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!confirm('Delete this report?')) return;

    try {
      const reportRef = doc(db, 'reports', reportId);
      await deleteDoc(reportRef);
      setReports(reports.filter(r => r.id !== reportId));
      alert('Report deleted');
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Failed to delete report');
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading reports...</div>;
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Reported Profiles</h2>
      </div>

      {reports.length === 0 ? (
        <div className="admin-empty">
          <p>No reports found. Reports collection needs to be created in Firestore.</p>
          <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
            Collection: 'reports' with fields: reportedUserId, reportedBy, reason, description, status, createdAt
          </p>
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reported User</th>
                <th>Reported By</th>
                <th>Reason</th>
                <th>Description</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id}>
                  <td>{report.reportedUserId.substring(0, 8)}...</td>
                  <td>{report.reportedByName || report.reportedByEmail || 'Anonymous'}</td>
                  <td>{report.reason}</td>
                  <td>{report.description || 'N/A'}</td>
                  <td>
                    <span className={`admin-badge ${report.status}`}>
                      {report.status}
                    </span>
                  </td>
                  <td>
                    {report.createdAt
                      ? new Date(report.createdAt.toDate?.() || report.createdAt).toLocaleDateString()
                      : 'N/A'}
                  </td>
                  <td>
                    {report.status === 'pending' && (
                      <button
                        className="admin-button success"
                        onClick={() => handleResolve(report.id)}
                      >
                        Resolve
                      </button>
                    )}
                    <button
                      className="admin-button danger"
                      onClick={() => handleDeleteReport(report.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

