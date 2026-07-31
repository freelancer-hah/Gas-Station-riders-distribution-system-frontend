import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import {
  Screen,
  Card,
  SectionTitle,
  StatBox,
  ErrorText,
  Button,
  Field,
  Badge,
  LoadingSpinner,
} from "../../components/UI";
import { FaCashRegister, FaFilter, FaTimes, FaMoneyBill, FaBuilding, FaPhone, FaFileAlt, FaList, FaSync, FaCalendar } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function AdminPaymentCollection() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedRider, setSelectedRider] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      let url = "/admin/payment-collection";
      const params = [];
      if (fromDate) params.push(`from=${fromDate}`);
      if (toDate) params.push(`to=${toDate}`);
      if (selectedRider) params.push(`riderId=${selectedRider}`);
      if (params.length > 0) url += `?${params.join("&")}`;
      const res = await api.get(url);
      setPayments(res.data.payments || []);
      setSummary(res.data.summary);
      setError("");
    } catch (err) {
      setError("Failed to load payment collection");
      toast.error("Failed to load payment collection");
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, selectedRider]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.info("Payments refreshed");
  };

  const applyFilter = () => {
    setShowFilter(false);
    loadData();
    toast.success("Filter applied");
  };

  const resetFilter = () => {
    setFromDate("");
    setToDate("");
    setSelectedRider("");
    setShowFilter(false);
    toast.info("Filter reset");
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const formatDate = (date) => new Date(date).toLocaleDateString();

  const getMethodIcon = (method) => {
    switch (method) {
      case "cash":
        return <FaMoneyBill />;
      case "bank_transfer":
        return <FaBuilding />;
      case "jazzcash":
        return <FaPhone />;
      case "easypaisa":
        return <FaPhone />;
      case "cheque":
        return <FaFileAlt />;
      default:
        return <FaMoneyBill />;
    }
  };

  if (loading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaCashRegister />}>Payment Collection</SectionTitle>
        <div className="flex gap-2">
          <Button
            title="Filter"
            variant="secondary"
            onClick={() => setShowFilter(true)}
            size="small"
            icon={<FaFilter />}
          />
          <Button
            title="Refresh"
            variant="secondary"
            onClick={onRefresh}
            loading={refreshing}
            size="small"
            icon={<FaSync />}
          />
        </div>
      </div>
      <ErrorText>{error}</ErrorText>
      {summary && (
        <Card>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1">
              <p className="text-xs text-gray-500">Total Collection</p>
              <p className="font-bold text-emerald-600 text-xl">{formatMoney(summary.totalAmount)}</p>
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-500">Total Payments</p>
              <p className="font-bold text-gray-800 text-xl">{summary.totalPayments || 0}</p>
            </div>
          </div>
          {(fromDate || toDate) && (
            <p className="text-xs text-gray-500 mt-2">
              Filtered: {fromDate || "Start"} to {toDate || "End"}
            </p>
          )}
        </Card>
      )}

      <SectionTitle icon={<FaList />}>Payments</SectionTitle>
      {payments.length === 0 ? (
        <Card>
          <div className="text-center py-8 text-gray-500">No payments found</div>
        </Card>
      ) : (
        payments.map((item, index) => (
          <Card key={item._id || index}>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-indigo-600 text-lg">{getMethodIcon(item.method)}</span>
                <div>
                  <p className="font-bold text-gray-800">{item.rider?.name || "Rider"}</p>
                  <p className="text-xs text-gray-500">{item.method?.replace("_", " ") || "cash"}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-emerald-600">{formatMoney(item.amount || 0)}</p>
                <p className="text-xs text-gray-500">{formatDate(item.createdAt || item.paymentDate)}</p>
              </div>
            </div>
            {item.notes && <p className="text-xs text-gray-500 mt-1">📝 {item.notes}</p>}
          </Card>
        ))
      )}

      {/* Filter Modal */}
      {showFilter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Filter Payments</h3>
            <Field
              label="From Date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              placeholder="YYYY-MM-DD"
              icon={<FaCalendar />}
            />
            <Field
              label="To Date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              placeholder="YYYY-MM-DD"
              icon={<FaCalendar />}
            />
            <div className="flex gap-2 mt-4">
              <Button title="Reset" variant="secondary" onClick={resetFilter} className="flex-1" />
              <Button title="Apply" variant="primary" onClick={applyFilter} className="flex-1" />
              <Button title="Close" variant="secondary" onClick={() => setShowFilter(false)} className="flex-1" />
            </div>
          </div>
        </div>
      )}
    </Screen>
  );
}