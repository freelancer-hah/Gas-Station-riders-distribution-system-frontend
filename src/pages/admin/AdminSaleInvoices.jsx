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

export default function AdminSaleInvoices() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/sale-invoices");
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
        <SectionTitle icon={<FaList />}>All Sale Invoices (Admin → Riders)</SectionTitle>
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
          <p className="text-gray-500 text-center">No sale invoices found.</p>
        </Card>
      ) : (
        invoices.map((inv) => (
          <Card
            key={inv._id}
            onClick={() => navigate(`/admin/sale-invoice/${inv._id}`)}
            hoverable
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">
                  #{inv.invoiceNumber}
                </p>
                <p className="text-sm text-gray-500">
                  Rider: {inv.rider?.name || "N/A"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-indigo-600">
                  {formatMoney(inv.totalAmount)}
                </p>
                <p className="text-xs text-gray-500">
                  {formatDate(inv.createdAt || inv.invoiceDate)}
                </p>
              </div>
            </div>
            <div className="flex gap-2 mt-2 text-sm text-gray-500">
              <span>{inv.cylinderSize}</span>
              <span>× {inv.quantity}</span>
              <span>{inv.weightKg}kg/cyl</span>
            </div>
            <div className="mt-2">
              <Button
                title="View Details"
                variant="secondary"
                size="small"
                icon={<FaEye />}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/admin/sale-invoice/${inv._id}`);
                }}
              />
            </div>
          </Card>
        ))
      )}
    </Screen>
  );
}