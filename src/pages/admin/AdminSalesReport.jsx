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
  LoadingSpinner,
} from "../../components/UI";
import { FaChartBar, FaFilter, FaCalendar, FaList, FaShoppingCart, FaSync } from "react-icons/fa";

export default function AdminSalesReport() {
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      let url = "/admin/sales-report";
      const params = [];
      if (fromDate) params.push(`from=${fromDate}`);
      if (toDate) params.push(`to=${toDate}`);
      if (params.length > 0) url += `?${params.join("&")}`;
      const res = await api.get(url);
      setSales(res.data.sales || []);
      setSummary(res.data.summary);
      setError("");
    } catch (err) {
      setError("Failed to load sales report");
      toast.error("Failed to load sales report");
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.info("Sales report refreshed");
  };

  const applyFilter = () => {
    setShowFilter(false);
    loadData();
    toast.success("Filter applied");
  };

  const resetFilter = () => {
    setFromDate("");
    setToDate("");
    setShowFilter(false);
    toast.info("Filter reset");
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const formatDate = (date) => new Date(date).toLocaleDateString();

  if (loading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaChartBar />}>Sales Report</SectionTitle>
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
              <p className="text-xs text-gray-500">Total Sales</p>
              <p className="font-bold text-indigo-600 text-xl">{formatMoney(summary.totalAmount)}</p>
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-500">Total Transactions</p>
              <p className="font-bold text-gray-800 text-xl">{summary.totalTransactions || 0}</p>
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-500">Total Cylinders</p>
              <p className="font-bold text-gray-800 text-xl">{summary.totalCylinders || 0}</p>
            </div>
          </div>
          {(fromDate || toDate) && (
            <p className="text-xs text-gray-500 mt-2">
              Filtered: {fromDate || "Start"} to {toDate || "End"}
            </p>
          )}
        </Card>
      )}
      <SectionTitle icon={<FaList />}>Transactions</SectionTitle>
      {sales.length === 0 ? (
        <Card>
          <div className="text-center py-8 text-gray-500">No sales transactions found</div>
        </Card>
      ) : (
        sales.map((item, index) => (
          <Card key={item._id || index}>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{item.cylinderSize || "N/A"}</p>
                <p className="text-sm text-gray-500">
                  {item.rider?.name || "Rider"} × {item.filledQty || 0}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-indigo-600">{formatMoney(item.totalAmount || 0)}</p>
                <p className="text-xs text-gray-500">{formatDate(item.createdAt || item.transactionDate)}</p>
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
            <h3 className="text-xl font-bold text-gray-800 mb-4">Filter by Date</h3>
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