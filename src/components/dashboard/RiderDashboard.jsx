import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../../api/dashboard';
import { FaBoxes, FaTruck, FaMoneyBillWave, FaChartLine, FaExclamationTriangle } from 'react-icons/fa';
import toast from 'react-hot-toast';

const RiderDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching rider dashboard...');
      
      const response = await dashboardAPI.getRider();
      console.log('Dashboard data:', response.data);
      setData(response.data);
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || 'Failed to load data');
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Rider Dashboard</h1>
        <div className="card border-red-200 bg-red-50">
          <div className="flex items-center gap-3">
            <FaExclamationTriangle className="text-red-500 text-2xl" />
            <div>
              <p className="font-medium text-red-800">Error loading dashboard</p>
              <p className="text-sm text-red-600">{error}</p>
              <button 
                onClick={fetchDashboardData}
                className="mt-2 btn-primary text-sm"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If no data
  if (!data) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Rider Dashboard</h1>
        <div className="card">
          <p className="text-gray-500">No data available</p>
        </div>
      </div>
    );
  }

  // Stats Cards
  const stats = [
    {
      title: 'Remaining Inventory',
      value: data.remainingInventory || 0,
      icon: FaBoxes,
      color: 'bg-blue-500',
    },
    {
      title: "Today's Deliveries",
      value: data.todaysDeliveries || 0,
      icon: FaTruck,
      color: 'bg-green-500',
    },
    {
      title: "Today's Sales",
      value: `Rs. ${(data.salesSummary || 0).toLocaleString()}`,
      icon: FaMoneyBillWave,
      color: 'bg-purple-500',
    },
    {
      title: "Today's Collection",
      value: `Rs. ${(data.paymentCollection || 0).toLocaleString()}`,
      icon: FaChartLine,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Rider Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="card hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg text-white`}>
                <stat.icon className="text-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Inventory and Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">My Inventory</h3>
          {data.assignedInventory && data.assignedInventory.length > 0 ? (
            <div className="space-y-3">
              {data.assignedInventory.map((item) => (
                <div key={item._id} className="flex justify-between items-center py-2 border-b border-gray-100">
                  <div>
                    <span className="font-medium">{item.cylinderSize}</span>
                    <p className="text-sm text-gray-500">
                      Filled: {item.filledQty || 0} | Empty: {item.emptyQty || 0}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-primary-600">
                    Total: {(item.filledQty || 0) + (item.emptyQty || 0)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No inventory assigned</p>
          )}
        </div>

        {/* Summary */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Today's Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Sales</span>
              <span className="font-medium">Rs. {(data.salesSummary || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Collection</span>
              <span className="font-medium text-green-600">Rs. {(data.paymentCollection || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Expenses</span>
              <span className="font-medium text-red-600">Rs. {(data.expenseSummary || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="font-semibold">Net Cash</span>
              <span className={`font-bold ${((data.paymentCollection || 0) - (data.expenseSummary || 0)) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                Rs. {((data.paymentCollection || 0) - (data.expenseSummary || 0)).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button 
          onClick={() => window.location.href = '/invoices/new'}
          className="card hover:shadow-md transition-shadow cursor-pointer text-center"
        >
          <div className="text-2xl mb-2">📄</div>
          <p className="font-medium text-sm">New Invoice</p>
        </button>
        <button 
          onClick={() => window.location.href = '/customers/new'}
          className="card hover:shadow-md transition-shadow cursor-pointer text-center"
        >
          <div className="text-2xl mb-2">👤</div>
          <p className="font-medium text-sm">Add Customer</p>
        </button>
        <button 
          onClick={() => window.location.href = '/payments/new'}
          className="card hover:shadow-md transition-shadow cursor-pointer text-center"
        >
          <div className="text-2xl mb-2">💰</div>
          <p className="font-medium text-sm">Record Payment</p>
        </button>
        <button 
          onClick={() => window.location.href = '/expenses/new'}
          className="card hover:shadow-md transition-shadow cursor-pointer text-center"
        >
          <div className="text-2xl mb-2">💳</div>
          <p className="font-medium text-sm">Add Expense</p>
        </button>
      </div>
    </div>
  );
};

export default RiderDashboard;