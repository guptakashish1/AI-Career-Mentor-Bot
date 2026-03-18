import express from 'express';
const router = express.Router();

// In-memory users store (replace with DB in production)
const users = [];

// POST /api/auth/signup
router.post('/signup', (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (users.find(u => u.email === email)) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const user = { id: Date.now(), name, email, password, role, createdAt: new Date() };
  users.push(user);

  const { password: _, ...safeUser } = user;
  res.status(201).json({ message: 'Account created successfully', user: safeUser });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const { password: _, ...safeUser } = user;
  res.json({ message: 'Login successful', user: safeUser });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', (req, res) => {
  const { email } = req.body;
  const user = users.find(u => u.email === email);

  if (!user) {
    return res.status(404).json({ error: 'Email not found' });
  }

  // In production: send actual reset email
  res.json({ message: `Password reset link sent to ${email}` });
});

export default router;
