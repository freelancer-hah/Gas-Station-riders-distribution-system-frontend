import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FaHome,
  FaUsers,
  FaTruck,
  FaBoxes,
  FaFileInvoice,
  FaCreditCard,
  FaMoneyBillWave,
  FaUserCog,
  FaChartBar,
  FaGasPump,
} from 'react-icons/fa';

const Sidebar = ({ user }) => {
  const isAdmin = user?.role === 'admin';
  const isRider = user?.role === 'rider';

  const adminLinks = [
    { to: '/dashboard', icon: FaHome, label: 'Dashboard' },
    { to: '/customers', icon: FaUsers, label: 'Customers' },
    { to: '/suppliers', icon: FaTruck, label: 'Suppliers' },
    { to: '/inventory', icon: FaBoxes, label: 'Inventory' },
    { to: '/refills', icon: FaGasPump, label: 'Plant Refills' },
    { to: '/invoices', icon: FaFileInvoice, label: 'Invoices' },
    { to: '/payments', icon: FaCreditCard, label: 'Payments' },
    { to: '/expenses', icon: FaMoneyBillWave, label: 'Expenses' },
    { to: '/riders', icon: FaUserCog, label: 'Riders' },
    { to: '/reports', icon: FaChartBar, label: 'Reports' },
  ];

  const riderLinks = [
    { to: '/dashboard', icon: FaHome, label: 'Dashboard' },
    { to: '/customers', icon: FaUsers, label: 'Customers' },
    { to: '/suppliers', icon: FaTruck, label: 'Suppliers' },
    { to: '/my-inventory', icon: FaBoxes, label: 'My Inventory' },
    { to: '/refills', icon: FaGasPump, label: 'Plant Refills' },
    { to: '/invoices', icon: FaFileInvoice, label: 'Invoices' },
    { to: '/payments', icon: FaCreditCard, label: 'Payments' },
    { to: '/expenses', icon: FaMoneyBillWave, label: 'Expenses' },
  ];

  const links = isAdmin ? adminLinks : isRider ? riderLinks : [];

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 overflow-y-auto">
      <nav className="p-4 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <link.icon className="text-lg" />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;