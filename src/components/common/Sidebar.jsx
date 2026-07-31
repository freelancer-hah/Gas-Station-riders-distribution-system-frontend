import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/inventory', label: 'Admin Inventory' },
    { to: '/admin/riders', label: 'Manage Riders' },
    { to: '/admin/sell-to-rider', label: 'Sell to Rider' },
    { to: '/admin/receive-empty', label: 'Receive Empty' },
    { to: '/admin/rider-ledger', label: 'Rider Ledger' },
    { to: '/admin/overall-inventory', label: 'Overall Inventory' },
    { to: '/admin/outstanding', label: 'Outstanding Report' },
  ];

  const riderLinks = [
    { to: '/rider/dashboard', label: 'Dashboard' },
    { to: '/rider/customers', label: 'Customers' },
    { to: '/rider/invoice-create', label: 'Create Invoice' },
    { to: '/rider/my-inventory', label: 'My Inventory' },
    { to: '/rider/return-empty', label: 'Return Empty' },
    { to: '/rider/my-ledger', label: 'My Ledger' },
    { to: '/rider/pay-admin', label: 'Pay Admin' },
  ];

  const links = user?.role === 'admin' ? adminLinks : riderLinks;

  return (
    <div className="w-64 h-screen bg-gray-800 text-white fixed left-0 top-0 overflow-y-auto p-4">
      <h2 className="text-xl font-bold mb-6">Gas Cylinder</h2>
      <ul>
        {links.map((link) => (
          <li key={link.to} className="mb-2">
            <Link
              to={link.to}
              className={`block p-2 rounded hover:bg-gray-700 ${
                isActive(link.to) ? 'bg-blue-600' : ''
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;