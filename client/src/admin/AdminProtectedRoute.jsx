import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminProtectedRoute() {
  const { isAdminLoggedIn, adminUser, isCustomerLoggedIn, customerUser } = useAuth();

  const hasAdminAccess =
    isAdminLoggedIn &&
    adminUser?.role !== 'customer' &&
    (!isCustomerLoggedIn || customerUser?.role === 'admin');

  if (!hasAdminAccess) {
    return <Navigate to={isCustomerLoggedIn ? '/' : '/login'} replace />;
  }

  return <Outlet />;
}
