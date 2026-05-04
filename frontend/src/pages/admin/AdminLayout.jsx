import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';

const AdminLayout = () => {
  const links = [
    { label: 'Manage Users', path: '/admin' },
    { label: 'System Requests', path: '/admin/requests' },
    { label: 'Activity Logs', path: '/admin/logs' },
  ];
  return <DashboardLayout links={links}><Outlet /></DashboardLayout>;
};

export default AdminLayout;
