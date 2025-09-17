import React, { useState, useEffect } from 'react';
import api, { setToken } from './api';
import BallotForm from './components/BallotForm';

export default function App() {
  const [token, setLocalToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(null);
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);

  useEffect(() => {
    setToken(token);
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
    fetchElections();
  }, [token]);

  async function fetchElections() {
    try {
      const { data } = await api.get('/elections');
      setElections(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const student_id = form.student_id.value;
    const name = form.name.value;
    const email = form.email.value;
    const password = form.password.value;
    try {
      await api.post('/auth/register', { student_id, name, email, password });
      alert('Registered. Please login.');
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.email.value;
    const password = form.password.value;
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setLocalToken(data.token);
      setUser(data.user);
      setToken(data.token);
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    }
  }

  if (!token) {
    return (
      <div style={{ padding: 20 }}>
        <h2>EVote — demo</h2>
        <div style={{ display: 'flex', gap: 40 }}>
          <form onSubmit={handleRegister}>
            <h3>Register</h3>
            <input name="student_id" placeholder="Student ID" /><br/>
            <input name="name" placeholder="Full name" /><br/>
            <input name="email" placeholder="Email" /><br/>
            <input name="password" placeholder="Password" type="password" /><br/>
            <button>Register</button>
          </form>

          <form onSubmit={handleLogin}>
            <h3>Login</h3>
            <input name="email" placeholder="Email" /><br/>
            <input name="password" placeholder="Password" type="password" /><br/>
            <button>Login</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Welcome {user?.name}</h2>
      <button onClick={() => { setLocalToken(null); setUser(null); setToken(null); }}>Logout</button>
      <h3>Available Elections</h3>
      <ul>
        {elections.map(e => (
          <li key={e.id}>
            <strong>{e.title}</strong> — {new Date(e.start_time).toLocaleString()} to {new Date(e.end_time).toLocaleString()}
            <button onClick={() => setSelectedElection(e.id)}>Open ballot</button>
          </li>
        ))}
      </ul>

      {selectedElection && <BallotForm electionId={selectedElection} />}
    </div>
  );
}
