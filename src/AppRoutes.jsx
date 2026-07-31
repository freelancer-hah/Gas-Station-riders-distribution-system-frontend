import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Auth Components
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/common/Layout';

// Dashboard Components
import AdminDashboard from './components/dashboard/AdminDashboard';
import RiderDashboard from './components/dashboard/RiderDashboard';
// Add this import
import TestDashboard from './components/dashboard/TestDashboard';

// Add this route temporarily

// Customer Components
import CustomerList from './components/customers/CustomerList';
import CustomerForm from './components/customers/CustomerForm';
import CustomerDetail from './components/customers/CustomerDetail';

// Supplier Components
import SupplierList from './components/suppliers/SupplierList';
import SupplierForm from './components/suppliers/SupplierForm';
import SupplierDetail from './components/suppliers/SupplierDetail';

// Inventory Components
import InventoryList from './components/inventory/InventoryList';

// Invoice Components
import InvoiceList from './components/invoices/InvoiceList';
import InvoiceForm from './components/invoices/InvoiceForm';
import InvoiceDetail from './components/invoices/InvoiceDetail';

// Refill Components
import RefillList from './components/refills/RefillList';
import RefillForm from './components/refills/RefillForm';

// Payment Components
import PaymentList from './components/payments/PaymentList';
import PaymentForm from './components/payments/PaymentForm';

// Expense Components
import ExpenseList from './components/expenses/ExpenseList';
import ExpenseForm from './components/expenses/ExpenseForm';

// Rider Components
import RiderList from './components/riders/RiderList';
import RiderDetail from './components/riders/RiderDetail';

// Report Components
import Reports from './components/reports/Reports';

// My Inventory (Rider only)
const MyInventory = () => (
  <div className="p-6">
    <h1 className="text-3xl font-bold text-gray-900">My Inventory</h1>
    <p className="text-gray-600 mt-2">Your assigned inventory will appear here</p>
  </div>
);

function AppRoutes() {
  const { user } = useAuth();

  const getDashboardComponent = () => {
    if (user?.role === 'admin') return <AdminDashboard />;
    if (user?.role === 'rider') return <RiderDashboard />;
    return <Navigate to="/login" />;
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={getDashboardComponent()} />
          
          {/* Customer Routes */}
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/new" element={<CustomerForm />} />
          <Route path="/customers/:id" element={<CustomerDetail />} />
          <Route path="/customers/:id/edit" element={<CustomerForm isEditing />} />
          
          {/* Supplier Routes */}
          <Route path="/suppliers" element={<SupplierList />} />
          <Route path="/suppliers/new" element={<SupplierForm />} />
          <Route path="/suppliers/:id" element={<SupplierDetail />} />
          <Route path="/suppliers/:id/edit" element={<SupplierForm isEditing />} />
          
          {/* Invoice Routes */}
          <Route path="/invoices" element={<InvoiceList />} />
          <Route path="/invoices/new" element={<InvoiceForm />} />
          <Route path="/invoices/:id" element={<InvoiceDetail />} />
          
          {/* Refill Routes */}
          <Route path="/refills" element={<RefillList />} />
          <Route path="/refills/new" element={<RefillForm />} />
          
          {/* Payment Routes */}
          <Route path="/payments" element={<PaymentList />} />
          <Route path="/payments/new" element={<PaymentForm />} />
          
          {/* Expense Routes */}
          <Route path="/expenses" element={<ExpenseList />} />
          <Route path="/expenses/new" element={<ExpenseForm />} />
          
          {/* Admin Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/inventory" element={<InventoryList />} />
            <Route path="/riders" element={<RiderList />} />
            <Route path="/riders/:id" element={<RiderDetail />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
          
          {/* Rider Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={['rider']} />}>
            <Route path="/my-inventory" element={<MyInventory />} />
          </Route>

          {/* Default */}
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/test" element={<TestDashboard />} />

        </Route>
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default AppRoutes;