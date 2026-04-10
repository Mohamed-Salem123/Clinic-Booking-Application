import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

// Initialize Express app
const app = express();
const port = parseInt(process.env.PORT || '4000', 10);
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json());

// Root path handler
app.get('/', (_req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Clinic API Server</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
          h1 { color: #333; }
          .endpoint { background: #f4f4f4; padding: 10px; margin: 10px 0; border-radius: 4px; }
          pre { background: #eee; padding: 10px; border-radius: 4px; overflow: auto; }
        </style>
      </head>
      <body>
        <h1>Clinic API Server</h1>
        <p>The server is running successfully. You can use the following endpoints:</p>
        
        <div class="endpoint">
          <h3>Health Check</h3>
          <p>GET /api/health</p>
          <a href="/api/health" target="_blank">Test this endpoint</a>
        </div>
        
        <div class="endpoint">
          <h3>Get All Doctors</h3>
          <p>GET /api/doctors</p>
          <a href="/api/doctors" target="_blank">Test this endpoint</a>
        </div>
        
        <div class="endpoint">
          <h3>Get Doctor by ID</h3>
          <p>GET /api/doctors/:id</p>
          <p>Example: <code>/api/doctors/1</code></p>
        </div>
      </body>
    </html>
  `);
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  console.log(`Health check request received from: ${req.ip} at ${new Date().toISOString()}`);
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Super simple debug route that doesn't use any database
app.get('/debug', (_req, res) => {
  console.log('Debug route accessed');
  res.send('Debug route is working! Server is running.');
});

// API routes
app.get('/api/doctors', async (_req, res) => {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        clinic: true,
      },
    });
    res.json({
      data: doctors,
      total: doctors.length,
      page: 1,
      limit: 20,
      totalPages: 1,
    });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.get('/api/doctors/:id', async (req, res) => {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: req.params.id },
      include: {
        clinic: true,
        availability: true,
      },
    });
    
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    return res.json(doctor);
  } catch (error) {
    console.error('Error fetching doctor:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Add logging middleware before starting the server
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url} from ${req.ip}`);
  next();
});

// Start server - bind to all interfaces for testing
app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`);
  console.log(`Health endpoint: http://localhost:${port}/api/health`);
  console.log(`Doctors endpoint: http://localhost:${port}/api/doctors`);
  
  // Log out all network interfaces for debugging
  const os = require('os');
  const networkInterfaces = os.networkInterfaces();
  console.log('\nServer should be accessible at:');
  Object.keys(networkInterfaces).forEach(interfaceName => {
    const interfaces = networkInterfaces[interfaceName];
    interfaces?.forEach((iface: any) => {
      if (iface.family === 'IPv4' || iface.family === 4) {
        console.log(`http://${iface.address}:${port}/api/health`);
      }
    });
  });
});

// Seed the database with some initial data
const seedDatabase = async () => {
  try {
    // Check if database is empty
    const userCount = await prisma.user.count();
    if (userCount > 0) {
      console.log('Database already has data, skipping seed');
      return;
    }

    console.log('Seeding database...');

    // Create a clinic user
    const clinicUser = await prisma.user.create({
      data: {
        name: 'Central Medical Clinic',
        email: 'clinic@example.com',
        passwordHash: '$2a$10$xPPrX6p6Pl6xLpFONZGR8O9UKNPfUw5yGGYg2rS5CnxBJPKMQMQCy', // password: password123
        role: 'CLINIC',
      },
    });

    // Create clinic
    const clinic = await prisma.clinic.create({
      data: {
        userId: clinicUser.id,
        name: 'Central Medical Clinic',
        city: 'New York',
        address: '123 Medical Ave',
        phone: '555-123-4567',
      },
    });

    // Create doctors
    const doctor1 = await prisma.doctor.create({
      data: {
        clinicId: clinic.id,
        name: 'Dr. Jane Smith',
        specialization: 'Cardiologist',
        bio: 'Dr. Smith is a renowned cardiologist with over 10 years of experience.',
      },
    });

    const doctor2 = await prisma.doctor.create({
      data: {
        clinicId: clinic.id,
        name: 'Dr. John Johnson',
        specialization: 'Neurologist',
        bio: 'Dr. Johnson specializes in neurological disorders and has treated thousands of patients.',
      },
    });

    // Create availability slots
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2);

    await prisma.availability.create({
      data: {
        doctorId: doctor1.id,
        date: tomorrow,
        startTime: new Date(tomorrow.setHours(9, 0, 0, 0)),
        endTime: new Date(tomorrow.setHours(9, 30, 0, 0)),
        status: 'AVAILABLE',
      },
    });

    await prisma.availability.create({
      data: {
        doctorId: doctor1.id,
        date: tomorrow,
        startTime: new Date(tomorrow.setHours(10, 0, 0, 0)),
        endTime: new Date(tomorrow.setHours(10, 30, 0, 0)),
        status: 'AVAILABLE',
      },
    });

    await prisma.availability.create({
      data: {
        doctorId: doctor2.id,
        date: dayAfter,
        startTime: new Date(dayAfter.setHours(14, 0, 0, 0)),
        endTime: new Date(dayAfter.setHours(14, 30, 0, 0)),
        status: 'AVAILABLE',
      },
    });

    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

seedDatabase();
