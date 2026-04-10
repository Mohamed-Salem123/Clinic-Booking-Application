import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Booking } from '../types';
import { clinicService } from '../services/clinic';

const ClinicBookingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;

    const fetchBookingDetails = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await clinicService.getBooking(id);
        setBooking(data);
      } catch (err) {
        setError('Failed to fetch appointment details');
        console.error('Error fetching booking details:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookingDetails();
  }, [id]);

  const handleCompleteBooking = async () => {
    if (!booking) return;
    
    setIsUpdating(true);
    
    try {
      const updatedBooking = await clinicService.completeBooking(booking.id);
      setBooking(updatedBooking);
    } catch (err) {
      alert('Failed to mark the appointment as completed. Please try again.');
      console.error('Error completing booking:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    // Assuming timeString is in 24-hour format like "14:30"
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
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
            onClick={() => navigate('/clinic/bookings')}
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
      <div className="mb-6">
        <button
          onClick={() => navigate('/clinic/bookings')}
          className="text-blue-600 hover:underline flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Appointments
        </button>
      </div>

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
          
          {/* Patient Info */}
          <div className="mb-8 border-t pt-6">
            <h2 className="text-xl font-semibold mb-4">Patient Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-500 text-sm">Patient Name</p>
                <p className="font-medium">
                  {booking.patient?.user?.name || "Patient"}
                </p>
              </div>
              
              <div>
                <p className="text-gray-500 text-sm">Patient ID</p>
                <p className="font-medium">
                  {booking.patientId}
                </p>
              </div>
              
              <div>
                <p className="text-gray-500 text-sm">Email</p>
                <p className="font-medium">
                  {booking.patient?.user?.email || "N/A"}
                </p>
              </div>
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
                      onClick={() => navigate(`/clinic/financials`)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Go to Financials to Manage Invoice
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Actions */}
          {booking.status === 'SCHEDULED' && (
            <div className="flex justify-end mt-6">
              <button
                onClick={handleCompleteBooking}
                disabled={isUpdating}
                className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {isUpdating ? 'Processing...' : 'Mark as Completed'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClinicBookingDetailsPage;
