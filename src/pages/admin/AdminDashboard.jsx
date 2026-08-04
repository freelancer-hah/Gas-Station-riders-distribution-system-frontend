import React, { useCallback, useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../api/client";
import {
  Screen,
  SectionTitle,
  StatBox,
  Button,
  Card,
  Badge,
  ErrorText,
  LoadingSpinner,
} from "../../components/UI";
import {
  FaCashRegister,
  FaChartBar,
  FaUsers,
  FaCube,
  FaShoppingCart,
  FaSync,
  FaFileAlt,
  FaSignOutAlt,
  FaUserPlus,
  FaFileInvoice, // <-- ADDED
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/dashboard/admin");
      setData(res.data);
    } catch (err) {
      console.error("Error loading dashboard:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
  };

  const money = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;

  if (loading) {
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );
  }

  const summary = data?.summary || {};
  const riderStatsData = data?.riderStats || [];

  return (
    <Screen>
      <div className="flex flex-wrap justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            Welcome, {user?.name}
          </h1>
          <p className="text-gray-500">Admin Dashboard</p>
        </div>
        <Button
          title="Refresh"
          variant="secondary"
          onClick={onRefresh}
          loading={refreshing}
          size="small"
          icon={<FaSync />}
        />
      </div>

      {/* ===== TODAY SECTION - RIDER BASED ===== */}
      <SectionTitle icon={<FaCashRegister />}>Today</SectionTitle>
      <div className="flex flex-wrap gap-4">
        <StatBox 
          label="Today's Sales (to Riders)" 
          value={money(summary?.todaysSales)} 
        />
        <StatBox 
          label="Today's Collection (from Riders)" 
          value={money(summary?.todaysCollection)} 
        />
        <StatBox 
          label="Riders Daily Expenses" 
          value={money(summary?.dailyExpenses)} 
        />
      </div>

      {/* ===== OVERVIEW SECTION - RIDER BASED ===== */}
      <SectionTitle icon={<FaChartBar />}>Overview</SectionTitle>
      <div className="flex flex-wrap gap-4">
        <StatBox label="Total Riders" value={summary?.totalRiders ?? "-"} />
        <StatBox 
          label="Monthly Revenue (from Riders)" 
          value={money(summary?.monthlyRevenue)} 
          accent="#10B981" 
        />
        <StatBox 
          label="Total Riders Outstanding" 
          value={money(summary?.totalOutstanding)} 
          accent="#EF4444" 
        />
        <StatBox 
          label="Total Rider Cylinders" 
          value={summary?.totalCylinders ?? "-"} 
        />
      </div>

      {/* ===== RIDER-WISE TODAY PERFORMANCE ===== */}
      <SectionTitle icon={<FaUsers />}>Today's Rider Performance</SectionTitle>
      
      {riderStatsData.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center">No riders found</p>
        </Card>
      ) : (
        riderStatsData.map((item, index) => (
          <Card
            key={item.rider.id}
            onClick={() => navigate(`/admin/rider-detail/${item.rider.id}`)}
            hoverable
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">
                  #{index + 1} {item.rider.name}
                </p>
                <p className="text-sm text-gray-500">{item.rider.phone}</p>
              </div>
              <div className="text-right">
                <p className={`font-bold ${item.today?.sales > 0 ? "text-indigo-600" : "text-gray-400"}`}>
                  {money(item.today?.sales || 0)}
                </p>
                <p className="text-xs text-gray-500">Admin Sold</p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-gray-200 text-center">
              <div>
                <span className="font-bold text-emerald-600">{money(item.today?.collection || 0)}</span>
                <p className="text-xs text-gray-500">Paid to Admin</p>
              </div>
              <div>
                <span className="font-bold text-red-600">{money(item.today?.expenses || 0)}</span>
                <p className="text-xs text-gray-500">Expenses</p>
              </div>
              <div>
                <span className="font-bold text-indigo-600">{money(item.monthlyRevenue || 0)}</span>
                <p className="text-xs text-gray-500">Monthly Revenue</p>
              </div>
              {/*<div>
                <span className="font-bold text-gray-800">{item.inventory?.totalCylinders || 0}</span>
                <p className="text-xs text-gray-500">Inventory</p>
              </div>*/}
            </div>

            {/* Inventory badges */}
            <div className="flex flex-wrap gap-1 mt-2">
              {item.inventory?.items?.map((inv) => (
                <Badge
                  key={inv._id}
                  variant={inv.filledQty > 0 ? "primary" : "gray"}
                >
                  {inv.cylinderSize} {inv.filledQty > 0 ? `(${inv.filledQty})` : ""}
                </Badge>
              ))}
              {item.inventory?.items?.length === 0 && (
                <Badge variant="gray">No inventory</Badge>
              )}
            </div>
          </Card>
        ))
      )}

      {/* ===== RIDER MANAGEMENT ===== */}
      <SectionTitle icon={<FaUsers />}>Rider Management</SectionTitle>
      <div className="space-y-3">
        <Button
          title="View Riders Summary"
          onClick={() => navigate("/admin/riders-summary")}
          icon={<FaUsers />}
          className="w-full"
        />
        <Button
          title="Sell Cylinders to Rider"
          onClick={() => navigate("/admin/sell-to-rider")}
          icon={<FaShoppingCart />}
          className="w-full"
        />
        <Button
          title="Receive Empty Cylinders"
          onClick={() => navigate("/admin/receive-empty")}
          icon={<FaSync />}
          className="w-full"
        />
        <Button
          title="Record Rider Payment"
          onClick={() => navigate("/admin/record-payment")}
          icon={<FaCashRegister />}
          className="w-full"
        />
        {/* NEW BUTTON */}
        <Button
          title="Show All Sale Invoices (Admin → Riders)"
          onClick={() => navigate("/admin/sale-invoices")}
          icon={<FaFileInvoice />}
          className="w-full"
        />
      </div>

      {/* ===== REPORTS & LEDGERS ===== */}
      <SectionTitle icon={<FaFileAlt />}>Reports & Ledgers</SectionTitle>
      <div className="space-y-3">
        <Button
          title="Sales Report"
          onClick={() => navigate("/admin/sales-report")}
          icon={<FaFileAlt />}
          className="w-full"
        />
       {/*} <Button
          title="Payment Collection"
          onClick={() => navigate("/admin/payment-collection")}
          icon={<FaCashRegister />}
          className="w-full"
        />*/}
      </div>

      {/* ===== MANAGE ===== */}
      <SectionTitle icon={<FaUserPlus />}>Manage</SectionTitle>
      <div className="space-y-3">
        <Button
          title="Verify Riders"
          onClick={() => navigate("/admin/verify")}
          icon={<FaUserPlus />}
          className="w-full"
        />
        {/*<Button
          title="Reports"
          onClick={() => navigate("/admin/reports")}
          icon={<FaFileAlt />}
          className="w-full"
        />*/}
        <Button
          title="Log Out"
          variant="secondary"
          onClick={logout}
          icon={<FaSignOutAlt />}
          className="w-full mt-4 mb-8"
        />
      </div>
    </Screen>
  );
}