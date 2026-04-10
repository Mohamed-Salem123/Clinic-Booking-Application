import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Doctor, Booking } from '../types';
import { clinicService } from '../services/clinic';
import { useAuthStore } from '../store/authStore';

const ClinicDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<'doctors' | 'appointments'>('doctors');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        if (activeTab === 'doctors') {
          const doctorsData = await clinicService.getDoctors();
          setDoctors(doctorsData);
        } else {
          const bookingsData = await clinicService.getBookings();
          setBookings(bookingsData);
        }
      } catch (err) {
        setError(`Failed to fetch ${activeTab === 'doctors' ? 'doctors' : 'appointments'}`);
        console.error(`Error fetching ${activeTab}:`, err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <h1 className="text-3xl font-bold mb-4 md:mb-0">Clinic Dashboard</h1>
        <div>
          {activeTab === 'doctors' && (
            <button
              onClick={() => navigate('/clinic/doctors/add')}
              className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
            >
              Add New Doctor
            </button>
          )}
          {activeTab === 'appointments' && (
            <button
              onClick={() => navigate('/clinic/availability')}
              className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
            >
              Manage Availability
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b mb-6">
        <button
          className={`py-2 px-4 font-medium ${
            activeTab === 'doctors'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('doctors')}
        >
          Doctors
        </button>
        <button
          className={`py-2 px-4 font-medium ${
            activeTab === 'appointments'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('appointments')}
        >
          Appointments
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
      ) : activeTab === 'doctors' ? (
        /* Doctors Tab Content */
        <>
          {doctors.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 text-lg mb-4">
                You haven't added any doctors yet.
              </p>
              <button
                onClick={() => navigate('/clinic/doctors/add')}
                className="text-blue-500 hover:underline"
              >
                Add your first doctor
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map(doctor => (
                <div
                  key={doctor.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start">
                      <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                        {doctor.photo ? (
                          <img 
                            src={doctor.photo} 
                            alt={doctor.name} 
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-2xl text-blue-500">
                            {doctor.name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold">{doctor.name}</h3>
                        <p className="text-blue-600">{doctor.specialization}</p>
                        <div className="flex items-center mt-1">
                          <span className="text-yellow-400">★</span>
                          <span className="ml-1">
                            {doctor.avgRating ? doctor.avgRating.toFixed(1) : 'N/A'}
                          </span>
                          <span className="text-gray-500 ml-1">
                            ({doctor.reviewCount || 0} reviews)
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 mt-4">
                      <button
                        onClick={() => navigate(`/clinic/doctors/${doctor.id}`)}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => navigate(`/clinic/doctors/${doctor.id}/availability`)}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded transition-colors"
                      >
                        Availability
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Appointments Tab Content */
        <>
          {bookings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 text-lg">
                No appointments have been booked yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left py-3 px-4 border-b">Patient</th>
                    <th className="text-left py-3 px-4 border-b">Doctor</th>
                    <th className="text-left py-3 px-4 border-b">Date & Time</th>
                    <th className="text-left py-3 px-4 border-b">Status</th>
                    <th className="text-left py-3 px-4 border-b">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(booking => {
                    const bookingDate = new Date(booking.availability.date);
                    const formattedDate = bookingDate.toLocaleDateString();
                    
                    return (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 border-b">
                          {booking.patient?.user?.name || "Patient Name"}
                        </td>
                        <td className="py-3 px-4 border-b">
                          {booking.doctor.name}
                          <span className="block text-sm text-gray-500">
                            {booking.doctor.specialization}
                          </span>
                        </td>
                        <td className="py-3 px-4 border-b">
                          {formattedDate}
                          <span className="block text-sm text-gray-500">
                            {booking.availability.startTime} - {booking.availability.endTime}
                          </span>
                        </td>
                        <td className="py-3 px-4 border-b">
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
                        </td>
                        <td className="py-3 px-4 border-b">
                          <button
                            onClick={() => navigate(`/clinic/bookings/${booking.id}`)}
                            className="text-blue-500 hover:underline mr-2"
                          >
                            View
                          </button>
                          {booking.status === 'SCHEDULED' && (
                            <button
                              onClick={() => navigate(`/clinic/bookings/${booking.id}/complete`)}
                              className="text-green-500 hover:underline"
                            >
                              Complete
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ClinicDashboardPage;
