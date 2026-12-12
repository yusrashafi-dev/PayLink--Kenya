import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [links, setLinks] = useState([]);
  const [message, setMessage] = useState('');
  const [bizForm, setBizForm] = useState({
    name: '', description: '', shortcode: '174379', shortcode_type: 'paybill',
  });
  const [linkForm, setLinkForm] = useState({
    business: '', title: '', description: '', amount: '',
  });

  // If the login has expired, send the user back to the login page
  const handleError = (err, fallback) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      navigate('/login');
      return;
    }
    setMessage(fallback);
  };

  const load = async () => {
    try {
      const [d, b, l] = await Promise.all([
        api.get('/transactions/dashboard/'),
        api.get('/businesses/'),
        api.get('/payments/'),
      ]);
      setStats(d.data);
      setBusinesses(b.data);
      setLinks(l.data);
    } catch (err) {
      handleError(err, 'Could not load your data. Is the server running?');
    }
  };

  useEffect(() => { load(); }, []);

  const addBusiness = async (e) => {
    e.preventDefault();
    try {
      await api.post('/businesses/', bizForm);
      setBizForm({ ...bizForm, name: '', description: '' });
      setMessage('Business added.');
      load();
    } catch (err) {
      handleError(err, 'Could not add the business. Check the details and try again.');
    }
  };

  const addLink = async (e) => {
    e.preventDefault();
    try {
      await api.post('/payments/', linkForm);
      setLinkForm({ ...linkForm, title: '', description: '', amount: '' });
      setMessage('Payment link created.');
      load();
    } catch (err) {
      handleError(err, 'Could not create the link. Check the details and try again.');
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const linkUrl = (slug) => `${window.location.origin}/pay/${slug}`;

  return (
    <>
      <div className="topbar">
        <div className="brand"><span className="logo">P</span> PayLink Kenya</div>
        <button className="small ghost" onClick={logout}>Logout</button>
      </div>

      <div className="container">
        {message && <p className="notice">{message}</p>}

        {stats && (
          <div className="stats">
            <div className="stat total"><b>KES {stats.total_collected}</b><span>Total collected</span></div>
            <div className="stat"><b>{stats.completed}</b><span>Completed</span></div>
            <div className="stat pending"><b>{stats.pending}</b><span>Pending</span></div>
            <div className="stat failed"><b>{stats.failed}</b><span>Failed</span></div>
          </div>
        )}

        <div className="grid-2">
          <div className="panel">
            <h3>Add a business</h3>
            <p className="muted">Where your money is received.</p>
            <form onSubmit={addBusiness}>
              <input placeholder="Business name" value={bizForm.name}
                onChange={(e) => setBizForm({ ...bizForm, name: e.target.value })} required />
              <input placeholder="Description" value={bizForm.description}
                onChange={(e) => setBizForm({ ...bizForm, description: e.target.value })} />
              <input placeholder="Paybill / Till number" value={bizForm.shortcode}
                onChange={(e) => setBizForm({ ...bizForm, shortcode: e.target.value })} required />
              <select value={bizForm.shortcode_type}
                onChange={(e) => setBizForm({ ...bizForm, shortcode_type: e.target.value })}>
                <option value="paybill">Paybill</option>
                <option value="till">Till Number</option>
              </select>
              <button type="submit">Add business</button>
            </form>
          </div>

          <div className="panel">
            <h3>Create a payment link</h3>
            <p className="muted">Share it with customers to get paid.</p>
            <form onSubmit={addLink}>
              <select value={linkForm.business} required
                onChange={(e) => setLinkForm({ ...linkForm, business: e.target.value })}>
                <option value="">Select business</option>
                {businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <input placeholder="Product or service name" value={linkForm.title}
                onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })} required />
              <input placeholder="Description" value={linkForm.description}
                onChange={(e) => setLinkForm({ ...linkForm, description: e.target.value })} />
              <input type="number" min="1" placeholder="Amount (KES)" value={linkForm.amount}
                onChange={(e) => setLinkForm({ ...linkForm, amount: e.target.value })} required />
              <button type="submit">Create link</button>
            </form>
          </div>
        </div>

        <div className="panel">
          <h3>Your payment links</h3>
          {links.length === 0 && <p className="empty">No links yet. Create your first one above.</p>}
          <table>
            <tbody>
              {links.map((l) => (
                <tr key={l.id}>
                  <td><b>{l.title}</b><br /><small>{linkUrl(l.slug)}</small></td>
                  <td>KES {l.amount}</td>
                  <td>
                    <button className="small"
                      onClick={() => { navigator.clipboard.writeText(linkUrl(l.slug)); setMessage('Link copied.'); }}>
                      Copy
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <h3>Recent transactions</h3>
          {(!stats || stats.recent_transactions.length === 0) && <p className="empty">No transactions yet.</p>}
          <table>
            <tbody>
              {stats && stats.recent_transactions.map((t) => (
                <tr key={t.id}>
                  <td><b>{t.link_title}</b><br /><small>{t.phone_number}</small></td>
                  <td>KES {t.amount}</td>
                  <td><span className={`badge ${t.status}`}>{t.status}</span></td>
                  <td><small>{t.mpesa_receipt_number}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}