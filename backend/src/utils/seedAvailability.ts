import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedAvailability() {
  try {
    console.log('🌱 Seeding availability data...');

    // Find doctors to add availability for
    const doctors = await prisma.doctor.findMany({
      include: { clinic: true }
    });

    if (doctors.length === 0) {
      console.log('❌ No doctors found. Please seed doctors first.');
      return;
    }

    console.log(`📋 Found ${doctors.length} doctors`);

    // Create availability for the next 7 days
    const today = new Date();
    const availabilityData = [];

    for (const doctor of doctors) {
      console.log(`⏰ Creating availability for Dr. ${doctor.name}`);
      
      for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
        const currentDate = new Date(today);
        currentDate.setDate(today.getDate() + dayOffset);
        
        // Skip weekends for some doctors (make it realistic)
        if (dayOffset % 7 === 0 || dayOffset % 7 === 6) {
          continue; // Skip Sunday and Saturday
        }

        // Create morning slots (9 AM - 12 PM)
        const morningSlots = [
          { start: '09:00', end: '09:30' },
          { start: '09:30', end: '10:00' },
          { start: '10:00', end: '10:30' },
          { start: '10:30', end: '11:00' },
          { start: '11:00', end: '11:30' },
          { start: '11:30', end: '12:00' },
        ];

        // Create afternoon slots (2 PM - 5 PM)
        const afternoonSlots = [
          { start: '14:00', end: '14:30' },
          { start: '14:30', end: '15:00' },
          { start: '15:00', end: '15:30' },
          { start: '15:30', end: '16:00' },
          { start: '16:00', end: '16:30' },
          { start: '16:30', end: '17:00' },
        ];

        const allSlots = [...morningSlots, ...afternoonSlots];

        for (const slot of allSlots) {
          const startDateTime = new Date(currentDate);
          const [startHour, startMin] = slot.start.split(':').map(Number);
          startDateTime.setHours(startHour, startMin, 0, 0);

          const endDateTime = new Date(currentDate);
          const [endHour, endMin] = slot.end.split(':').map(Number);
          endDateTime.setHours(endHour, endMin, 0, 0);

          availabilityData.push({
            doctorId: doctor.id,
            date: startDateTime,
            startTime: startDateTime,
            endTime: endDateTime,
            status: 'AVAILABLE' as const,
          });
        }
      }
    }

    console.log(`📅 Creating ${availabilityData.length} availability slots...`);

    // Clear existing availability
    await prisma.availability.deleteMany({});
    console.log('🗑️ Cleared existing availability data');

    // Insert new availability data in chunks
    const chunkSize = 50;
    for (let i = 0; i < availabilityData.length; i += chunkSize) {
      const chunk = availabilityData.slice(i, i + chunkSize);
      await prisma.availability.createMany({
        data: chunk,
      });
      console.log(`✅ Inserted availability chunk ${Math.floor(i / chunkSize) + 1}/${Math.ceil(availabilityData.length / chunkSize)}`);
    }

    console.log('🎉 Availability seeding completed successfully!');

    // Show summary
    const totalAvailability = await prisma.availability.count();
    console.log(`📊 Total availability slots created: ${totalAvailability}`);

    const doctorCounts = await prisma.availability.groupBy({
      by: ['doctorId'],
      _count: { id: true }
    });

    console.log('📋 Availability per doctor:');
    for (const count of doctorCounts) {
      const doctor = doctors.find(d => d.id === count.doctorId);
      console.log(`   - Dr. ${doctor?.name}: ${count._count.id} slots`);
    }

  } catch (error) {
    console.error('❌ Error seeding availability:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
if (require.main === module) {
  seedAvailability();
}

export default seedAvailability;
