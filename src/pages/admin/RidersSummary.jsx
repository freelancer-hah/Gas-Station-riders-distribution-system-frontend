import React, { useCallback, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify";
import {
  Screen,
  Card,
  SectionTitle,
  StatBox,
  ErrorText,
  Badge,
  Button,
  LoadingSpinner,
} from "../../components/UI";
import { FaUsers, FaList, FaFilePdf, FaEye, FaSync } from "react-icons/fa";

export default function RidersSummary() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const res = await api.get("/admin/riders-summary");
      setData(res.data);
      setError("");
    } catch (err) {
      setError("Failed to load riders summary");
      toast.error("Failed to load riders summary");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.info("Summary refreshed");
  };

  const exportLedger = async (riderId, riderName) => {
    setExporting(true);
    try {
      const response = await api.get(`/admin/export-rider-ledger/${riderId}`, {
        responseType: "blob",
      });
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Rider_Ledger_${riderName.replace(/\s/g, "_")}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Ledger PDF downloaded successfully!");
    } catch (err) {
      toast.error("Failed to download ledger");
    } finally {
      setExporting(false);
    }
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;

  if (loading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaUsers />}>Riders Summary</SectionTitle>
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
      <Card>
        <div className="text-center">
          <p className="text-4xl font-extrabold text-indigo-600">{data.totalRiders}</p>
          <p className="text-gray-500">Total Riders</p>
        </div>
      </Card>

      <SectionTitle icon={<FaList />}>All Riders</SectionTitle>
      {data.riders.length === 0 ? (
        <Card>
          <p className="text-gray-500">No riders found.</p>
        </Card>
      ) : (
        data.riders.map((item) => (
          <Card
            key={item.rider.id}
            onClick={() => navigate(`/admin/rider-detail/${item.rider.id}`)}
            hoverable
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{item.rider.name}</p>
                <p className="text-sm text-gray-500">{item.rider.phone}</p>
                <div className="flex gap-2 mt-1">
                  <Badge variant="primary">{item.inventory.totalFilled} Filled</Badge>
                  <Badge variant="gray">{item.inventory.totalEmpty} Empty</Badge>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`font-bold ${
                    item.ledger.outstandingBalance > 0 ? "text-red-600" : "text-emerald-600"
                  }`}
                >
                  {formatMoney(item.ledger.outstandingBalance)}
                </p>
                <p className="text-xs text-gray-500">Outstanding</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-200 text-sm text-gray-500">
              <span>Received: {item.ledger.totalFilledReceived}</span>
              <span>Returned: {item.ledger.totalEmptyReturned}</span>
              <span>Sold: {item.ledger.totalFilledSold || 0}</span>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                title="View Ledger"
                variant="secondary"
                onClick={() => navigate(`/admin/rider-ledger/${item.rider.id}`)}
                size="small"
                icon={<FaEye />}
                className="flex-1"
              />
              <Button
                title="Export PDF"
                variant="primary"
                onClick={() => exportLedger(item.rider.id, item.rider.name)}
                loading={exporting}
                size="small"
                icon={<FaFilePdf />}
                className="flex-1"
              />
            </div>
          </Card>
        ))
      )}
    </Screen>
  );
}