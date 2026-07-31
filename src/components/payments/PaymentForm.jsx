import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { paymentAPI } from '../../api/payments';
import { customerAPI } from '../../api/customers';
import { supplierAPI } from '../../api/suppliers';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';

const PaymentForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [formData, setFormData] = useState({
    type: 'customer',
    customer: '',
    supplier: '',
    amount: '',
    method: 'cash',
    notes: '',
  });

  const queryParams = new URLSearchParams(location.search);
  const customerId = queryParams.get('customer');
  const supplierId = queryParams.get('supplier');

  useEffect(() => {
    fetchData();
    if (customerId) {
      setFormData(prev => ({ ...prev, type: 'customer', customer: customerId }));
    }
    if (supplierId) {
      setFormData(prev => ({ ...prev, type: 'supplier', supplier: supplierId }));
    }
  }, [customerId, supplierId]);

  const fetchData = async () => {
    try {
      const [customersRes, suppliersRes] = await Promise.all([
        customerAPI.getAll(),
        supplierAPI.getAll(),
      ]);
      setCustomers(customersRes.data);
      setSuppliers(suppliersRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.amount || Number(formData.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      if (formData.type === 'customer') {
        if (!formData.customer) {
          toast.error('Please select a customer');
          return;
        }
        await paymentAPI.createCustomerPayment({
          customerId: formData.customer,
          amount: Number(formData.amount),
          method: formData.method,
          notes: formData.notes,
        });
        toast.success('Customer payment recorded successfully');
      } else {
        if (!formData.supplier) {
          toast.error('Please select a supplier');
          return;
        }
        await paymentAPI.createSupplierPayment({
          supplierId: formData.supplier,
          amount: Number(formData.amount),
          method: formData.method,
          notes: formData.notes,
        });
        toast.success('Supplier payment recorded successfully');
      }
      navigate('/payments');
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Record Payment</h1>

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Type *
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: 'customer', customer: '', supplier: '' }))}
              className={`py-2 px-4 rounded-lg border-2 transition-colors ${
                formData.type === 'customer'
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              Customer Payment
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: 'supplier', customer: '', supplier: '' }))}
              className={`py-2 px-4 rounded-lg border-2 transition-colors ${
                formData.type === 'supplier'
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              Supplier Payment
            </button>
          </div>
        </div>

        {formData.type === 'customer' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer *
            </label>
            <select
              name="customer"
              value={formData.customer}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Customer</option>
              {customers.map(customer => (
                <option key={customer._id} value={customer._id}>
                  {customer.name} - Balance: {customer.outstandingBalance}
                </option>
              ))}
            </select>
          </div>
        )}

        {formData.type === 'supplier' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Supplier *
            </label>
            <select
              name="supplier"
              value={formData.supplier}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Supplier</option>
              {suppliers.map(supplier => (
                <option key={supplier._id} value={supplier._id}>
                  {supplier.name} - Outstanding: {supplier.outstandingBalance}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount *
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className="input-field"
            placeholder="Enter amount"
            min="0"
            step="0.01"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Method
          </label>
          <select
            name="method"
            value={formData.method}
            onChange={handleChange}
            className="input-field"
          >
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="jazzcash">JazzCash</option>
            <option value="easypaisa">EasyPaisa</option>
            <option value="cheque">Cheque</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows="3"
            className="input-field"
            placeholder="Add any notes..."
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" className="btn-primary flex-1 py-3">
            Record Payment
          </button>
          <button
            type="button"
            onClick={() => navigate('/payments')}
            className="btn-secondary flex-1 py-3"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentForm;