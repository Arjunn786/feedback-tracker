const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// In-memory storage
let feedbacks = [];
let currentId = 1;

// Test route to confirm backend is running
app.get('/', (req, res) => {
  res.send('Backend is working on port 3000!');
});

//  Get all feedback
app.get('/api/feedback', (req, res) => {
  res.json(feedbacks);
});

//  Post new feedback
app.post('/api/feedback', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const newFeedback = {
    id: currentId++,
    name,
    email,
    message,
    upvotes: 0,
    downvotes: 0,
  };

  feedbacks.push(newFeedback);
  console.log(' New feedback added:', newFeedback);
  res.status(201).json(newFeedback);
});

// Vote on feedback
app.patch('/api/feedback/:id/vote', (req, res) => {
  const { id } = req.params;
  const { type } = req.body;

  const feedback = feedbacks.find((f) => f.id === parseInt(id));
  if (!feedback) {
    return res.status(404).json({ error: 'Feedback not found' });
  }

  if (type === 'up') feedback.upvotes++;
  else if (type === 'down') feedback.downvotes++;

  console.log(`⬆⬇ Voted '${type}' on feedback ID ${id}`);
  res.json(feedback);
});

//  Delete feedback
app.delete('/api/feedback/:id', (req, res) => {
  const { id } = req.params;
  feedbacks = feedbacks.filter((f) => f.id !== parseInt(id));
  console.log('🗑️ Deleted feedback ID:', id);
  res.status(204).send();
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});
