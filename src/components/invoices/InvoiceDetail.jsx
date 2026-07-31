import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { invoiceAPI } from '../../api/invoices';
import { FaArrowLeft, FaPrint } from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '../../utils/formatters';

const InvoiceDetail = () => {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const response = await invoiceAPI.getById(id);
      setInvoice(response.data);
    } catch (error) {
      toast.error('Failed to load invoice');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!invoice) return <div>Invoice not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/invoices" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <FaArrowLeft className="text-gray-600" />
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">
          Invoice {invoice.invoiceNumber}
        </h1>
        <div className="ml-auto flex gap-2">
          <button className="btn-secondary flex items-center gap-2">
            <FaPrint />
            Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-600">Grand Total</p>
          <p className="text-2xl font-bold">{formatCurrency(invoice.grandTotal)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Amount Paid</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(invoice.amountPaid)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Remaining Balance</p>
          <p className={`text-2xl font-bold ${invoice.remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
            {formatCurrency(invoice.remainingBalance)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Customer Information</h3>
          <div className="space-y-2">
            <p><span className="text-gray-500">Name:</span> {invoice.customer?.name}</p>
            <p><span className="text-gray-500">Business:</span> {invoice.customer?.businessName || '-'}</p>
            <p><span className="text-gray-500">Phone:</span> {invoice.customer?.phone}</p>
            <p><span className="text-gray-500">Address:</span> {invoice.customer?.address || 'N/A'}</p>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Invoice Information</h3>
          <div className="space-y-2">
            <p><span className="text-gray-500">Invoice #:</span> {invoice.invoiceNumber}</p>
            <p><span className="text-gray-500">Date:</span> {formatDate(invoice.invoiceDate)}</p>
            <p><span className="text-gray-500">Rider:</span> {invoice.rider?.name}</p>
            <p>
              <span className="text-gray-500">Status:</span>
              <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                {getStatusLabel(invoice.status)}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Invoice Items</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cylinder Size
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Weight (kg)
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Qty
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Weight (kg)
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rate
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoice.items.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{item.cylinderSize}</td>
                  <td className="px-4 py-3 text-right">{item.weightKg}</td>
                  <td className="px-4 py-3 text-right">{item.quantity}</td>
                  <td className="px-4 py-3 text-right">{item.totalWeightKg}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(item.rate)}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 font-medium">
              <tr>
                <td colSpan="5" className="px-4 py-3 text-right">Sub Total</td>
                <td className="px-4 py-3 text-right">{formatCurrency(invoice.subTotal)}</td>
              </tr>
              <tr>
                <td colSpan="5" className="px-4 py-3 text-right">Previous Balance</td>
                <td className="px-4 py-3 text-right">{formatCurrency(invoice.previousBalance)}</td>
              </tr>
              <tr>
                <td colSpan="5" className="px-4 py-3 text-right font-bold">Grand Total</td>
                <td className="px-4 py-3 text-right font-bold">{formatCurrency(invoice.grandTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetail;