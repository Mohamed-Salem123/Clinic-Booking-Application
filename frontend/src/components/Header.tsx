import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserRole } from '../types';
import { useAuthStore } from '../store/authStore';

const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-primary-700 text-white shadow-md">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold">
            MedClinic
          </Link>
          
          <nav className="flex items-center space-x-4">
            <Link to="/" className="hover:text-primary-300">
              Home
            </Link>

            {/* Hide Find Doctors for clinics */}
            {!(isAuthenticated && user && user.role === UserRole.CLINIC) && (
              <Link to="/doctors" className="hover:text-primary-300">
                Find Doctors
              </Link>
            )}

            {isAuthenticated && user ? (
              <>
                {user.role === UserRole.PATIENT && (
                  <>
                    <Link to="/patient/dashboard" className="hover:text-primary-300">
                      Dashboard
                    </Link>
                    <Link to="/patient/bookings" className="hover:text-primary-300">
                      My Bookings
                    </Link>
                  </>
                )}

                {user.role === UserRole.CLINIC && (
                  <>
                    <Link to="/clinic/dashboard" className="hover:text-primary-300">
                      Dashboard
                    </Link>
                    <Link to="/clinic/doctors" className="hover:text-primary-300">
                      Doctors
                    </Link>
                    <Link to="/clinic/patients" className="hover:text-primary-300">
                      Patients
                    </Link>
                    <Link to="/clinic/search" className="hover:text-primary-300">
                      Search & Manage
                    </Link>
                  </>
                )}
                
                <div className="relative group">
                  <button className="flex items-center hover:text-primary-300">
                    {user.name}
                    <svg
                      className="w-4 h-4 ml-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                  <div className="absolute right-0 hidden group-hover:block pt-2 z-10">
                    <div className="bg-white text-gray-700 shadow-lg rounded-md py-2">
                      <Link
                        to={user.role === UserRole.PATIENT ? "/patient/profile" : "/clinic/profile"}
                        className="block px-4 py-2 hover:bg-gray-100"
                      >
                        Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex space-x-2">
                <Link to="/login" className="px-4 py-2 rounded hover:bg-primary-600 transition">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-white text-primary-700 rounded hover:bg-gray-100 transition"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
