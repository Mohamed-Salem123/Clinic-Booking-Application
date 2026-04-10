import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Doctor } from '../types';
import { clinicService } from '../services/clinic';
import { useAuthStore } from '../store/authStore';

const ClinicDoctorsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddDoctorForm, setShowAddDoctorForm] = useState<boolean>(false);
  
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    specialization: '',
    bio: '',
  });

  useEffect(() => {
    const fetchDoctors = async () => {
      if (!user) return;
      
      setIsLoading(true);
      setError(null);

      try {
        const data = await clinicService.getDoctors();
        setDoctors(data);
      } catch (err) {
        setError('Failed to fetch doctors');
        console.error('Error fetching doctors:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctors();
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewDoctor(prev => ({ ...prev, [name]: value }));
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Adding doctor with data:', newDoctor);
      const addedDoctor = await clinicService.createDoctor(newDoctor);
      console.log('Doctor added successfully:', addedDoctor);
      setDoctors([...doctors, addedDoctor]);
      setShowAddDoctorForm(false);
      setNewDoctor({
        name: '',
        specialization: '',
        bio: '',
      });
    } catch (err: any) {
      console.error('Error adding doctor:', err);
      console.error('Error response:', err?.response?.data);
      const errorMessage = err?.response?.data?.message || 'Failed to add doctor';
      setError(Array.isArray(errorMessage) ? errorMessage[0]?.message || errorMessage[0] : errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Doctors</h1>
        <button
          onClick={() => setShowAddDoctorForm(!showAddDoctorForm)}
          className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
        >
          {showAddDoctorForm ? 'Cancel' : 'Add New Doctor'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Add Doctor Form */}
      {showAddDoctorForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Add New Doctor</h2>
          <form onSubmit={handleAddDoctor}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={newDoctor.name}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Doctor's full name"
                />
              </div>
              
              <div>
                <label htmlFor="specialization" className="block text-sm font-medium text-gray-700 mb-1">
                  Specialization
                </label>
                <select
                  id="specialization"
                  name="specialization"
                  required
                  value={newDoctor.specialization}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select specialization</option>
                  <option value="Cardiologist">Cardiologist</option>
                  <option value="Dermatologist">Dermatologist</option>
                  <option value="Neurologist">Neurologist</option>
                  <option value="Orthopedic">Orthopedic</option>
                  <option value="Pediatrician">Pediatrician</option>
                  <option value="Psychiatrist">Psychiatrist</option>
                  <option value="General Practitioner">General Practitioner</option>
                </select>
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                  Bio / Description
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  value={newDoctor.bio}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Doctor's bio and professional experience"
                ></textarea>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowAddDoctorForm(false)}
                className="mr-4 px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-blue-300"
              >
                {isLoading ? 'Adding...' : 'Add Doctor'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Doctor List */}
      {isLoading && !showAddDoctorForm ? (
        <div className="flex justify-center my-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-8 bg-white rounded-lg shadow-md">
          <p className="text-gray-600 text-lg mb-4">
            No doctors added yet.
          </p>
          <button
            onClick={() => setShowAddDoctorForm(true)}
            className="text-blue-500 hover:underline"
          >
            Add your first doctor
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctor
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Specialization
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {doctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium">
                          {doctor.name.charAt(0)}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {doctor.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {doctor.specialization}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button
                      onClick={() => navigate(`/clinic/doctors/${doctor.id}/edit`)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => navigate(`/clinic/doctors/${doctor.id}/availability`)}
                      className="text-green-600 hover:text-green-900 mr-4"
                    >
                      Manage Availability
                    </button>
                    <button
                      title="Delete Doctor"
                      onClick={async () => {
                        if (window.confirm(`Are you sure you want to delete Dr. ${doctor.name}? This cannot be undone.`)) {
                          try {
                            setIsLoading(true);
                            await clinicService.deleteDoctor(doctor.id);
                            setDoctors(doctors.filter(d => d.id !== doctor.id));
                          } catch (err) {
                            setError('Failed to delete doctor');
                            console.error('Error deleting doctor:', err);
                          } finally {
                            setIsLoading(false);
                          }
                        }
                      }}
                      className="text-red-600 hover:text-red-900"
                      style={{ padding: 0, background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ClinicDoctorsPage;
