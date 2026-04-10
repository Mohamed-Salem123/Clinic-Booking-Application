import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DoctorSearchForm from '../components/DoctorSearchForm';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  
  const handleSearch = (searchParams: any) => {
    // Convert search params to query string and navigate to doctors page
    const queryString = new URLSearchParams(searchParams).toString();
    navigate(`/doctors?${queryString}`);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="py-12 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Find and Book Medical Appointments Online
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Search for doctors by name, specialty or location and book appointments with just a few clicks.
            </p>
            
            {/* Search Form */}
            <DoctorSearchForm onSearch={handleSearch} />
          </div>
          <div className="hidden md:block">
            <img
              src="/images/doctor-hero.jpg"
              alt="Doctor with patient"
              className="rounded-lg shadow-xl"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-gray-50 rounded-xl my-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Book appointments with the best doctors in just 3 simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <div className="bg-primary-100 text-primary-700 w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              1
            </div>
            <h3 className="text-xl font-semibold mb-2">Search Doctors</h3>
            <p className="text-gray-600">
              Find doctors by specialty, location, or name using our powerful search tools.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <div className="bg-primary-100 text-primary-700 w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="text-xl font-semibold mb-2">Book Appointment</h3>
            <p className="text-gray-600">
              Choose a convenient time slot from the doctor's available schedule.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <div className="bg-primary-100 text-primary-700 w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="text-xl font-semibold mb-2">Visit Doctor</h3>
            <p className="text-gray-600">
              Get confirmation instantly and visit the doctor at the scheduled time.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-12 my-8 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Find Your Doctor?</h2>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Join thousands of patients who have found the right healthcare professionals through our platform.
        </p>
        <button
          onClick={() => navigate('/doctors')}
          className="btn-primary text-lg py-3 px-8"
        >
          Browse All Doctors
        </button>
      </section>
    </div>
  );
};

export default HomePage;
