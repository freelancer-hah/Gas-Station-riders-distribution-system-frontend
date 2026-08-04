import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify";
import {
  Screen,
  Card,
  SectionTitle,
  ErrorText,
  Button,
  Badge,
  LoadingSpinner,
} from "../../components/UI";
import { FaList, FaSync, FaEye } from "react-icons/fa";

export default function RiderInvoices() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get("/invoices");
      setInvoices(res.data);
      setError("");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to load invoices";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInvoices();
    setRefreshing(false);
    toast.info("Invoices refreshed");
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const formatDate = (date) => new Date(date).toLocaleString();

  const getStatusBadge = (status) => {
    const variant =
      status === "paid" ? "success" : status === "partial" ? "warning" : "danger";
    return <Badge variant={variant}>{status?.toUpperCase() || "UNPAID"}</Badge>;
  };

  if (loading) {
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaList />}>My Invoices (→ Customers)</SectionTitle>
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
      {invoices.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center">You haven't created any invoices yet.</p>
        </Card>
      ) : (
        invoices.map((inv) => (
          <Card
            key={inv._id}
            onClick={() => navigate(`/rider/invoice-detail/${inv._id}`)}
            hoverable
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">
                  #{inv.invoiceNumber}
                </p>
                <p className="text-sm text-gray-500">
                  Customer: {inv.customer?.name || "N/A"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-blue-600">
                  {formatMoney(inv.grandTotal)}
                </p>
                <div className="mt-1">{getStatusBadge(inv.status)}</div>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDate(inv.invoiceDate || inv.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex gap-2 mt-2 text-sm text-gray-500">
              <span>{inv.items?.length || 0} item(s)</span>
              <span>·</span>
              <span>Paid: {formatMoney(inv.amountPaid)}</span>
              <span>·</span>
              <span>Balance: {formatMoney(inv.remainingBalance)}</span>
            </div>
            <div className="mt-2">
              <Button
                title="View Details"
                variant="secondary"
                size="small"
                icon={<FaEye />}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/rider/invoice-detail/${inv._id}`);
                }}
              />
            </div>
          </Card>
        ))
      )}
    </Screen>
  );
}