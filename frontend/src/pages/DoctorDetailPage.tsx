import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DoctorDetails, Availability, UserRole, Review } from '../types';
import { doctorService } from '../services/doctor';
import { bookingService } from '../services/booking';
import { useAuthStore } from '../store/authStore';
import ReviewForm from '../components/ReviewForm';

const DoctorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  
  const [doctor, setDoctor] = useState<DoctorDetails | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<Availability | null>(null);
  const [bookingNote, setBookingNote] = useState<string>('');
  const [isBooking, setIsBooking] = useState<boolean>(false);
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  
  useEffect(() => {
    if (!id) return;
    
    const fetchDoctorDetails = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const data = await doctorService.getDoctorById(id);
        setDoctor(data);
        
        // Set initial selected date if doctor has availability
        if (data.availability && data.availability.length > 0) {
          const dates = [...new Set(data.availability.map(slot => slot.date))];
          setSelectedDate(dates[0]);
        }
      } catch (err) {
        setError('Failed to fetch doctor details. Please try again.');
        console.error('Error fetching doctor details:', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDoctorDetails();
  }, [id]);
  
  const availableDates = React.useMemo(() => {
    if (!doctor?.availability) return [];
    const dates = [...new Set(doctor.availability.map(slot => {
      // Convert UTC date to local date string
      const utcDate = new Date(slot.date);
      return utcDate.toISOString().split('T')[0]; // Get YYYY-MM-DD format
    }))].sort();
    return dates;
  }, [doctor]);
  
  const timeSlots = React.useMemo(() => {
    if (!doctor?.availability || !selectedDate) return [];
    return doctor.availability
      .filter(slot => {
        const slotDate = new Date(slot.date).toISOString().split('T')[0];
        return slotDate === selectedDate && slot.status === 'AVAILABLE';
      })
      .sort((a, b) => {
        const timeA = new Date(a.startTime).getTime();
        const timeB = new Date(b.startTime).getTime();
        return timeA - timeB;
      });
  }, [doctor, selectedDate]);
  
  const handleBookAppointment = async () => {
    if (!isAuthenticated) {
      // Redirect to login page with return URL
      navigate(`/login?redirect=/doctors/${id}`);
      return;
    }
    
    if (!selectedTimeSlot) {
      setError('Please select an available time slot');
      return;
    }
    
    setIsBooking(true);
    setError(null);
    
    try {
      await bookingService.createBooking({
        doctorId: id!,
        availabilityId: selectedTimeSlot.id,
        notes: bookingNote,
      });
      
      setBookingSuccess(true);
      setSelectedTimeSlot(null);
      setBookingNote('');
      
      // Refresh doctor details to update availability
      const updatedDoctor = await doctorService.getDoctorById(id!);
      setDoctor(updatedDoctor);
    } catch (err) {
      setError('Failed to book appointment. Please try again.');
      console.error('Error booking appointment:', err);
    } finally {
      setIsBooking(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  if (error && !doctor) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
        <button 
          onClick={() => navigate(-1)} 
          className="mt-4 text-blue-500 hover:underline"
        >
          Go Back
        </button>
      </div>
    );
  }
  
  if (!doctor) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-600 text-lg">Doctor not found</p>
          <button 
            onClick={() => navigate('/doctors')} 
            className="mt-4 text-blue-500 hover:underline"
          >
            Browse Other Doctors
          </button>
        </div>
      </div>
    );
  }
  
  const formatTime = (timeString: string) => {
    try {
      // Parse the ISO string and format as local time
      const date = new Date(timeString);
      return date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } catch (error) {
      console.error('Error formatting time:', error);
      return timeString;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  };

  const handleReviewSubmitted = (newReview: Review) => {
    if (doctor) {
      const updatedDoctor = {
        ...doctor,
        reviews: [newReview, ...doctor.reviews],
        reviewCount: (doctor.reviewCount || 0) + 1,
        avgRating: doctor.reviews.length > 0 
          ? (((doctor.avgRating || 0) * (doctor.reviewCount || 0)) + newReview.rating) / ((doctor.reviewCount || 0) + 1)
          : newReview.rating
      };
      setDoctor(updatedDoctor);
    }
    setShowReviewForm(false);
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Doctor Header */}
        <div className="bg-blue-50 p-6">
          <div className="flex flex-col md:flex-row md:items-center">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-blue-100 flex items-center justify-center mb-4 md:mb-0 md:mr-6">
              {doctor.photo ? (
                <img 
                  src={doctor.photo} 
                  alt={doctor.name} 
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-4xl text-blue-500">
                  {doctor.name.charAt(0)}
                </span>
              )}
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl font-bold">{doctor.name}</h1>
              <p className="text-xl text-blue-600 mb-2">{doctor.specialization}</p>
              
              {doctor.clinic && (
                <p className="text-gray-600">
                  <span className="font-medium">{doctor.clinic.name}</span>
                  <span className="mx-2">•</span>
                  <span>{doctor.clinic.city}</span>
                  {doctor.clinic.address && (
                    <span>, {doctor.clinic.address}</span>
                  )}
                </p>
              )}
              
              <div className="flex items-center mt-2">
                <div className="flex items-center text-yellow-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star}>
                      {star <= Math.round(doctor.avgRating || 0) ? '★' : '☆'}
                    </span>
                  ))}
                </div>
                <span className="ml-2 text-gray-700">
                  {doctor.avgRating ? doctor.avgRating.toFixed(1) : 'N/A'}
                </span>
                <span className="text-gray-500 ml-1">
                  ({doctor.reviewCount || 0} reviews)
                </span>
              </div>
            </div>
            
            <div className="mt-4 md:mt-0">
              <button
                onClick={() => navigate(-1)}
                className="mr-2 bg-white border border-blue-500 text-blue-500 py-2 px-4 rounded hover:bg-blue-50 transition-colors"
              >
                Back to Results
              </button>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Doctor Info */}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-bold mb-4">About Dr. {doctor.name.split(' ')[0]}</h2>
              
              {doctor.bio && (
                <div className="mb-6">
                  <p className="text-gray-700 whitespace-pre-line">{doctor.bio}</p>
                </div>
              )}
              
              {/* Reviews Section */}
              <div className="flex justify-between items-center mb-4 mt-8">
                <h2 className="text-xl font-bold">Patient Reviews</h2>
                {isAuthenticated && user?.role === UserRole.PATIENT && (
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors text-sm"
                  >
                    Write Review
                  </button>
                )}
              </div>

              {showReviewForm && (
                <div className="mb-6">
                  <ReviewForm
                    doctorId={id!}
                    onReviewSubmitted={handleReviewSubmitted}
                    onCancel={() => setShowReviewForm(false)}
                  />
                </div>
              )}

              {doctor.reviews && doctor.reviews.length > 0 ? (
                <div className="space-y-4">
                  {doctor.reviews.map(review => (
                    <div key={review.id} className="border-b pb-4">
                      <div className="flex items-center mb-2">
                        <div className="flex text-yellow-400 mr-2">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star}>
                              {star <= review.rating ? '★' : '☆'}
                            </span>
                          ))}
                        </div>
                        <span className="font-medium">{review.patientName}</span>
                        <span className="text-gray-500 text-sm ml-2">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {review.comment && (
                        <p className="text-gray-700">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No reviews yet</p>
              )}
            </div>
            
            {/* Right Column - Book Appointment */}
            <div className="lg:col-span-1">
              <div className="bg-blue-50 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">Book an Appointment</h2>
                
                {bookingSuccess && (
                  <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                    Appointment booked successfully! You can view your appointment in your dashboard.
                  </div>
                )}
                
                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                  </div>
                )}
                
                {availableDates.length === 0 ? (
                  <p className="text-gray-500">No available appointments at this time.</p>
                ) : (
                  <>
                    {/* Date Selection */}
                    <div className="mb-4">
                      <label className="block text-gray-700 font-medium mb-2">
                        Select Date
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {availableDates.map(date => (
                          <button
                            key={date}
                            type="button"
                            className={`py-2 px-3 rounded text-center text-sm ${
                              selectedDate === date
                                ? 'bg-blue-500 text-white'
                                : 'bg-white border hover:bg-gray-50'
                            }`}
                            onClick={() => {
                              setSelectedDate(date);
                              setSelectedTimeSlot(null);
                            }}
                          >
                            {formatDate(date)}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {/* Time Slot Selection */}
                    {selectedDate && (
                      <div className="mb-4">
                        <label className="block text-gray-700 font-medium mb-2">
                          Select Time
                        </label>
                        {timeSlots.length > 0 ? (
                          <div className="grid grid-cols-2 gap-2">
                            {timeSlots.map(slot => (
                              <button
                                key={slot.id}
                                type="button"
                                className={`py-2 px-3 rounded text-center ${
                                  selectedTimeSlot?.id === slot.id
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-white border hover:bg-gray-50'
                                }`}
                                onClick={() => setSelectedTimeSlot(slot)}
                              >
                                {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-gray-500">No available time slots for this date.</p>
                        )}
                      </div>
                    )}
                    
                    {/* Booking Notes */}
                    {selectedTimeSlot && (
                      <div className="mb-4">
                        <label className="block text-gray-700 font-medium mb-2" htmlFor="notes">
                          Notes (Optional)
                        </label>
                        <textarea
                          id="notes"
                          rows={3}
                          className="w-full border rounded p-2"
                          placeholder="Describe your symptoms or reason for visit"
                          value={bookingNote}
                          onChange={(e) => setBookingNote(e.target.value)}
                        ></textarea>
                      </div>
                    )}
                    
                    {/* Book Button */}
                    <div className="mt-6">
                      <button
                        type="button"
                        disabled={isBooking || !selectedTimeSlot}
                        className={`w-full py-2 px-4 rounded font-medium ${
                          !selectedTimeSlot
                            ? 'bg-gray-300 cursor-not-allowed'
                            : isBooking
                            ? 'bg-blue-400 cursor-wait'
                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                        }`}
                        onClick={handleBookAppointment}
                      >
                        {isBooking ? 'Booking...' : 'Book Appointment'}
                      </button>
                      
                      {!isAuthenticated && (
                        <p className="text-sm text-gray-500 mt-2">
                          You'll need to log in or create an account to book an appointment.
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailPage;
