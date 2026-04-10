import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, isAuthenticated, token } = useAuthStore();
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    const checkAuthentication = () => {
      // Check direct token first
      const directToken = localStorage.getItem('user-token');
      
      // Check Zustand store
      const storeAuthenticated = isAuthenticated && !!user;
      
      // If either method confirms authentication, grant access
      const authenticated = !!directToken || storeAuthenticated;
      
      console.log("ProtectedRoute: Auth check result", { 
        directToken: !!directToken, 
        storeAuthenticated,
        finalResult: authenticated,
        path: location.pathname 
      });
      
      setHasAccess(authenticated);
      setIsChecking(false);
      
      // If we have a direct token but store is not authenticated, update the store
      if (directToken && !storeAuthenticated) {
        console.log("ProtectedRoute: Detected direct token but store not authenticated");
        // We'd ideally fetch user data here, but for now just mark as authenticated
        useAuthStore.setState({ 
          isAuthenticated: true,
          token: directToken
        });
      }
    };
    
    checkAuthentication();
  }, [isAuthenticated, user, token, location.pathname]);

  // Show loading state while checking
  if (isChecking) {
    return <div>Checking authentication...</div>;
  }

  if (!hasAccess) {
    console.log("ProtectedRoute: Access denied, redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  console.log("ProtectedRoute: Access granted, rendering children");
  return <>{children}</>;
};

export default ProtectedRoute;
