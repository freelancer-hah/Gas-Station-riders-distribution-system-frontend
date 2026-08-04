import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Auth
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import PendingVerification from "./pages/PendingVerification";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminInventory from "./pages/admin/AdminInventory";
import AdminPaymentCollection from "./pages/admin/AdminPaymentCollection";
import AdminRecordPayment from "./pages/admin/AdminRecordPayment";
import AdminSaleInvoice from "./pages/admin/AdminSaleInvoice";
import AdminSalesReport from "./pages/admin/AdminSalesReport";
import ReceiveEmpty from "./pages/admin/ReceiveEmpty";
import RiderDetail from "./pages/admin/RiderDetail";
import RiderLedger from "./pages/admin/RiderLedger";
import RidersSummary from "./pages/admin/RidersSummary";
import SellToRider from "./pages/admin/SellToRider";
import VerifyRiders from "./pages/admin/VerifyRiders";
import Reports from "./pages/admin/Reports";

// Rider
import RiderDashboard from "./pages/rider/RiderDashboard";
import CreateInvoice from "./pages/rider/CreateInvoice";
import InvoiceDetail from "./pages/rider/InvoiceDetail";
import RecordPayment from "./pages/rider/RecordPayment";
import Expense from "./pages/rider/Expense";
import RiderCustomers from "./pages/rider/RiderCustomers";
import RiderInventory from "./pages/rider/RiderInventory";
import PayAdmin from "./pages/rider/PayAdmin";
import ReturnEmpty from "./pages/rider/ReturnEmpty";



import AdminSaleInvoices from "./pages/Admin/AdminSaleInvoices";
import RiderInvoices from "./pages/Rider/RiderInvoices";




// Shared
import CustomerLedger from "./pages/shared/CustomerLedger";

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  // Admin routes
  if (user.role === "admin") {
    return (
      <Routes>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="/admin/inventory" element={<AdminInventory />} />
        <Route path="/admin/payment-collection" element={<AdminPaymentCollection />} />
        <Route path="/admin/record-payment" element={<AdminRecordPayment />} />
        <Route path="/admin/sale-invoice/:invoiceId?" element={<AdminSaleInvoice />} />
        <Route path="/admin/sales-report" element={<AdminSalesReport />} />
        <Route path="/admin/receive-empty" element={<ReceiveEmpty />} />
        <Route path="/admin/rider-detail/:riderId" element={<RiderDetail />} />
        <Route path="/admin/rider-ledger/:riderId" element={<RiderLedger />} />
        <Route path="/admin/riders-summary" element={<RidersSummary />} />
        <Route path="/admin/sell-to-rider" element={<SellToRider />} />
        <Route path="/admin/verify" element={<VerifyRiders />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/shared/customer-ledger/:customerId" element={<CustomerLedger />} />
        <Route path="admin/sale-invoices" element={<AdminSaleInvoices />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    );
  }

  // Rider pending verification
  if (user.role === "rider" && !user.isActive) {
    return (
      <Routes>
        <Route path="/" element={<PendingVerification />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    );
  }

  // Active rider routes
  return (
    <Routes>
      <Route path="/" element={<RiderDashboard />} />
      <Route path="/rider/create-invoice" element={<CreateInvoice />} />
      <Route path="/rider/invoice-detail/:invoiceId" element={<InvoiceDetail />} />
      <Route path="/rider/record-payment" element={<RecordPayment />} />
      <Route path="/rider/expense" element={<Expense />} />
      <Route path="/rider/customers" element={<RiderCustomers />} />
      <Route path="/rider/inventory" element={<RiderInventory />} />
      <Route path="/rider/pay-admin" element={<PayAdmin />} />
      <Route path="/rider/return-empty" element={<ReturnEmpty />} />
      <Route path="rider/invoices" element={<RiderInvoices />} />
      <Route path="/shared/customer-ledger/:customerId" element={<CustomerLedger />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;