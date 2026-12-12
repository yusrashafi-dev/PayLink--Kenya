import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { publicApi } from '../api';

export default function Pay() {
  const { slug } = useParams();
  const [link, setLink] = useState(null);
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState('');
  const [receipt, setReceipt] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    publicApi.get(`/payments/public/${slug}/`)
      .then((res) => setLink(res.data))
      .catch(() => setError('This payment link was not found or is inactive.'));
  }, [slug]);

  const pollStatus = (id) => {
    let tries = 0;
    const timer = setInterval(async () => {
      tries += 1;
      try {
        const { data } = await publicApi.get(`/transactions/status/${id}/`);
        if (data.status === 'completed') {
          clearInterval(timer);
          setStatus('completed');
          setReceipt(data.receipt);
          setLoading(false);
        } else if (data.status === 'failed') {
          clearInterval(timer);
          setStatus('failed');
          setError(data.message || 'Payment failed or was cancelled.');
          setLoading(false);
        }
      } catch { /* keep trying */ }
      if (tries >= 20) {
        clearInterval(timer);
        setStatus('timeout');
        setLoading(false);
      }
    }, 3000);
  };

  const pay = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await publicApi.post('/transactions/pay/', { slug, phone });
      setStatus('waiting');
      pollStatus(data.transaction_id);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.');
      setLoading(false);
    }
  };

  if (!link) {
    return (
      <div className="auth-page">
        <div className="card">{error ? <p className="error">{error}</p> : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="card">
        <div className="brand"><span className="logo">P</span> {link.business_name}</div>
        <h2>{link.title}</h2>
        <p className="muted">{link.description}</p>
        <div className="amount">KES {link.amount}</div>

        {status === 'completed' ? (
          <p className="success">Payment received. Receipt: {receipt}. Thank you!</p>
        ) : (
          <form onSubmit={pay}>
            <input placeholder="M-PESA number (0712345678)" value={phone}
              onChange={(e) => setPhone(e.target.value)} required />
            <button type="submit" disabled={loading}>
              {loading ? 'Waiting for payment...' : `Pay KES ${link.amount}`}
            </button>
          </form>
        )}

        {status === 'waiting' && <p className="notice">Check your phone and enter your M-PESA PIN.</p>}
        {status === 'timeout' && <p className="notice">No confirmation yet. Check your M-PESA messages.</p>}
        {error && <p className="error">{error}</p>}
        <p className="muted" style={{ textAlign: 'center', marginTop: 16 }}>Secured by M-PESA</p>
      </div>
    </div>
  );
}