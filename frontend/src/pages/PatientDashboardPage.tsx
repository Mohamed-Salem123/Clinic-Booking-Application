import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Booking } from '../types';
import { bookingService } from '../services/booking';
import { useAuthStore } from '../store/authStore';

const PatientDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await bookingService.getMyBookings();
        setBookings(data);
      } catch (err) {
        setError('Failed to fetch your appointments');
        console.error('Error fetching bookings:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await bookingService.cancelBooking(bookingId);
        setBookings(bookings.map(booking => 
          booking.id === bookingId 
            ? { ...booking, status: 'CANCELLED' } 
            : booking
        ));
      } catch (err) {
        alert('Failed to cancel the appointment. Please try again.');
        console.error('Error cancelling booking:', err);
      }
    }
  };

  const currentDate = new Date();
  
  const upcomingBookings = bookings.filter(booking => 
    new Date(booking.availability.date) >= currentDate && 
    booking.status !== 'CANCELLED'
  );
  
  const pastBookings = bookings.filter(booking => 
    new Date(booking.availability.date) < currentDate || 
    booking.status === 'CANCELLED'
  );

  const displayBookings = activeTab === 'upcoming' ? upcomingBookings : pastBookings;

  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(date);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    
    return `${formattedDate} at ${time}`;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <h1 className="text-3xl font-bold mb-4 md:mb-0">My Appointments</h1>
        <button
          onClick={() => navigate('/doctors')}
          className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
        >
          Book New Appointment
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b mb-6">
        <button
          className={`py-2 px-4 font-medium ${
            activeTab === 'upcoming'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming
        </button>
        <button
          className={`py-2 px-4 font-medium ${
            activeTab === 'past'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('past')}
        >
          Past
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center my-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      ) : displayBookings.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg mb-4">
            {activeTab === 'upcoming'
              ? 'You have no upcoming appointments.'
              : 'You have no past appointments.'}
          </p>
          {activeTab === 'upcoming' && (
            <button
              onClick={() => navigate('/doctors')}
              className="text-blue-500 hover:underline"
            >
              Find a doctor to schedule an appointment
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6">
          {displayBookings.map(booking => (
            <div
              key={booking.id}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">{booking.doctor.name}</h3>
                    <p className="text-blue-600">{booking.doctor.specialization}</p>
                    <p className="text-gray-500">
                      {booking.doctor.clinic.name} • {booking.doctor.clinic.address}, {booking.doctor.clinic.city}
                    </p>
                    <p className="mt-2 font-medium">
                      {formatDateTime(booking.availability.date, booking.availability.startTime)}
                    </p>
                  </div>

                  <div className="mt-4 md:mt-0 flex flex-col items-start md:items-end">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'SCHEDULED'
                          ? 'bg-green-100 text-green-800'
                          : booking.status === 'COMPLETED'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {booking.status}
                    </span>

                    {activeTab === 'upcoming' && booking.status === 'SCHEDULED' && (
                      <div className="mt-2 flex space-x-2">
                        <button
                          onClick={() => navigate(`/bookings/${booking.id}`)}
                          className="text-blue-500 hover:underline text-sm"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          className="text-red-500 hover:underline text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {activeTab === 'past' && booking.status === 'COMPLETED' && (
                      <div className="mt-2">
                        <button
                          onClick={() => navigate(`/doctors/${booking.doctorId}/review`)}
                          className="text-blue-500 hover:underline text-sm"
                        >
                          Write a Review
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {booking.notes && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-gray-600">
                      <span className="font-medium">Notes:</span> {booking.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientDashboardPage;
