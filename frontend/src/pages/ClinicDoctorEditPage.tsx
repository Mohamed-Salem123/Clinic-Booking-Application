import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { clinicService } from '../services/clinic';
import { Doctor } from '../types';
import { toast } from 'react-hot-toast';

const ClinicDoctorEditPage: React.FC = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      if (!doctorId) return;
      setIsLoading(true);
      try {
        const data = await clinicService.getDoctor(doctorId);
        setDoctor(data);
      } catch (err) {
        setError('Failed to fetch doctor details');
        if (err instanceof Error) {
          toast.error(err.message);
        } else {
          toast.error('Unknown error fetching doctor details');
        }
        console.error('Doctor fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDoctor();
  }, [doctorId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!doctor) return;
    const { name, value } = e.target;
    setDoctor({ ...doctor, [name]: value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId || !doctor) return;
    setIsSaving(true);
    setError(null);
    try {
      // Only send allowed fields, ensure they're not empty
      const payload = {
        name: doctor.name.trim(),
        specialization: doctor.specialization.trim(),
        bio: doctor.bio?.trim() || '',
        photo: doctor.photo?.trim() || ''
      };
      
      // Validate required fields
      if (!payload.name || !payload.specialization) {
        throw new Error('Name and specialization are required');
      }
      
      console.log('Updating doctor with:', payload);
      const result = await clinicService.updateDoctor(doctorId, payload);
      console.log('Doctor updated successfully:', result);
      toast.success('Doctor updated successfully');
      navigate('/clinic/doctors');
    } catch (err: any) {
      console.error('Error updating doctor:', err);
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to update doctor';
      setError(Array.isArray(errorMsg) ? errorMsg[0]?.message || JSON.stringify(errorMsg) : errorMsg);
      toast.error(Array.isArray(errorMsg) ? errorMsg[0]?.message || JSON.stringify(errorMsg) : errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>;
  }

  if (!doctor) {
    return <div className="text-center py-8">Doctor not found</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Edit Doctor</h1>
        <button onClick={() => navigate('/clinic/doctors')} className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded transition-colors">Back to Doctors</button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6 max-w-xl mx-auto">
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
        <form onSubmit={handleSave}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input type="text" name="name" value={doctor.name} onChange={handleChange} required className="w-full border border-gray-300 rounded-md px-3 py-2" />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
            <select name="specialization" value={doctor.specialization} onChange={handleChange} required className="w-full border border-gray-300 rounded-md px-3 py-2">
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
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio / Description</label>
            <textarea name="bio" value={doctor.bio || ''} onChange={handleChange} rows={4} className="w-full border border-gray-300 rounded-md px-3 py-2"></textarea>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={isSaving} className={`py-2 px-6 rounded-md text-white font-medium transition-colors ${isSaving ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}>{isSaving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClinicDoctorEditPage;
