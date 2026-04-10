import React, { useState } from 'react';
import { SearchParams } from '../types';

interface DoctorSearchFormProps {
  onSearch: (params: SearchParams) => void;
  className?: string;
  initialValues?: SearchParams;
}

const DoctorSearchForm: React.FC<DoctorSearchFormProps> = ({
  onSearch,
  className = '',
  initialValues = {},
}) => {
  const [searchParams, setSearchParams] = useState<SearchParams>({
    city: initialValues.city || '',
    specialization: initialValues.specialization || '',
    name: initialValues.name || '',
    date: initialValues.date || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSearchParams((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Filter out empty values
    const filteredParams = Object.fromEntries(
      Object.entries(searchParams).filter(([_, value]) => value !== '')
    );
    onSearch(filteredParams);
  };

  return (
    <form onSubmit={handleSubmit} className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="city" className="form-label">
            City
          </label>
          <select
            id="city"
            name="city"
            value={searchParams.city}
            onChange={handleChange}
            className="input-field"
          >
            <option value="">All Cities</option>
            <option value="Budapest">Budapest</option>
            <option value="Debrecen">Debrecen</option>
            <option value="Szeged">Szeged</option>
            <option value="Miskolc">Miskolc</option>
            <option value="Pécs">Pécs</option>
            <option value="Győr">Győr</option>
          </select>
        </div>

        <div>
          <label htmlFor="specialization" className="form-label">
            Specialization
          </label>
          <select
            id="specialization"
            name="specialization"
            value={searchParams.specialization}
            onChange={handleChange}
            className="input-field"
          >
            <option value="">All Specializations</option>
            <option value="Cardiologist">Cardiologist</option>
            <option value="Dermatologist">Dermatologist</option>
            <option value="Neurologist">Neurologist</option>
            <option value="Orthopedic">Orthopedic</option>
            <option value="Pediatrician">Pediatrician</option>
            <option value="Psychiatrist">Psychiatrist</option>
            <option value="General Practitioner">General Practitioner</option>
          </select>
        </div>

        <div>
          <label htmlFor="name" className="form-label">
            Doctor's Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="Enter doctor's name"
            value={searchParams.name}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="date" className="form-label">
            Available Date
          </label>
          <input
            type="date"
            id="date"
            name="date"
            value={searchParams.date}
            onChange={handleChange}
            className="input-field"
          />
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <button type="submit" className="btn-primary w-full md:w-auto">
          Search Doctors
        </button>
      </div>
    </form>
  );
};

export default DoctorSearchForm;
