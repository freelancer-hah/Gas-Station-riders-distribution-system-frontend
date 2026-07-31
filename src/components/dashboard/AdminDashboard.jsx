import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../../api/dashboard';
import StatsCard from './StatsCard';
import DashboardCharts from './DashboardCharts';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  FaMoneyBillWave,
  FaUsers,
  FaBoxes,
  FaTruck,
  FaChartLine,
  FaExclamationTriangle,
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardAPI.getAdmin();
      setData(response.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!data) return <div>No data available</div>;

  const stats = [
    {
      title: "Today's Sales",
      value: `Rs. ${data.todaysSales?.toLocaleString() || 0}`,
      icon: FaMoneyBillWave,
      color: 'bg-green-500',
    },
    {
      title: "Today's Collection",
      value: `Rs. ${data.todaysCollection?.toLocaleString() || 0}`,
      icon: FaMoneyBillWave,
      color: 'bg-blue-500',
    },
    {
      title: 'Customer Outstanding',
      value: `Rs. ${data.customerOutstanding?.toLocaleString() || 0}`,
      icon: FaUsers,
      color: 'bg-orange-500',
    },
    {
      title: 'Supplier Outstanding',
      value: `Rs. ${data.supplierOutstanding?.toLocaleString() || 0}`,
      icon: FaTruck,
      color: 'bg-red-500',
    },
    {
      title: 'Active Riders',
      value: data.activeRiders || 0,
      icon: FaUsers,
      color: 'bg-purple-500',
    },
    {
      title: 'Pending Payments',
      value: data.pendingPayments || 0,
      icon: FaExclamationTriangle,
      color: 'bg-yellow-500',
    },
  ];

  const inventoryData = data.inventory?.map(item => ({
    size: item.cylinderSize,
    filled: item.filledQty,
    empty: item.emptyQty,
    total: item.filledQty + item.emptyQty,
  })) || [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardCharts 
          type="inventory" 
          data={inventoryData}
          title="Inventory Overview"
        />
        <DashboardCharts 
          type="monthly" 
          data={{ monthlyRevenue: data.monthlyRevenue }}
          title="Monthly Revenue"
        />
      </div>
    </div>
  );
};

export default AdminDashboard;