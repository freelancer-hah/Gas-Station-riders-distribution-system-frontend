import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import {
  Screen,
  Card,
  Button,
  SectionTitle,
  StatBox,
  ErrorText,
  LoadingSpinner,
} from "../../components/UI";
import { FaChartBar, FaMoneyBill, FaUsers, FaBox, FaFileExport, FaTrophy, FaSync } from "react-icons/fa";

export default function Reports() {
  const [reports, setReports] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/reports/summary");
      setReports(res.data);
    } catch (err) {
      setError("Failed to load reports");
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
    toast.info("Reports refreshed");
  };

  const generateReport = async (type) => {
    setGenerating(true);
    setError("");
    try {
      const res = await api.get(`/reports/export/${type}`);
      const data = res.data;
      let csv = "";
      if (Array.isArray(data) && data.length > 0) {
        csv = Object.keys(data[0]).join(",") + "\n";
        csv += data
          .map((row) =>
            Object.values(row)
              .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
              .join(",")
          )
          .join("\n");
      } else {
        csv = JSON.stringify(data, null, 2);
      }
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `report_${type}_${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`${type} report exported successfully`);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to export report";
      setError(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const money = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;

  if (loading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaChartBar />}>Overview</SectionTitle>
        <Button
          title="Refresh"
          variant="secondary"
          onClick={onRefresh}
          loading={refreshing}
          size="small"
          icon={<FaSync />}
        />
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-4">
        <StatBox label="Total Riders" value={reports.totalRiders} icon={<FaUsers />} />
        <StatBox label="Total Customers" value={reports.totalCustomers} />
        <StatBox label="Total Suppliers" value={reports.totalSuppliers} />
        <StatBox label="Total Invoices" value={reports.totalInvoices} />
      </div>

      <SectionTitle icon={<FaMoneyBill />}>Financial Summary</SectionTitle>
      <div className="flex flex-wrap gap-4">
        <StatBox label="Total Revenue" value={money(reports.totalRevenue)} accent="#10B981" />
        <StatBox label="Total Expenses" value={money(reports.totalExpenses)} accent="#EF4444" />
        <StatBox label="Customer Outstanding" value={money(reports.customerOutstanding)} accent="#EF4444" />
        <StatBox label="Supplier Outstanding" value={money(reports.supplierOutstanding)} accent="#EF4444" />
      </div>

      <SectionTitle icon={<FaFileExport />}>Export Reports</SectionTitle>
      <Card>
        <Button
          title="Generate Sales Report"
          onClick={() => generateReport("sales")}
          loading={generating}
          icon={<FaFileExport />}
          className="w-full mb-2"
        />
        <Button
          title="Generate Expense Report"
          onClick={() => generateReport("expenses")}
          loading={generating}
          icon={<FaFileExport />}
          variant="secondary"
          className="w-full mb-2"
        />
        <Button
          title="Generate Outstanding Report"
          onClick={() => generateReport("outstanding")}
          loading={generating}
          icon={<FaFileExport />}
          variant="secondary"
          className="w-full"
        />
      </Card>

      <SectionTitle icon={<FaTrophy />}>Top Performers</SectionTitle>
      <Card>
        <p className="font-bold text-gray-800">Top Rider (Sales)</p>
        <p className="text-gray-500">
          {reports.topRider?.name || "N/A"} - {money(reports.topRider?.sales || 0)}
        </p>
        <hr className="my-2" />
        <p className="font-bold text-gray-800">Top Customer</p>
        <p className="text-gray-500">
          {reports.topCustomer?.name || "N/A"} - {money(reports.topCustomer?.totalPurchases || 0)}
        </p>
      </Card>
    </Screen>
  );
}