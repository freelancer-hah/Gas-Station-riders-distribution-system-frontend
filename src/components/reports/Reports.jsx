import React, { useState } from 'react';
import { dashboardAPI } from '../../api/dashboard';
import { formatCurrency, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [dateRange, setDateRange] = useState({
    from: '',
    to: '',
  });

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const response = await dashboardAPI.getSummary();
      setSummary(response.data);
    } catch (error) {
      toast.error('Failed to load summary');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchSummary();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card">
            <p className="text-sm text-gray-600">Total Revenue</p>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(summary.totalRevenue || 0)}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600">Total Expenses</p>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(summary.totalExpenses || 0)}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600">Total Invoices</p>
            <p className="text-2xl font-bold">{summary.totalInvoices || 0}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600">Active Riders</p>
            <p className="text-2xl font-bold">{summary.totalRiders || 0}</p>
          </div>
        </div>
      )}

      {/* Outstanding Summary */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Customer Outstanding</h3>
            <p className="text-2xl font-bold text-orange-600">
              {formatCurrency(summary.customerOutstanding || 0)}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {summary.totalCustomers || 0} customers
            </p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Supplier Outstanding</h3>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(summary.supplierOutstanding || 0)}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {summary.totalSuppliers || 0} suppliers
            </p>
          </div>
        </div>
      )}

      {/* Top Performer */}
      {summary?.topRider && (
        <div className="card border-l-4 border-primary-500">
          <h3 className="text-lg font-semibold mb-2">🏆 Top Performer</h3>
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium">{summary.topRider.name}</p>
              <p className="text-sm text-gray-500">Top Rider</p>
            </div>
            <p className="text-xl font-bold text-primary-600">
              {formatCurrency(summary.topRider.total || 0)}
            </p>
          </div>
        </div>
      )}

      {/* Top Customer */}
      {summary?.topCustomer && (
        <div className="card border-l-4 border-yellow-500">
          <h3 className="text-lg font-semibold mb-2">⭐ Top Customer</h3>
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium">{summary.topCustomer.name}</p>
              <p className="text-sm text-gray-500">Highest Purchases</p>
            </div>
            <p className="text-xl font-bold text-yellow-600">
              {formatCurrency(summary.topCustomer.total || 0)}
            </p>
          </div>
        </div>
      )}

      {/* Recent Invoices */}
      {summary?.recentInvoices && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Recent Invoices</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Invoice #
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Customer
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {summary.recentInvoices.slice(0, 10).map((invoice) => (
                  <tr key={invoice._id} className="border-t border-gray-100">
                    <td className="px-4 py-2 font-medium">{invoice.invoiceNumber}</td>
                    <td className="px-4 py-2">{invoice.customer?.name || 'Unknown'}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(invoice.subTotal)}</td>
                    <td className="px-4 py-2 text-center text-sm text-gray-500">
                      {formatDate(invoice.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;