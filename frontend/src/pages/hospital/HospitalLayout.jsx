import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';

const HospitalLayout = () => {
  const links = [
    { label: 'Donor Search', path: '/hospital' },
    { label: 'Plasma Requests', path: '/hospital/requests' },
  ];
  return <DashboardLayout links={links}><Outlet /></DashboardLayout>;
};

export default HospitalLayout;
