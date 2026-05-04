import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';

const DonorLayout = () => {
  const links = [
    { label: 'Profile Overview', path: '/donor' },
    { label: 'Live Notifications', path: '/donor/notifications' },
    { label: 'Donation History', path: '/donor/history' },
  ];
  return <DashboardLayout links={links}><Outlet /></DashboardLayout>;
};

export default DonorLayout;
