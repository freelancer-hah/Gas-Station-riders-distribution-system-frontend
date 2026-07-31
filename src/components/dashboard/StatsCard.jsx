import React from 'react';

const StatsCard = ({ title, value, icon: Icon, color = 'bg-primary-500' }) => {
  return (
    <div className="card hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`${color} p-3 rounded-lg text-white`}>
          <Icon className="text-xl" />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;