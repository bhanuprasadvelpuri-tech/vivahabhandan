import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

interface Payment {
  id: string;
  userId: string;
  orderId: string;
  amount: number;
  plan?: string;
  status: string;
  createdAt: any;
}

export default function PaymentsHistory() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      // Note: You'll need to create a 'payments' collection in Firestore
      // This should be created when payments are processed
      const paymentsRef = collection(db, 'payments');
      const q = query(paymentsRef, orderBy('createdAt', 'desc'), limit(100));

      const snapshot = await getDocs(q);
      const paymentsData: Payment[] = [];
      let revenue = 0;

      snapshot.forEach((doc) => {
        const data = { id: doc.id, ...doc.data() } as Payment;
        paymentsData.push(data);
        if (data.status === 'SUCCESS' || data.status === 'success') {
          revenue += data.amount || 0;
        }
      });

      setPayments(paymentsData);
      setTotalRevenue(revenue);
    } catch (error) {
      console.error('Error fetching payments:', error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading payments...</div>;
  }

  return (
    <div>
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Payments History</h2>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#28a745' }}>
            Total Revenue: ₹{totalRevenue.toFixed(2)}
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="admin-empty">
            <p>No payments found. Payments collection needs to be created in Firestore.</p>
            <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
              Collection: 'payments' with fields: userId, orderId, amount, plan, status, createdAt
            </p>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>User ID</th>
                  <th>Amount</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{payment.orderId}</td>
                    <td>{payment.userId.substring(0, 8)}...</td>
                    <td>₹{payment.amount?.toFixed(2) || '0.00'}</td>
                    <td>
                      <span className={`admin-badge ${payment.plan === 'free' ? 'secondary' : 'success'}`}>
                        {payment.plan || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-badge ${payment.status === 'SUCCESS' || payment.status === 'success' ? 'approved' : 'pending'}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      {payment.createdAt
                        ? new Date(payment.createdAt.toDate?.() || payment.createdAt).toLocaleString()
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

