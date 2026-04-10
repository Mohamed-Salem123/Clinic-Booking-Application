import React, { useState, useEffect } from 'react';
import { clinicService } from '../services/clinic';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  bio?: string;
  photo?: string;
  avgRating: number;
  reviewCount: number;
  totalBookings: number;
  nextAvailableSlots: any[];
  createdAt: string;
  updatedAt: string;
}

interface Booking {
  id: string;
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  doctor: {
    id: string;
    name: string;
    specialization: string;
  };
  patient: {
    id: string;
    name: string;
    email: string;
  };
  appointment: {
    date: string;
    startTime: string;
    endTime: string;
  };
}

interface SearchFilters {
  city?: string;
  date?: string;
  specialization?: string;
  doctorName?: string;
  patientName?: string;
  time?: string;
  type: 'doctors' | 'appointments';
  page: number;
  limit: number;
  sortBy: 'name' | 'specialization' | 'date' | 'time' | 'rating';
  sortOrder: 'asc' | 'desc';
}

const ClinicSearchPage: React.FC = () => {
  const [searchType, setSearchType] = useState<'doctors' | 'appointments'>('doctors');
  const [filters, setFilters] = useState<SearchFilters>({
    type: 'doctors',
    page: 1,
    limit: 10,
    sortBy: 'name',
    sortOrder: 'asc',
  });
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Booking[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await clinicService.searchClinicData({
        ...filters,
        type: searchType,
      });

      if (searchType === 'doctors') {
        setDoctors(response.data);
      } else {
        setAppointments(response.data);
      }

      setTotalResults(response.total);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to search data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    searchData();
  }, [searchType, filters]);

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1, // Reset to first page when filters change
    }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({
      ...prev,
      page: newPage,
    }));
  };

  const handleSearchTypeChange = (type: 'doctors' | 'appointments') => {
    setSearchType(type);
    setFilters(prev => ({
      ...prev,
      type,
      page: 1,
    }));
  };

  const clearFilters = () => {
    setFilters({
      type: searchType,
      page: 1,
      limit: 10,
      sortBy: 'name',
      sortOrder: 'asc',
    });
  };

  const formatTime = (timeString: string) => {
    try {
      return new Date(`1970-01-01T${timeString}`).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return timeString;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold mb-6">Clinic Management</h1>

        {/* Search Type Toggle */}
        <div className="mb-6">
          <div className="flex space-x-4">
            <button
              onClick={() => handleSearchTypeChange('doctors')}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                searchType === 'doctors'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Doctors ({searchType === 'doctors' ? totalResults : '...'})
            </button>
            <button
              onClick={() => handleSearchTypeChange('appointments')}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                searchType === 'appointments'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Appointments ({searchType === 'appointments' ? totalResults : '...'})
            </button>
          </div>
        </div>

        {/* Search Filters */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Common Filters */}
            {searchType === 'doctors' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Doctor Name
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    placeholder="Search by doctor name..."
                    value={filters.doctorName || ''}
                    onChange={(e) => handleFilterChange('doctorName', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    placeholder="e.g. Cardiology, Pediatrics..."
                    value={filters.specialization || ''}
                    onChange={(e) => handleFilterChange('specialization', e.target.value)}
                  />
                </div>
              </>
            )}

            {searchType === 'appointments' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Doctor Name
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    placeholder="Search by doctor name..."
                    value={filters.doctorName || ''}
                    onChange={(e) => handleFilterChange('doctorName', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Patient Name
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    placeholder="Search by patient name..."
                    value={filters.patientName || ''}
                    onChange={(e) => handleFilterChange('patientName', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    value={filters.date || ''}
                    onChange={(e) => handleFilterChange('date', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                    value={filters.time || ''}
                    onChange={(e) => handleFilterChange('time', e.target.value)}
                  />
                </div>
              </>
            )}

            {/* Sort Options */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sort By
              </label>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              >
                <option value="name">Name</option>
                {searchType === 'doctors' && (
                  <>
                    <option value="specialization">Specialization</option>
                    <option value="rating">Rating</option>
                  </>
                )}
                {searchType === 'appointments' && (
                  <>
                    <option value="date">Date</option>
                    <option value="time">Time</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Order
              </label>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={filters.sortOrder}
                onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <button
              onClick={clearFilters}
              className="text-sm text-gray-600 hover:text-gray-800 underline"
            >
              Clear Filters
            </button>
            <div className="text-sm text-gray-600">
              {totalResults} result{totalResults !== 1 ? 's' : ''} found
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

        {/* Results */}
        {!isLoading && (
          <>
            {searchType === 'doctors' ? (
              /* Doctors Results */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map((doctor) => (
                  <div key={doctor.id} className="bg-white border rounded-lg p-4 shadow-sm">
                    <div className="flex items-center mb-3">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                        {doctor.photo ? (
                          <img 
                            src={doctor.photo} 
                            alt={doctor.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-lg text-blue-500">
                            {doctor.name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium">{doctor.name}</h3>
                        <p className="text-sm text-gray-600">{doctor.specialization}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Rating:</span>
                        <div className="flex items-center">
                          <span className="text-yellow-400">★</span>
                          <span className="ml-1">{doctor.avgRating.toFixed(1)} ({doctor.reviewCount})</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Bookings:</span>
                        <span>{doctor.totalBookings}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Available Slots:</span>
                        <span>{doctor.nextAvailableSlots.length}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Appointments Results */
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Patient
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Doctor
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date & Time
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {appointments.map((appointment) => (
                      <tr key={appointment.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {appointment.patient.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {appointment.patient.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {appointment.doctor.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {appointment.doctor.specialization}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDate(appointment.appointment.date)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatTime(appointment.appointment.startTime)} - {formatTime(appointment.appointment.endTime)}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            appointment.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-800'
                              : appointment.status === 'SCHEDULED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {appointment.status}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {appointment.notes || '-'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex justify-center">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePageChange(Math.max(1, filters.page - 1))}
                    disabled={filters.page === 1}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = Math.max(1, Math.min(totalPages - 4, filters.page - 2)) + i;
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-2 border rounded-md text-sm ${
                          filters.page === page
                            ? 'bg-blue-500 text-white border-blue-500'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => handlePageChange(Math.min(totalPages, filters.page + 1))}
                    disabled={filters.page === totalPages}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ClinicSearchPage;
