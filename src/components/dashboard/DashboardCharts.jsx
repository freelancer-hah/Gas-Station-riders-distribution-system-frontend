import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const DashboardCharts = ({ type, data, title }) => {
  if (type === 'inventory') {
    const chartData = {
      labels: data.map(item => item.size),
      datasets: [
        {
          label: 'Filled',
          data: data.map(item => item.filled),
          backgroundColor: 'rgba(16, 185, 129, 0.7)',
          borderColor: 'rgb(16, 185, 129)',
          borderWidth: 1,
        },
        {
          label: 'Empty',
          data: data.map(item => item.empty),
          backgroundColor: 'rgba(239, 68, 68, 0.7)',
          borderColor: 'rgb(239, 68, 68)',
          borderWidth: 1,
        },
      ],
    };

    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <Bar
          data={chartData}
          options={{
            responsive: true,
            plugins: {
              legend: {
                position: 'top',
              },
            },
            scales: {
              y: {
                beginAtZero: true,
              },
            },
          }}
        />
      </div>
    );
  }

  if (type === 'monthly') {
    const chartData = {
      labels: ['Revenue'],
      datasets: [
        {
          label: 'Monthly Revenue',
          data: [data.monthlyRevenue || 0],
          backgroundColor: ['rgba(59, 130, 246, 0.7)'],
          borderColor: ['rgb(59, 130, 246)'],
          borderWidth: 1,
        },
      ],
    };

    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center">
          <Doughnut
            data={chartData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom',
                },
              },
            }}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default DashboardCharts;