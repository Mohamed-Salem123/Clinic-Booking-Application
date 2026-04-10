import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedDoctors() {
  console.log('🌱 Seeding doctors...');

  try {
    // First, let's check if we have any clinics
    const clinics = await prisma.clinic.findMany();
    console.log(`Found ${clinics.length} clinics in database`);

    if (clinics.length === 0) {
      console.log('No clinics found. Creating sample clinics first...');
      
      // Create sample clinic users first
      const user1 = await prisma.user.create({
        data: {
          email: 'cityhospital@test.com',
          passwordHash: '$2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', // hashed 'password123'
          name: 'City General Hospital',
          role: 'CLINIC'
        }
      });

      const user2 = await prisma.user.create({
        data: {
          email: 'healthcenter@test.com', 
          passwordHash: '$2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', // hashed 'password123'
          name: 'HealthCare Center',
          role: 'CLINIC'
        }
      });

      // Create sample clinics
      await prisma.clinic.createMany({
        data: [
          {
            id: '1',
            userId: user1.id,
            name: 'City General Hospital',
            address: '123 Main Street',
            city: 'Budapest',
            phone: '+36-1-234-5678'
          },
          {
            id: '2', 
            userId: user2.id,
            name: 'HealthCare Center',
            address: '456 Oak Avenue', 
            city: 'Debrecen',
            phone: '+36-52-123-4567'
          }
        ]
      });

      console.log('✅ Sample clinics created');
    }

    // Get clinics again
    const updatedClinics = await prisma.clinic.findMany();

    // Create sample doctors
    const doctorsData = [
      {
        name: 'Dr. Sarah Johnson',
        specialization: 'Cardiology',
        bio: 'Experienced cardiologist with 15+ years in cardiac care. Specializes in preventive cardiology and heart disease management.',
        photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300',
        clinicId: updatedClinics[0].id
      },
      {
        name: 'Dr. Michael Chen',
        specialization: 'Dermatology', 
        bio: 'Board-certified dermatologist focusing on skin cancer prevention, cosmetic dermatology, and complex skin conditions.',
        photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300',
        clinicId: updatedClinics[0].id
      },
      {
        name: 'Dr. Emily Rodriguez',
        specialization: 'Pediatrics',
        bio: 'Dedicated pediatrician providing comprehensive care for children from infancy through adolescence.',
        photo: 'https://images.unsplash.com/photo-1594824947933-d0501ba2fe65?w=300',
        clinicId: updatedClinics[0].id  
      },
      {
        name: 'Dr. James Wilson',
        specialization: 'Orthopedics',
        bio: 'Orthopedic surgeon specializing in sports medicine, joint replacement, and minimally invasive procedures.',
        photo: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=300',
        clinicId: updatedClinics.length > 1 ? updatedClinics[1].id : updatedClinics[0].id
      },
      {
        name: 'Dr. Lisa Park',
        specialization: 'Neurology',
        bio: 'Neurologist with expertise in stroke care, epilepsy management, and neurodegenerative diseases.',
        photo: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=300',
        clinicId: updatedClinics.length > 1 ? updatedClinics[1].id : updatedClinics[0].id
      },
      {
        name: 'Dr. Robert Davis',
        specialization: 'Internal Medicine',
        bio: 'Internal medicine physician providing comprehensive adult care, chronic disease management, and preventive medicine.',
        photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300',
        clinicId: updatedClinics[0].id
      }
    ];

    // Check if doctors already exist
    const existingDoctors = await prisma.doctor.findMany();
    
    if (existingDoctors.length === 0) {
      await prisma.doctor.createMany({
        data: doctorsData
      });
      console.log(`✅ Created ${doctorsData.length} sample doctors`);
    } else {
      console.log(`ℹ️  ${existingDoctors.length} doctors already exist in database`);
    }

    // Create some sample reviews for the doctors
    const doctors = await prisma.doctor.findMany();
    
    if (doctors.length > 0) {
      // Create a sample patient user for reviews
      const patientUser = await prisma.user.upsert({
        where: { email: 'patient@test.com' },
        update: {},
        create: {
          email: 'patient@test.com',
          passwordHash: '$2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', // hashed 'password123'
          name: 'Test Patient',
          role: 'PATIENT'
        }
      });

      const patient = await prisma.patient.upsert({
        where: { userId: patientUser.id },
        update: {},
        create: {
          userId: patientUser.id,
          phone: '+36-1-987-6543',
          address: '789 Test Street'
        }
      });

      // Create sample reviews
      const reviewsData = [
        { doctorId: doctors[0].id, patientId: patient.id, rating: 5, comment: 'Excellent doctor, very thorough and caring.' },
        { doctorId: doctors[0].id, patientId: patient.id, rating: 4, comment: 'Great experience, would recommend.' },
        { doctorId: doctors[1].id, patientId: patient.id, rating: 5, comment: 'Outstanding dermatologist, very professional.' },
        { doctorId: doctors[2].id, patientId: patient.id, rating: 4, comment: 'Good with children, very patient.' },
        { doctorId: doctors[3].id, patientId: patient.id, rating: 5, comment: 'Helped me recover from my sports injury quickly.' }
      ];

      const existingReviews = await prisma.review.findMany();
      if (existingReviews.length === 0) {
        await prisma.review.createMany({
          data: reviewsData
        });
        console.log(`✅ Created ${reviewsData.length} sample reviews`);
      }
    }

    console.log('✅ Doctor seeding completed successfully!');
    
    // Display summary
    const totalDoctors = await prisma.doctor.count();
    const totalClinics = await prisma.clinic.count(); 
    const totalReviews = await prisma.review.count();
    
    console.log(`📊 Database summary:`);
    console.log(`   • Clinics: ${totalClinics}`);
    console.log(`   • Doctors: ${totalDoctors}`);
    console.log(`   • Reviews: ${totalReviews}`);

  } catch (error) {
    console.error('❌ Error seeding doctors:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding if this file is executed directly
if (require.main === module) {
  seedDoctors()
    .then(() => {
      console.log('🎉 Seeding completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding failed:', error);
      process.exit(1);
    });
}

export default seedDoctors;
