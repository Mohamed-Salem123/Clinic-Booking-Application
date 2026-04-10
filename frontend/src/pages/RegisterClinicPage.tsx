import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { ClinicRegistration, UserRole } from '../types';
import { authService } from '../services/auth';

const RegisterClinicPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ClinicRegistration & { confirmPassword: string }>();
  
  const password = watch('password');
  
  const onSubmit = async (data: ClinicRegistration & { confirmPassword: string }) => {
    const { confirmPassword, ...clinicData } = data;
    
    setIsSubmitting(true);
    console.log("RegisterClinic: Starting registration with data:", clinicData);
    
    try {
      // Use the simplified auth service
      const result = await authService.registerClinic(clinicData);
      console.log("RegisterClinic: Registration successful:", result);
      
      if (!result || !result.token || !result.user) {
        throw new Error("Invalid registration response from server");
      }
      
      const { user, token } = result;
      
      // Save to localStorage
      localStorage.setItem('user-token', token);
      
      // Update Zustand store
      useAuthStore.setState({ 
        user, 
        token, 
        isAuthenticated: true,
        isLoading: false
      });
      
      console.log("RegisterClinic: Store updated, current state:", useAuthStore.getState());
      
      toast.success('Registration successful!');
      navigate('/clinic/dashboard');
    } catch (error: any) {
      console.error("RegisterClinic: Registration error:", error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
      <div className="px-6 py-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Register Your Clinic
        </h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Clinic Name */}
          <div>
            <label htmlFor="name" className="form-label">
              Clinic Name
            </label>
            <input
              id="name"
              type="text"
              className={`input-field ${errors.name ? 'border-red-500' : ''}`}
              placeholder="Enter clinic name"
              {...register('name', {
                required: 'Clinic name is required',
                minLength: {
                  value: 3,
                  message: 'Name must be at least 3 characters',
                },
              })}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
            )}
          </div>
          
          {/* Email */}
          <div>
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className={`input-field ${errors.email ? 'border-red-500' : ''}`}
              placeholder="Enter clinic email"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>
          
          {/* Password */}
          <div>
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              className={`input-field ${errors.password ? 'border-red-500' : ''}`}
              placeholder="Create a password"
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters',
                },
              })}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>
          
          {/* Confirm Password */}
          <div>
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className={`input-field ${errors.confirmPassword ? 'border-red-500' : ''}`}
              placeholder="Confirm your password"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (value) =>
                  value === password || 'The passwords do not match',
              })}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>
          
          {/* Phone */}
          <div>
            <label htmlFor="phone" className="form-label">
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
              placeholder="Enter clinic phone number"
              {...register('phone', {
                required: 'Phone number is required',
              })}
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
            )}
          </div>
          
          {/* City */}
          <div>
            <label htmlFor="city" className="form-label">
              City
            </label>
            <select
              id="city"
              className={`input-field ${errors.city ? 'border-red-500' : ''}`}
              {...register('city', {
                required: 'City is required',
              })}
            >
              <option value="">Select a city</option>
              <option value="Budapest">Budapest</option>
              <option value="Debrecen">Debrecen</option>
              <option value="Szeged">Szeged</option>
              <option value="Miskolc">Miskolc</option>
              <option value="Pécs">Pécs</option>
              <option value="Győr">Győr</option>
            </select>
            {errors.city && (
              <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>
            )}
          </div>
          
          {/* Address */}
          <div>
            <label htmlFor="address" className="form-label">
              Address
            </label>
            <input
              id="address"
              type="text"
              className={`input-field ${errors.address ? 'border-red-500' : ''}`}
              placeholder="Enter clinic address"
              {...register('address', {
                required: 'Address is required',
              })}
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>
            )}
          </div>
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50 transition-colors duration-300 mt-6 disabled:bg-primary-400"
          >
            {isSubmitting ? 'Registering...' : 'Register Clinic'}
          </button>
        </form>
        
        <div className="text-center mt-6">
          <p className="text-gray-600">
            Already registered?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700">
              Log in here
            </Link>
          </p>
          <p className="mt-2 text-gray-600">
            <Link to="/register/patient" className="text-primary-600 hover:text-primary-700">
              Register as a patient instead
            </Link>
          </p>
        </div>
        
        <div className="border-t border-gray-200 mt-8 pt-6">
          <p className="text-sm text-gray-500 text-center">
            By registering, you agree to our{' '}
            <a href="#" className="text-primary-600 hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-primary-600 hover:underline">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterClinicPage;
