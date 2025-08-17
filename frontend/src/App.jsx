import React, { useEffect, useState } from 'react';
import './App.css';
import hdfcLogo from './assets/hdfc.png';

const API_URL = '/api/feedback'; // Using Vite proxy for local backend

function App() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const fetchFeedback = async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`Status: ${res.status}`);
      const data = await res.json();
      setFeedbacks(data);
    } catch (err) {
      console.error('Error fetching feedback:', err.message);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      alert('All fields are required!');
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      if (res.ok) {
        setName('');
        setEmail('');
        setMessage('');
        fetchFeedback();
      } else {
        console.error('Failed to submit feedback');
      }
    } catch (err) {
      console.error('Error submitting feedback:', err.message);
    }
  };

  const vote = async (id, type) => {
    try {
      const res = await fetch(`${API_URL}/${id}/vote`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });

      if (!res.ok) throw new Error('Server error');
      fetchFeedback();
    } catch (err) {
      console.warn('Vote failed, updating locally:', err.message);
      setFeedbacks((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                upvotes: type === 'up' ? f.upvotes + 1 : f.upvotes,
                downvotes: type === 'down' ? f.downvotes + 1 : f.downvotes,
              }
            : f
        )
      );
    }
  };

  const deleteFeedback = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Delete failed');
      fetchFeedback();
    } catch (err) {
      console.warn('Delete failed, removing locally:', err.message);
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    }
  };

  return (
    <div className="App">
      <header className="header">
        <img src={hdfcLogo} alt="HDFC Life Logo" className="logo-top" />
        <h1>HDFC LIFE FEEDBACK TRACKER</h1>
      </header>

      <form className="feedback-form" onSubmit={submitFeedback}>
        <input
          type="text"
          placeholder="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Your Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <textarea
          placeholder="Enter feedback..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
        <button type="submit">Submit</button>
      </form>

      <div className="feedback-list">
        {feedbacks?.length === 0 ? (
          <p>No feedback yet. Be the first!</p>
        ) : (
          feedbacks.map((f) => (
            <div className="feedback-item" key={f.id}>
              <p>
                <strong>{f.name}</strong>: {f.message}
              </p>
              <div className="actions">
                <button onClick={() => vote(f.id, 'up')}>👍 {f.upvotes}</button>
                <button onClick={() => vote(f.id, 'down')}>👎 {f.downvotes}</button>
                <button onClick={() => deleteFeedback(f.id)}>🗑️</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
