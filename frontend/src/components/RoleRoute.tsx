import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { UserRole } from '../types';
import api from '../services/api';

interface RoleRouteProps {
  role: UserRole | string;
  children: React.ReactNode;
}

const RoleRoute: React.FC<RoleRouteProps> = ({ role, children }) => {
  const { user, isAuthenticated } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const checkUserRole = async () => {
      // First, try to get user from store
      if (isAuthenticated && user) {
        setUserRole(user.role);
        setIsChecking(false);
        return;
      }
      
      // If no user in store but we have a token in localStorage,
      // we should try to get user info from backend
      const directToken = localStorage.getItem('user-token');
      
      if (directToken) {
        try {
          // Try to get user info (you'd need an endpoint for this)
          // For now, we'll just use what's in the store
          setUserRole(user?.role || null);
        } catch (error) {
          console.error("Failed to get user info", error);
        }
      }
      
      setIsChecking(false);
    };
    
    checkUserRole();
  }, [user, isAuthenticated]);

  if (isChecking) {
    return <div>Checking role...</div>;
  }

  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  if (userRole !== role) {
    // Redirect to appropriate dashboard based on role
    const redirectPath = userRole === UserRole.PATIENT
      ? '/patient/dashboard'
      : '/clinic/dashboard';
    
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};

export default RoleRoute;
