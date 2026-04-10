const express = require('express');
const cors = require('cors');

const app = express();
const port = 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.get('/api/doctors', (req, res) => {
  res.json([
    {
      id: '1',
      name: 'Dr. John Smith',
      specialization: 'Cardiology',
      bio: 'Experienced cardiologist with 15 years of practice',
      photo: null
    },
    {
      id: '2', 
      name: 'Dr. Sarah Johnson',
      specialization: 'Dermatology',
      bio: 'Specialist in skin conditions and cosmetic procedures',
      photo: null
    }
  ]);
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Simple test login
  if (email && password) {
    res.json({
      user: {
        id: '1',
        name: 'Test User',
        email: email,
        role: 'PATIENT'
      },
      token: 'test-jwt-token'
    });
  } else {
    res.status(400).json({ message: 'Email and password required' });
  }
});

app.post('/api/auth/register/patient', (req, res) => {
  const { name, email, password } = req.body;
  
  if (name && email && password) {
    res.status(201).json({
      user: {
        id: '2',
        name: name,
        email: email,
        role: 'PATIENT'
      },
      token: 'test-jwt-token'
    });
  } else {
    res.status(400).json({ message: 'Name, email and password required' });
  }
});

app.listen(port, () => {
  console.log(`Test server running on port ${port}`);
});
