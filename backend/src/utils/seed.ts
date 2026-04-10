import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create a test clinic user
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const clinicUser = await prisma.user.upsert({
    where: { email: 'clinic@test.com' },
    update: {},
    create: {
      email: 'clinic@test.com',
      passwordHash: hashedPassword,
      name: 'Test Clinic',
      role: 'CLINIC',
    },
  });

  console.log('Created clinic user:', clinicUser);

  // Create clinic profile
  const clinic = await prisma.clinic.upsert({
    where: { userId: clinicUser.id },
    update: {},
    create: {
      userId: clinicUser.id,
      name: 'Test Medical Clinic',
      city: 'New York',
      address: '123 Main Street, New York, NY 10001',
      phone: '+1-555-0123',
    },
  });

  console.log('Created clinic profile:', clinic);

  // Create a test patient user
  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@test.com' },
    update: {},
    create: {
      email: 'patient@test.com',
      passwordHash: hashedPassword,
      name: 'Test Patient',
      role: 'PATIENT',
    },
  });

  console.log('Created patient user:', patientUser);

  // Create patient profile
  const patient = await prisma.patient.upsert({
    where: { userId: patientUser.id },
    update: {},
    create: {
      userId: patientUser.id,
      phone: '+1-555-0456',
      address: '456 Oak Avenue, New York, NY 10002',
    },
  });

  console.log('Created patient profile:', patient);

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
