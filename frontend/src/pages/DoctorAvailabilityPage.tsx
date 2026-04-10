import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { Availability } from '../types';
import { clinicService } from '../services/clinic';

interface TimeSlot {
  value: string;
  label: string;
}

const timeSlots: TimeSlot[] = [
  { value: '09:00', label: '9:00 AM' },
  { value: '09:30', label: '9:30 AM' },
  { value: '10:00', label: '10:00 AM' },
  { value: '10:30', label: '10:30 AM' },
  { value: '11:00', label: '11:00 AM' },
  { value: '11:30', label: '11:30 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '12:30', label: '12:30 PM' },
  { value: '13:00', label: '1:00 PM' },
  { value: '13:30', label: '1:30 PM' },
  { value: '14:00', label: '2:00 PM' },
  { value: '14:30', label: '2:30 PM' },
  { value: '15:00', label: '3:00 PM' },
  { value: '15:30', label: '3:30 PM' },
  { value: '16:00', label: '4:00 PM' },
  { value: '16:30', label: '4:30 PM' },
  { value: '17:00', label: '5:00 PM' },
  { value: '17:30', label: '5:30 PM' },
  { value: '18:00', label: '6:00 PM' },
];

interface AvailabilitySlot {
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

const DoctorAvailabilityPage: React.FC = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [doctorName, setDoctorName] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [availabilitySlots, setAvailabilitySlots] = useState<Availability[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  
  // Get date 3 months from now
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 3);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      if (!doctorId) return;
      try {
        const doctor = await clinicService.getDoctor(doctorId);
        setDoctorName(doctor.name);
      } catch (error) {
        toast.error('Failed to fetch doctor details');
        console.error(error);
      }
    };
    fetchDoctorDetails();
  }, [doctorId]);

  useEffect(() => {
    if (selectedDate) {
      fetchAvailability();
    }
  }, [selectedDate, doctorId]);

  const fetchAvailability = async () => {
    if (!doctorId || !selectedDate) return;
    setIsLoading(true);
    try {
      const startOfDay = new Date(selectedDate + 'T00:00:00');
      const endOfDay = new Date(selectedDate + 'T23:59:59');
      
      const params = {
        startDate: startOfDay.toISOString(),
        endDate: endOfDay.toISOString()
      };
      
      const slots = await clinicService.getAvailability(doctorId, params);
      setAvailabilitySlots(slots);
      toast.success('Availability loaded successfully');
    } catch (error: any) {
      console.error('Error fetching availability:', error);
      toast.error('Failed to fetch availability');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSlot = async () => {
    if (!doctorId || !selectedDate || !startTime || !endTime) {
      toast.error('Please fill in all fields');
      return;
    }

    if (startTime >= endTime) {
      toast.error('End time must be after start time');
      return;
    }

    setIsSaving(true);
    try {
      const startDateTime = `${selectedDate}T${startTime}:00`;
      const endDateTime = `${selectedDate}T${endTime}:00`;
      
      const availabilityData = [{
        date: startDateTime,
        startTime: startDateTime,
        endTime: endDateTime
      }];
      
      await clinicService.createAvailability(doctorId, availabilityData);
      toast.success('Availability slot added successfully');
      
      // Reset form
      setStartTime('');
      setEndTime('');
      
      // Refresh availability
      fetchAvailability();
    } catch (error: any) {
      console.error('Error adding availability:', error);
      toast.error('Failed to add availability slot');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      await clinicService.deleteAvailability(slotId);
      toast.success('Availability slot removed');
      fetchAvailability();
    } catch (error: any) {
      console.error('Error removing slot:', error);
      toast.error('Failed to remove availability slot');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Availability for Dr. {doctorName}</h1>
        <button
          onClick={() => navigate('/clinic/doctors')}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded transition-colors"
        >
          Back to Doctors
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add New Availability */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Add New Availability</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={today}
                max={maxDateStr}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Time
              </label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select start time</option>
                {timeSlots.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Time
              </label>
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select end time</option>
                {timeSlots.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleAddSlot}
              disabled={isSaving || !selectedDate || !startTime || !endTime}
              className={`w-full py-2 px-4 rounded-md text-white font-medium transition-colors ${
                isSaving || !selectedDate || !startTime || !endTime
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isSaving ? 'Adding...' : 'Add Availability Slot'}
            </button>
          </div>
        </div>

        {/* Current Availability */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Current Availability</h2>
          
          {selectedDate && (
            <p className="text-sm text-gray-600 mb-4">
              Showing availability for {new Date(selectedDate + 'T00:00:00').toLocaleDateString()}
            </p>
          )}

          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : availabilitySlots.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {selectedDate ? 'No availability slots for this date' : 'Select a date to view availability'}
            </div>
          ) : (
            <div className="space-y-2">
              {availabilitySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex justify-between items-center p-3 bg-green-50 border border-green-200 rounded-md"
                >
                  <span className="text-green-800">
                    {new Date(slot.startTime).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })} - {new Date(slot.endTime).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                  <button
                    onClick={() => handleDeleteSlot(slot.id)}
                    className="bg-red-500 hover:bg-red-600 text-white py-1 px-3 rounded-md text-sm transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorAvailabilityPage;
