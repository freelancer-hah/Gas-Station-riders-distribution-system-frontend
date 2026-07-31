import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify";
import { 
  Screen, Card, SectionTitle, ErrorText, 
  Button, Badge 
} from "../../components/UI";
import { FaPrint, FaShare, FaArrowLeft, FaFileInvoice } from "react-icons/fa";

export default function InvoiceDetail() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (invoiceId) {
      loadInvoice();
    } else {
      setError("No invoice ID provided");
      setLoading(false);
    }
  }, [invoiceId]);

  const loadInvoice = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/invoices/${invoiceId}`);
      setInvoice(res.data);
      setError("");
    } catch (err) {
      console.error("Error loading invoice:", err);
      setError("Failed to load invoice");
      toast.error("Failed to load invoice");
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const formatDate = (date) => new Date(date).toLocaleString();

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareText = 
      `🧾 INVOICE #${invoice?.invoiceNumber}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Customer: ${invoice?.customer?.name}\n` +
      `Phone: ${invoice?.customer?.phone || 'N/A'}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `${invoice?.items?.map((item) => 
        `📦 ${item.cylinderSize} × ${item.quantity} = ${formatMoney(item.lineTotal)}`
      ).join('\n')}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Sub Total: ${formatMoney(invoice?.subTotal)}\n` +
      `Previous Balance: ${formatMoney(invoice?.previousBalance)}\n` +
      `Amount Paid: ${formatMoney(invoice?.amountPaid)}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `💰 GRAND TOTAL: ${formatMoney(invoice?.grandTotal)}\n` +
      `Remaining: ${formatMoney(invoice?.remainingBalance)}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Status: ${invoice?.status?.toUpperCase()}\n` +
      `Date: ${formatDate(invoice?.invoiceDate || invoice?.createdAt)}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Thank you for your business! 🙏`;

    if (navigator.share) {
      try {
        await navigator.share({ title: `Invoice ${invoice?.invoiceNumber}`, text: shareText });
      } catch (err) {
        if (err.name !== 'AbortError') {
          toast.error("Failed to share");
        }
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast.success("Invoice copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <Screen>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Loading invoice...</p>
        </div>
      </Screen>
    );
  }

  if (!invoice) {
    return (
      <Screen>
        <ErrorText>{error}</ErrorText>
        <Button title="Go Back" variant="primary" onClick={() => navigate(-1)} icon={<FaArrowLeft />} />
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="flex justify-between items-center mb-4">
        <SectionTitle icon={<FaFileInvoice />}>Invoice Details</SectionTitle>
        <Button title="Back" variant="secondary" onClick={() => navigate(-1)} icon={<FaArrowLeft />} size="small" />
      </div>

      {/* ===== INVOICE CARD ===== */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 print:shadow-none print:border-none">
        {/* Header */}
        <div className="text-center border-b border-gray-200 pb-4 mb-4">
          <h1 className="text-2xl font-extrabold text-blue-600">GAS CYLINDER MANAGEMENT</h1>
          <p className="text-sm text-gray-500">Sales Invoice</p>
        </div>

        {/* Invoice Info */}
        <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-3">
          <div>
            <p className="font-semibold text-gray-800">Invoice #: {invoice.invoiceNumber}</p>
            <p className="text-sm text-gray-500">Date: {formatDate(invoice.invoiceDate || invoice.createdAt)}</p>
          </div>
          <Badge
            variant={
              invoice.status === "paid"
                ? "success"
                : invoice.status === "partial"
                ? "warning"
                : "danger"
            }
          >
            {invoice.status?.toUpperCase() || "UNPAID"}
          </Badge>
        </div>

        {/* Customer Info */}
        <div className="mb-3">
          <p className="font-semibold text-gray-800">Customer:</p>
          <p className="text-gray-800">{invoice.customer?.name || "N/A"}</p>
          <p className="text-sm text-gray-500">Phone: {invoice.customer?.phone || "N/A"}</p>
          {invoice.customer?.businessName && (
            <p className="text-sm text-gray-500">Business: {invoice.customer.businessName}</p>
          )}
        </div>

        {/* Rider Info */}
        <div className="mb-3">
          <p className="font-semibold text-gray-800">Rider:</p>
          <p className="text-gray-800">{invoice.rider?.name || "N/A"}</p>
          <p className="text-sm text-gray-500">Phone: {invoice.rider?.phone || "N/A"}</p>
        </div>

        {/* Items Table */}
        <p className="font-semibold text-gray-800 mb-2">Items:</p>
        <div className="bg-gray-50 rounded-lg p-3 mb-3">
          {invoice.items?.map((item, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0"
            >
              <div>
                <p className="font-semibold text-gray-800">{item.cylinderSize}</p>
                <p className="text-sm text-gray-500">
                  {item.quantity} cylinders × {item.weightKg}kg × Rs.{item.ratePerKg}/kg
                </p>
              </div>
              <p className="font-semibold text-gray-800">{formatMoney(item.lineTotal)}</p>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="space-y-1 mb-3">
          <div className="flex justify-between">
            <span className="text-gray-500">Total Gas:</span>
            <span className="font-semibold text-gray-800">
              {invoice.items?.reduce((sum, item) => sum + (item.weightKg * item.quantity), 0)} kg
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Sub Total:</span>
            <span className="font-semibold text-gray-800">{formatMoney(invoice.subTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Previous Balance:</span>
            <span className="font-semibold text-red-600">{formatMoney(invoice.previousBalance)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Amount Paid:</span>
            <span className="font-semibold text-green-600">{formatMoney(invoice.amountPaid)}</span>
          </div>
        </div>

        {/* Grand Total */}
        <div className="flex justify-between items-center border-t-2 border-blue-600 pt-3">
          <span className="text-xl font-extrabold text-gray-800">Grand Total:</span>
          <span className="text-xl font-extrabold text-blue-600">{formatMoney(invoice.grandTotal)}</span>
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-gray-500">Remaining Balance:</span>
          <span className={`font-bold ${invoice.remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
            {formatMoney(invoice.remainingBalance)}
          </span>
        </div>
      </div>

      {/* ===== ACTION BUTTONS ===== */}
      <div className="flex gap-3 mt-4 print:hidden">
        <Button
          title="🖨️ Print"
          variant="primary"
          onClick={handlePrint}
          icon={<FaPrint />}
          className="flex-1"
        />
        <Button
          title="📤 Share"
          variant="secondary"
          onClick={handleShare}
          icon={<FaShare />}
          className="flex-1"
        />
      </div>
    </Screen>
  );
}