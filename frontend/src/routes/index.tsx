import React from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { AdminRoute } from './AdminRoute';
import { UserRoute } from './UserRoute';
import { PublicRoute } from './PublicRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { UserLayout } from '@/components/layout/UserLayout';
import { ROUTES } from '@/utils/constants';

import Login from '@/pages/Login';
import AdminDashboard from '@/pages/admin/Dashboard';
import { Users } from '@/pages/admin/Users';
import { CreateDiamond } from '@/pages/admin/CreateDiamond';
import { CreateBid } from '@/pages/admin/CreateBid';
import { MonitorBids } from '@/pages/admin/MonitorBids';
import { DeclareWinner } from '@/pages/admin/DeclareWinner';
import UserDashboard from '@/pages/user/Dashboard';
import { ActiveBids } from '@/pages/user/ActiveBids';
import { MyBids } from '@/pages/user/MyBids';
import { BidDetail } from '@/pages/user/BidDetail';

const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    element: (
      <PublicRoute>
        <Login />
      </PublicRoute>
    ),
  },
  {
    path: ROUTES.ADMIN.ROOT,
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      { index: true, element: <Navigate to={ROUTES.ADMIN.DASHBOARD} replace /> },
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'users', element: <Users /> },
      { path: 'diamonds/create', element: <CreateDiamond /> },
      { path: 'bids/create', element: <CreateBid /> },
      { path: 'bids/monitor', element: <MonitorBids /> },
      { path: 'bids/declare-winner', element: <DeclareWinner /> },
    ],
  },
  {
    path: ROUTES.USER.ROOT,
    element: (
      <UserRoute>
        <UserLayout />
      </UserRoute>
    ),
    children: [
      { index: true, element: <Navigate to={ROUTES.USER.DASHBOARD} replace /> },
      { path: 'dashboard', element: <UserDashboard /> },
      { path: 'active-bids', element: <ActiveBids /> },
      { path: 'my-bids', element: <MyBids /> },
      { path: 'bids/:bidId', element: <BidDetail /> },
    ],
  },
  { path: '/', element: <Navigate to={ROUTES.LOGIN} replace /> },
  { path: '*', element: <Navigate to={ROUTES.LOGIN} replace /> },
]);

export const AppRouter: React.FC = () => (
  <AuthProvider>
    <RouterProvider router={router} />
  </AuthProvider>
);
