import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Booking } from '../types';
import { bookingService } from '../services/booking';

const PatientBookingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    
    const fetchBooking = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await bookingService.getBookingById(id);
        setBooking(data);
      } catch (err) {
        setError('Failed to fetch appointment details');
        console.error('Error fetching booking details:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  const handleCancelBooking = async () => {
    if (!booking || !id) return;
    
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await bookingService.cancelBooking(id);
        setBooking({ ...booking, status: 'CANCELLED' });
      } catch (err) {
        alert('Failed to cancel the appointment. Please try again.');
        console.error('Error cancelling booking:', err);
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    return new Date(0, 0, 0, parseInt(hours), parseInt(minutes))
      .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center my-8">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
        {error || 'Appointment not found'}
        <div className="mt-4">
          <button
            onClick={() => navigate('/patient/bookings')}
            className="text-blue-500 hover:underline"
          >
            Back to Appointments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-blue-50 px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Appointment Details</h1>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                booking.status === 'SCHEDULED'
                  ? 'bg-green-100 text-green-800'
                  : booking.status === 'COMPLETED'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {booking.status}
            </span>
          </div>
        </div>
        
        <div className="p-6">
          {/* Appointment Info */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Appointment Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-500 text-sm">Date</p>
                <p className="font-medium">
                  {booking.availability ? formatDate(booking.availability.date) : 'N/A'}
                </p>
              </div>
              
              <div>
                <p className="text-gray-500 text-sm">Time</p>
                <p className="font-medium">
                  {booking.availability ? 
                    `${formatTime(booking.availability.startTime)} - ${formatTime(booking.availability.endTime)}` : 
                    'N/A'}
                </p>
              </div>
              
              {booking.notes && (
                <div className="col-span-2">
                  <p className="text-gray-500 text-sm">Notes</p>
                  <p>{booking.notes}</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Doctor Info */}
          <div className="mb-8 border-t pt-6">
            <h2 className="text-xl font-semibold mb-4">Doctor Information</h2>
            
            <div className="flex items-start">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mr-4">
                <span className="text-2xl text-blue-500">
                  {booking.doctor.name.charAt(0)}
                </span>
              </div>
              
              <div>
                <h3 className="text-lg font-medium">{booking.doctor.name}</h3>
                <p className="text-blue-600">{booking.doctor.specialization}</p>
                {booking.doctor.clinic && (
                  <p className="text-gray-600 mt-1">
                    {booking.doctor.clinic.name}<br />
                    {booking.doctor.clinic.address}, {booking.doctor.clinic.city}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {/* Payment Info */}
          {booking.invoice && (
            <div className="mb-8 border-t pt-6">
              <h2 className="text-xl font-semibold mb-4">Payment Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Invoice Status</p>
                  <p className={`font-medium ${
                    booking.invoice.status === 'PAID' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {booking.invoice.status}
                  </p>
                </div>
                
                <div>
                  <p className="text-gray-500 text-sm">Amount</p>
                  <p className="font-medium">
                    ${booking.invoice.amount.toFixed(2)}
                  </p>
                </div>
                
                <div>
                  <p className="text-gray-500 text-sm">Issue Date</p>
                  <p className="font-medium">
                    {formatDate(booking.invoice.issueDate)}
                  </p>
                </div>
                
                <div>
                  <p className="text-gray-500 text-sm">Due Date</p>
                  <p className="font-medium">
                    {formatDate(booking.invoice.dueDate)}
                  </p>
                </div>
                
                {booking.invoice.status === 'UNPAID' && (
                  <div className="col-span-2 mt-2">
                    <button
                      className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
                      onClick={() => alert('Payment feature would be implemented here')}
                    >
                      Pay Now
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Actions */}
          <div className="border-t pt-6 flex justify-between">
            <button
              onClick={() => navigate('/patient/bookings')}
              className="text-gray-600 hover:text-gray-800"
            >
              Back to Appointments
            </button>
            
            {booking.status === 'SCHEDULED' && (
              <button
                onClick={handleCancelBooking}
                className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded transition-colors"
              >
                Cancel Appointment
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientBookingDetailsPage;
