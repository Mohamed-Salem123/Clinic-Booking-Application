import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { clinicService } from '../services/clinic';

interface WorkingHours {
  startTime: string;
  endTime: string;
  slotDuration: number; // in minutes
}

interface AvailabilityData {
  date: string;
  workingHours: WorkingHours;
}

const SimpleAvailabilityPage: React.FC = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [doctorName, setDoctorName] = useState<string>('');
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [workingHours, setWorkingHours] = useState<WorkingHours>({
    startTime: '09:00',
    endTime: '17:00',
    slotDuration: 30
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [existingAvailability, setExistingAvailability] = useState<any[]>([]);

  // Generate next 30 days for date selection
  const generateAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      // Skip Sundays (day 0)
      if (date.getDay() !== 0) {
        dates.push(date.toISOString().split('T')[0]);
      }
    }
    return dates;
  };

  const availableDates = generateAvailableDates();

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      if (!doctorId) return;
      try {
        const doctor = await clinicService.getDoctor(doctorId);
        setDoctorName(doctor.name);
        
        // Fetch existing availability
        const availability = await clinicService.getAvailability(doctorId);
        setExistingAvailability(availability);
        
        // Extract dates that already have availability
        const bookedDates = availability.map((slot: any) => 
          slot.date.split('T')[0]
        );
        setSelectedDates([...new Set(bookedDates)]);
        
      } catch (error) {
        toast.error('Failed to fetch doctor details');
        console.error(error);
      }
    };
    fetchDoctorDetails();
  }, [doctorId]);

  const handleDateToggle = (date: string) => {
    setSelectedDates(prev => 
      prev.includes(date) 
        ? prev.filter(d => d !== date)
        : [...prev, date]
    );
  };

  const generateTimeSlots = (date: string, hours: WorkingHours) => {
    const slots = [];
    const startDateTime = new Date(`${date}T${hours.startTime}:00`);
    const endDateTime = new Date(`${date}T${hours.endTime}:00`);
    
    let currentTime = new Date(startDateTime);
    
    while (currentTime < endDateTime) {
      const slotEnd = new Date(currentTime.getTime() + hours.slotDuration * 60000);
      
      if (slotEnd <= endDateTime) {
        slots.push({
          date: date,
          startTime: currentTime.toISOString(),
          endTime: slotEnd.toISOString(),
          status: 'AVAILABLE'
        });
      }
      
      currentTime = slotEnd;
    }
    
    return slots;
  };

  const handleSaveAvailability = async () => {
    if (!doctorId || selectedDates.length === 0) {
      toast.error('Please select at least one date');
      return;
    }

    setIsLoading(true);
    
    try {
      // Generate all time slots for selected dates
      const allSlots = [];
      
      for (const date of selectedDates) {
        const slots = generateTimeSlots(date, workingHours);
        allSlots.push(...slots);
      }

      console.log('Creating availability slots:', allSlots);
      
      // Save to backend
      await clinicService.createAvailability(doctorId, allSlots);
      
      toast.success(`Successfully created ${allSlots.length} time slots for ${selectedDates.length} days!`);
      navigate('/clinic/doctors');
      
    } catch (error: any) {
      console.error('Error saving availability:', error);
      toast.error(error?.response?.data?.message || 'Failed to save availability');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const previewSlots = () => {
    if (selectedDates.length === 0) return 0;
    const sampleSlots = generateTimeSlots(selectedDates[0], workingHours);
    return selectedDates.length * sampleSlots.length;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Manage Availability
              </h1>
              <p className="text-gray-600 mt-1">
                Set available hours for Dr. {doctorName}
              </p>
            </div>
            <button
              onClick={() => navigate('/clinic/doctors')}
              className="text-blue-600 hover:text-blue-700"
            >
              ← Back to Doctors
            </button>
          </div>

          {/* Working Hours Configuration */}
          <div className="mb-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-4 text-blue-900">
              Working Hours Configuration
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Time
                </label>
                <input
                  type="time"
                  value={workingHours.startTime}
                  onChange={(e) => setWorkingHours(prev => ({
                    ...prev,
                    startTime: e.target.value
                  }))}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Time
                </label>
                <input
                  type="time"
                  value={workingHours.endTime}
                  onChange={(e) => setWorkingHours(prev => ({
                    ...prev,
                    endTime: e.target.value
                  }))}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Appointment Duration (minutes)
                </label>
                <select
                  value={workingHours.slotDuration}
                  onChange={(e) => setWorkingHours(prev => ({
                    ...prev,
                    slotDuration: parseInt(e.target.value)
                  }))}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
            </div>
            
            <div className="mt-4 text-sm text-blue-800">
              Preview: {previewSlots()} appointment slots will be created
            </div>
          </div>

          {/* Date Selection */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 text-gray-900">
              Select Available Dates (Next 30 Days, excluding Sundays)
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {availableDates.map((date) => {
                const isSelected = selectedDates.includes(date);
                const hasExisting = existingAvailability.some(slot => 
                  slot.date.split('T')[0] === date
                );
                
                return (
                  <button
                    key={date}
                    onClick={() => handleDateToggle(date)}
                    className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-blue-500 bg-blue-100 text-blue-800'
                        : hasExisting
                        ? 'border-green-500 bg-green-100 text-green-800'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div>{formatDate(date)}</div>
                    {hasExisting && (
                      <div className="text-xs text-green-600 mt-1">
                        Has slots
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            
            <div className="mt-4 text-sm text-gray-600">
              <div className="flex flex-wrap gap-4">
                <span>• Blue: Selected for creation</span>
                <span>• Green: Already has availability</span>
                <span>• Gray: Available to select</span>
              </div>
            </div>
          </div>

          {/* Selected Dates Summary */}
          {selectedDates.length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">
                Selected Dates ({selectedDates.length}):
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedDates.map((date) => (
                  <span
                    key={date}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {formatDate(date)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-end space-x-4">
            <button
              onClick={() => navigate('/clinic/doctors')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAvailability}
              disabled={isLoading || selectedDates.length === 0}
              className={`px-6 py-2 rounded-md font-medium ${
                isLoading || selectedDates.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isLoading ? 'Saving...' : `Create ${previewSlots()} Time Slots`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleAvailabilityPage;
