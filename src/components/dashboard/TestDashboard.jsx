// src/components/dashboard/TestDashboard.jsx
import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../../api/dashboard';

const TestDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Testing API call...');
        const response = await dashboardAPI.getRider();
        console.log('API Response:', response);
        setData(response.data);
      } catch (err) {
        console.error('API Error:', err);
        setError(err.message);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Test Dashboard</h1>
      {error && (
        <div className="mt-4 p-4 bg-red-100 text-red-700 rounded">
          Error: {error}
        </div>
      )}
      {data && (
        <pre className="mt-4 p-4 bg-gray-100 rounded overflow-auto">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
};

export default TestDashboard;