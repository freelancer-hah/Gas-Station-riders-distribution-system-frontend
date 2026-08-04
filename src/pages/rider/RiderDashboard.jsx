import React, { useCallback, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, SectionTitle, StatBox, Card, Button, Field, ErrorText, SuccessText } from "../../components/UI";
import { FaCheck, FaHome, FaShoppingCart, FaCashRegister, FaReceipt, FaBox, FaUserPlus, FaSignOutAlt, FaUsers, FaSync, FaFileInvoice } from "react-icons/fa"; // <-- ADDED FaFileInvoice

export default function RiderDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerBusiness, setCustomerBusiness] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerCreditLimit, setCustomerCreditLimit] = useState("");
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState("");
  const [modalLoading, setModalLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/dashboard/rider");
      setData(res.data);
    } catch (err) {
      toast.error("Failed to load dashboard");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
    toast.info("Dashboard refreshed");
  };

  const money = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;

  const addCustomer = async () => {
    setModalError("");
    setModalSuccess("");
    if (!customerName || !customerPhone) {
      setModalError("Name and phone are required");
      toast.error("Name and phone are required");
      return;
    }
    setModalLoading(true);
    try {
      await api.post("/customers", {
        name: customerName,
        businessName: customerBusiness,
        phone: customerPhone,
        address: customerAddress,
        creditLimit: Number(customerCreditLimit || 0),
      });
      toast.success(`Customer "${customerName}" added successfully!`);
      setModalSuccess(`Customer "${customerName}" added successfully!`);
      setCustomerName("");
      setCustomerBusiness("");
      setCustomerPhone("");
      setCustomerAddress("");
      setCustomerCreditLimit("");
      load();
      setTimeout(() => {
        setModalVisible(false);
        setModalSuccess("");
      }, 2000);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to add customer";
      setModalError(msg);
      toast.error(msg);
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <Screen>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">Hi, {user?.name}</h1>
          <p className="text-gray-500">Rider Dashboard</p>
        </div>
        <div className="flex gap-2">
          <Button title="Add Customer" variant="primary" onClick={() => setModalVisible(true)} size="small" icon={<FaUserPlus />} />
          <Button title="Refresh" variant="secondary" onClick={onRefresh} loading={refreshing} size="small" icon={<FaSync />} />
        </div>
      </div>

      <SectionTitle>Today</SectionTitle>
      <div className="flex flex-wrap gap-3">
        <StatBox label="Today's Deliveries" value={data?.todaysDeliveries ?? "-"} />
        <StatBox label="Sales Summary" value={money(data?.salesSummary)} />
        <StatBox label="Payment Collection" value={money(data?.paymentCollection)} accent="#24A148" />
        <StatBox label="Expense Summary" value={money(data?.expenseSummary)} />
        <StatBox label="Remaining Inventory" value={data?.remainingInventory ?? "-"} />
      </div>

      <SectionTitle>My Assigned Inventory</SectionTitle>
      {(data?.assignedInventory || []).length === 0 && (
        <p className="text-gray-500">No inventory assigned yet. Contact admin.</p>
      )}
      {(data?.assignedInventory || []).map((item) => (
        <Card key={item._id}>
          <p className="font-bold text-gray-800">{item.cylinderSize}</p>
          <div className="flex gap-4 mt-1">
            <span>Filled: {item.filledQty}</span>
            <span>Empty: {item.emptyQty}</span>
          </div>
        </Card>
      ))}

      <SectionTitle>Actions</SectionTitle>
      <div className="space-y-2">
        <Button title="Create Sales Invoice" onClick={() => navigate("/rider/create-invoice")} icon={<FaShoppingCart />} className="w-full" />
        <Button title="Record Customer Payment" onClick={() => navigate("/rider/record-payment")} icon={<FaCashRegister />} className="w-full" />
        <Button title="Pay to Admin" onClick={() => navigate("/rider/pay-admin")} icon={<FaCashRegister />} variant="primary" className="w-full" />
        <Button title="Return Empty Cylinders" onClick={() => navigate("/rider/return-empty")} icon={<FaSync />} variant="secondary" className="w-full" />
        <Button title="Record Expense" onClick={() => navigate("/rider/expense")} icon={<FaReceipt />} className="w-full" />
        <Button title="My Customers" onClick={() => navigate("/rider/customers")} icon={<FaUsers />} className="w-full" />
        {/* NEW BUTTON */}
        <Button title="Show All Invoices (→ Customers)" onClick={() => navigate("/rider/invoices")} icon={<FaFileInvoice />} className="w-full" />
        <Button title="Log Out" variant="secondary" onClick={logout} icon={<FaSignOutAlt />} className="w-full mt-4 mb-8" />
      </div>

      {/* Add Customer Modal */}
      {modalVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Add New Customer</h3>
              <Button title="✕" variant="secondary" onClick={() => { setModalVisible(false); setModalError(""); setModalSuccess(""); }} size="small" />
            </div>
            <ErrorText>{modalError}</ErrorText>
            <SuccessText>{modalSuccess}</SuccessText>
            <Field label="Customer Name *" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Enter customer name" icon={<FaUserPlus />} />
            <Field label="Business Name (optional)" value={customerBusiness} onChange={(e) => setCustomerBusiness(e.target.value)} placeholder="Enter business name" />
            <Field label="Phone Number *" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="03xxxxxxxxx" />
            <Field label="Address (optional)" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder="Enter address" />
            <Field label="Credit Limit (optional)" value={customerCreditLimit} onChange={(e) => setCustomerCreditLimit(e.target.value)} placeholder="0" type="number" />
            <div className="flex gap-2 mt-4">
              <Button title="Cancel" variant="secondary" onClick={() => { setModalVisible(false); setModalError(""); setModalSuccess(""); }} className="flex-1" />
              <Button title="Add Customer" variant="primary" onClick={addCustomer} loading={modalLoading} icon={<FaCheck />} className="flex-1" />
            </div>
          </div>
        </div>
      )}
    </Screen>
  );
}