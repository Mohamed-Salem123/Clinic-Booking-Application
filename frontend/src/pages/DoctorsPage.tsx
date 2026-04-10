import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DoctorSearchForm from '../components/DoctorSearchForm';
import { Doctor, Pagination, SearchParams } from '../types';
import { doctorService } from '../services/doctor';

const DoctorsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  
  // Get initial search params from URL
  const initialSearchParams: SearchParams = {
    city: queryParams.get('city') || '',
    specialization: queryParams.get('specialization') || '',
    name: queryParams.get('name') || '',
    date: queryParams.get('date') || '',
    page: Number(queryParams.get('page')) || 1,
  };
  
  const handleSearch = (params: SearchParams) => {
    // Update URL with search params
    const newParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        newParams.set(key, value.toString());
      }
    });
    
    // Set page to 1 on new search
    newParams.set('page', '1');
    
    navigate({
      pathname: '/doctors',
      search: newParams.toString(),
    });
  };
  
  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(location.search);
    newParams.set('page', newPage.toString());
    
    navigate({
      pathname: '/doctors',
      search: newParams.toString(),
    });
  };
  
  useEffect(() => {
    const fetchDoctors = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        console.log('🔍 Frontend: Fetching doctors with search params:', queryParams.toString());
        
        const searchParams: SearchParams = {};
        queryParams.forEach((value, key) => {
          if (value) {
            if (key === 'page') {
              searchParams.page = Number(value);
            } else if (key === 'city') {
              searchParams.city = value;
            } else if (key === 'name') {
              searchParams.name = value;
            } else if (key === 'specialization') {
              searchParams.specialization = value;
            } else if (key === 'date') {
              searchParams.date = value;
            }
          }
        });
        
        console.log('📋 Frontend: Processed search params:', searchParams);
        
        const response = await doctorService.searchDoctors(searchParams);
        console.log('✅ Frontend: API response received:', response);
        
        setDoctors(response.data);
        setPagination({
          total: response.total,
          page: response.page,
          limit: response.limit,
          totalPages: response.totalPages,
        });
        
        console.log('📊 Frontend: Doctors set to state:', response.data.length, 'doctors');
      } catch (err: any) {
        console.error('❌ Frontend: Error fetching doctors:', err);
        setError('Failed to fetch doctors. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDoctors();
  }, [location.search]);
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Find a Doctor</h1>
      
      <DoctorSearchForm
        onSearch={handleSearch}
        initialValues={initialSearchParams}
        className="mb-8"
      />
      
      {isLoading && (
        <div className="flex justify-center my-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-8">
          {error}
        </div>
      )}
      
      {!isLoading && doctors.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            No doctors found matching your criteria. Please try a different search.
          </p>
        </div>
      )}
      
      {!isLoading && doctors.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map(doctor => (
              <div key={doctor.id} className="bg-white rounded-lg shadow-md overflow-hidden">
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
                      {doctor.clinic && (
                        <p className="text-gray-500">
                          {doctor.clinic.name} • {doctor.clinic.city}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center mt-4">
                    <div className="flex items-center">
                      <span className="text-yellow-400">★</span>
                      <span className="ml-1">
                        {doctor.avgRating ? doctor.avgRating.toFixed(1) : 'N/A'}
                      </span>
                      <span className="text-gray-500 ml-1">
                        ({doctor.reviewCount || 0} reviews)
                      </span>
                    </div>
                    {doctor.nextAvailable && (
                      <span className="ml-auto text-sm text-green-600">
                        Next available: {new Date(doctor.nextAvailable).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  
                  <button
                    onClick={() => navigate(`/doctors/${doctor.id}`)}
                    className="mt-4 w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {/* Pagination */}
          <div className="flex justify-center mt-8">
            <nav>
              <ul className="flex space-x-2">
                <li>
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className={`px-3 py-1 rounded ${
                      pagination.page === 1
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white border hover:bg-gray-50'
                    }`}
                  >
                    Previous
                  </button>
                </li>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                  <li key={page}>
                    <button
                      onClick={() => handlePageChange(page)}
                      className={`px-3 py-1 rounded ${
                        pagination.page === page
                          ? 'bg-blue-500 text-white'
                          : 'bg-white border hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className={`px-3 py-1 rounded ${
                      pagination.page === pagination.totalPages
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white border hover:bg-gray-50'
                    }`}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </>
      )}
    </div>
  );
};

export default DoctorsPage;
