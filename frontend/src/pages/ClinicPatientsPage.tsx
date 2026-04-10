import React, { useState, useEffect } from 'react';
import { clinicService } from '../services/clinic';

interface Patient {
  id: string;
  name: string;
  email: string;
  totalBookings: number;
  upcomingBookings: number;
  pastBookings: number;
  lastBookingDate?: string;
  nextBookingDate?: string;
  preferredDoctors: string[];
}

interface PatientBooking {
  id: string;
  status: string;
  notes?: string;
  createdAt: string;
  doctor: {
    id: string;
    name: string;
    specialization: string;
  };
  appointment: {
    date: string;
    startTime: string;
    endTime: string;
  };
}

const ClinicPatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientBookings, setPatientBookings] = useState<PatientBooking[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showBookingsModal, setShowBookingsModal] = useState(false);

  // Fetch all patients with their booking summaries
  const fetchPatients = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Get all appointments to aggregate patient data
      const response = await clinicService.searchClinicData({
        type: 'appointments',
        page: 1,
        limit: 1000, // Get all appointments
        sortBy: 'date',
        sortOrder: 'desc',
      });

      // Aggregate patient data from appointments
      const patientMap = new Map<string, Patient>();
      const currentDate = new Date();

      response.data.forEach((appointment: any) => {
        const patientId = appointment.patient.id;
        const appointmentDate = new Date(appointment.appointment.date);
        
        if (!patientMap.has(patientId)) {
          patientMap.set(patientId, {
            id: patientId,
            name: appointment.patient.name,
            email: appointment.patient.email,
            totalBookings: 0,
            upcomingBookings: 0,
            pastBookings: 0,
            preferredDoctors: [],
          });
        }

        const patient = patientMap.get(patientId)!;
        patient.totalBookings++;

        if (appointmentDate >= currentDate && appointment.status !== 'CANCELLED') {
          patient.upcomingBookings++;
          if (!patient.nextBookingDate || appointmentDate < new Date(patient.nextBookingDate)) {
            patient.nextBookingDate = appointment.appointment.date;
          }
        } else {
          patient.pastBookings++;
          if (!patient.lastBookingDate || appointmentDate > new Date(patient.lastBookingDate)) {
            patient.lastBookingDate = appointment.appointment.date;
          }
        }

        // Track preferred doctors
        if (!patient.preferredDoctors.includes(appointment.doctor.name)) {
          patient.preferredDoctors.push(appointment.doctor.name);
        }
      });

      setPatients(Array.from(patientMap.values()).sort((a, b) => 
        b.totalBookings - a.totalBookings
      ));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch patients data');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch specific patient's booking history
  const fetchPatientBookings = async (patientName: string) => {
    setIsLoadingBookings(true);
    try {
      const response = await clinicService.searchClinicData({
        type: 'appointments',
        patientName,
        page: 1,
        limit: 100,
        sortBy: 'date',
        sortOrder: 'desc',
      });

      setPatientBookings(response.data);
    } catch (err: any) {
      console.error('Error fetching patient bookings:', err);
    } finally {
      setIsLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleViewPatientHistory = async (patient: Patient) => {
    setSelectedPatient(patient);
    setShowBookingsModal(true);
    await fetchPatientBookings(patient.name);
  };

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    try {
      const time = new Date(timeString);
      return time.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      // Fallback for time strings that might not be full dates
      return timeString;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Patient Management</h1>
        <div className="text-sm text-gray-600">
          Total Patients: {patients.length}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search patients by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="text-sm text-gray-600">
            {filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''} found
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}

      {/* Patients Table */}
      {!isLoading && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Bookings
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Upcoming
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Past
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Visit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Next Appointment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Preferred Doctors
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {patient.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {patient.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-medium">
                        {patient.totalBookings}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        patient.upcomingBookings > 0
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {patient.upcomingBookings}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        {patient.pastBookings}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {patient.lastBookingDate ? formatDate(patient.lastBookingDate) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {patient.nextBookingDate ? formatDate(patient.nextBookingDate) : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs">
                        {patient.preferredDoctors.slice(0, 2).join(', ')}
                        {patient.preferredDoctors.length > 2 && (
                          <span className="text-gray-500">
                            {' '}+{patient.preferredDoctors.length - 2} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleViewPatientHistory(patient)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        View History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredPatients.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <p className="text-gray-600 text-lg">
                {searchTerm ? 'No patients found matching your search.' : 'No patients found.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Patient History Modal */}
      {showBookingsModal && selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                  {selectedPatient.name} - Appointment History
                </h2>
                <button
                  onClick={() => setShowBookingsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-gray-600 mt-2">{selectedPatient.email}</p>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {isLoadingBookings ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : patientBookings.length === 0 ? (
                <p className="text-center text-gray-600 py-8">No appointments found for this patient.</p>
              ) : (
                <div className="space-y-4">
                  {patientBookings.map((booking) => (
                    <div key={booking.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4">
                            <div>
                              <h4 className="font-medium text-gray-900">
                                Dr. {booking.doctor.name}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {booking.doctor.specialization}
                              </p>
                            </div>
                          </div>
                          <div className="mt-2">
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Date:</span> {formatDate(booking.appointment.date)}
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Time:</span> {formatTime(booking.appointment.startTime)} - {formatTime(booking.appointment.endTime)}
                            </p>
                            {booking.notes && (
                              <p className="text-sm text-gray-600 mt-1">
                                <span className="font-medium">Notes:</span> {booking.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="mt-4 md:mt-0">
                          <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                            booking.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-800'
                              : booking.status === 'SCHEDULED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicPatientsPage;
