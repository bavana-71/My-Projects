import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import StudentDashboard from './StudentDashboard';
import FacultyDashboard from './FacultyDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return <div>Loading...</div>;

  const RoleDashboard = {
    student: StudentDashboard,
    faculty: FacultyDashboard,
    admin: AdminDashboard
  }[user.role] || StudentDashboard;

  return <RoleDashboard />;
};

export default Dashboard;
