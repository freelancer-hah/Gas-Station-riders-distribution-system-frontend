import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, SectionTitle, ErrorText, Button, Badge, LoadingSpinner } from "../../components/UI";
import { FaSync, FaFilePdf, FaPrint, FaArrowLeft } from "react-icons/fa";

export default function AdminSaleInvoice() {
  const { invoiceId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const invoiceDataFromState = location.state?.invoiceData;
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (invoiceDataFromState) {
      setInvoice(invoiceDataFromState);
      setLoading(false);
      return;
    }
    if (invoiceId) {
      loadInvoice();
    } else {
      setError("No invoice data found");
      setLoading(false);
    }
  }, [invoiceId, invoiceDataFromState]);

  const loadInvoice = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/invoice/${invoiceId}`);
      setInvoice(res.data);
      setError("");
    } catch (err) {
      setError("Failed to load invoice");
      toast.error("Failed to load invoice");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (invoiceId) await loadInvoice();
    setRefreshing(false);
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const formatDate = (date) => new Date(date).toLocaleString();

  const downloadPdf = async () => {
    const id = invoice?._id || invoice?.id;
    if (!id) {
      toast.error("This invoice hasn't been saved yet, so a PDF isn't available.");
      return;
    }
    setDownloading(true);
    try {
      const res = await api.get(`/admin/invoice/${id}/pdf`);
      const { base64, filename } = res.data;
      const finalName = filename || `Invoice_${id}.pdf`;
      const byteChars = atob(base64);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNumbers[i] = byteChars.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = finalName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("PDF downloaded successfully");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to download invoice PDF");
    } finally {
      setDownloading(false);
    }
  };

  if (loading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );
  if (!invoice)
    return (
      <div>
        <ErrorText>{error}</ErrorText>
        <Button title="Go Back" onClick={() => navigate(-1)} icon={<FaArrowLeft />} />
      </div>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaFilePdf />}>Sale Invoice</SectionTitle>
        <Button
          title="Refresh"
          variant="secondary"
          onClick={onRefresh}
          loading={refreshing}
          size="small"
          icon={<FaSync />}
        />
      </div>
      <Card>
        <div className="text-center mb-4">
          <h2 className="text-xl font-extrabold text-indigo-600">GAS CYLINDER MANAGEMENT</h2>
          <p className="text-xs text-gray-500">Sale Invoice</p>
        </div>
        <div className="flex justify-between border-b border-gray-200 pb-3 mb-3">
          <div>
            <p className="font-semibold text-gray-800">Invoice #: {invoice.invoiceNumber}</p>
            <p className="text-xs text-gray-500">Date: {formatDate(invoice.createdAt || invoice.date)}</p>
          </div>
          <Badge variant="primary">SALE</Badge>
        </div>
        <div className="mb-3">
          <p className="font-semibold text-gray-800">Rider:</p>
          <p>{invoice.rider?.name || "N/A"}</p>
          <p className="text-xs text-gray-500">Phone: {invoice.rider?.phone || "N/A"}</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-xl mb-3 border border-gray-200">
          <div className="flex justify-between">
            <span className="text-gray-500">Cylinder Size:</span>
            <span className="font-semibold">{invoice.cylinderSize}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Quantity:</span>
            <span className="font-semibold">{invoice.quantity}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Weight per Cylinder:</span>
            <span className="font-semibold">{invoice.weightKg} kg</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Total Gas:</span>
            <span className="font-semibold">{invoice.totalWeightKg} kg</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Rate:</span>
            <span className="font-semibold">Rs. {invoice.ratePerKg}/kg</span>
          </div>
        </div>
        <div className="flex justify-between border-t-2 border-indigo-600 pt-3">
          <span className="text-lg font-bold text-gray-800">Total Amount:</span>
          <span className="text-lg font-bold text-indigo-600">{formatMoney(invoice.totalAmount)}</span>
        </div>
        {invoice.notes && <p className="text-xs text-gray-500 mt-3">📝 {invoice.notes}</p>}
      </Card>
      <div className="flex gap-3">
        <Button
          title={downloading ? "Preparing..." : "Download PDF"}
          onClick={downloadPdf}
          loading={downloading}
          icon={<FaFilePdf />}
          className="flex-1"
        />
        <Button
          title="Print"
          variant="secondary"
          onClick={() => window.print()}
          icon={<FaPrint />}
          className="flex-1"
        />
      </div>
    </Screen>
  );
}