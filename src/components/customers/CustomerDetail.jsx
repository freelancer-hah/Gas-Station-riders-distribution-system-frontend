import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { customerAPI } from '../../api/customers';
import { FaArrowLeft, FaEdit, FaMoneyBillWave } from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import { formatCurrency, formatDate, formatPhone } from '../../utils/formatters';

const CustomerDetail = () => {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomerData();
  }, [id]);

  const fetchCustomerData = async () => {
    try {
      const [customerRes, ledgerRes] = await Promise.all([
        customerAPI.getById(id),
        customerAPI.getLedger(id),
      ]);
      setCustomer(customerRes.data);
      setLedger(ledgerRes.data.ledger || []);
    } catch (error) {
      toast.error('Failed to load customer data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!customer) return <div>Customer not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/customers" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <FaArrowLeft className="text-gray-600" />
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">{customer.name}</h1>
        <div className="ml-auto flex gap-2">
          <Link to={`/customers/${id}/edit`} className="btn-secondary flex items-center gap-2">
            <FaEdit />
            Edit
          </Link>
          <Link to={`/payments/new?customer=${id}`} className="btn-primary flex items-center gap-2">
            <FaMoneyBillWave />
            Record Payment
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-600">Outstanding Balance</p>
          <p className={`text-2xl font-bold ${customer.outstandingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
            {formatCurrency(customer.outstandingBalance)}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Credit Limit</p>
          <p className="text-2xl font-bold">{formatCurrency(customer.creditLimit || 0)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Total Invoices</p>
          <p className="text-2xl font-bold">{ledger.filter(e => e.kind === 'invoice').length}</p>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Phone</p>
            <p className="font-medium">{formatPhone(customer.phone)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Business Name</p>
            <p className="font-medium">{customer.businessName || '-'}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Address</p>
            <p className="font-medium">{customer.address || 'Not provided'}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reference
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Debit
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credit
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {ledger.map((entry, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{formatDate(entry.date)}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      entry.kind === 'invoice' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {entry.kind}
                    </span>
                    <span className="ml-2">{entry.reference}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-red-600">
                    {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-green-600">
                    {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-medium">
                    {formatCurrency(entry.runningBalance)}
                  </td>
                </tr>
              ))}
              {ledger.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">
                    No transactions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetail;