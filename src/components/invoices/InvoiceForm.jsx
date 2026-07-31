import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { invoiceAPI } from '../../api/invoices';
import { customerAPI } from '../../api/customers';
import { inventoryAPI } from '../../api/inventory';
import { FaPlus, FaTrash, FaSave } from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import { formatCurrency } from '../../utils/formatters';

const InvoiceForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [formData, setFormData] = useState({
    customer: '',
    items: [{ cylinderSize: '', weightKg: 0, quantity: 1, rate: 0 }],
    amountPaid: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [customersRes, inventoryRes] = await Promise.all([
        customerAPI.getAll(),
        inventoryAPI.getAll(),
      ]);
      setCustomers(customersRes.data);
      setInventory(inventoryRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const items = [...formData.items];
    items[index][field] = value;
    
    if (field === 'cylinderSize') {
      const selected = inventory.find(i => i.cylinderSize === value);
      if (selected) {
        items[index].weightKg = selected.weightKg || 0;
      }
    }
    
    if (field === 'quantity' || field === 'rate' || field === 'weightKg') {
      const qty = Number(items[index].quantity) || 0;
      const rate = Number(items[index].rate) || 0;
      const weight = Number(items[index].weightKg) || 0;
      items[index].lineTotal = qty * rate;
      items[index].totalWeightKg = qty * weight;
    }
    
    setFormData(prev => ({ ...prev, items }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { cylinderSize: '', weightKg: 0, quantity: 1, rate: 0 }],
    }));
  };

  const removeItem = (index) => {
    if (formData.items.length === 1) return;
    const items = formData.items.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, items }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.customer) {
      toast.error('Please select a customer');
      return;
    }
    
    if (!formData.items.some(item => item.cylinderSize && item.quantity > 0 && item.rate > 0)) {
      toast.error('Please add at least one valid item');
      return;
    }

    setLoading(true);
    try {
      await invoiceAPI.create(formData);
      toast.success('Invoice created successfully');
      navigate('/invoices');
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const subTotal = formData.items.reduce((sum, item) => sum + (item.lineTotal || 0), 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Invoice</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    {customer.name} - {customer.businessName || 'No Business'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount Paid
              </label>
              <input
                type="number"
                name="amountPaid"
                value={formData.amountPaid}
                onChange={handleChange}
                className="input-field"
                placeholder="0"
                min="0"
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Invoice Items</h3>
            <button
              type="button"
              onClick={addItem}
              className="btn-primary flex items-center gap-2"
            >
              <FaPlus />
              Add Item
            </button>
          </div>

          <div className="space-y-4">
            {formData.items.map((item, index) => (
              <div key={index} className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs text-gray-500">Cylinder Size</label>
                  <select
                    value={item.cylinderSize}
                    onChange={(e) => handleItemChange(index, 'cylinderSize', e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="">Select</option>
                    {inventory.map(inv => (
                      <option key={inv._id} value={inv.cylinderSize}>
                        {inv.cylinderSize}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500">Weight (kg)</label>
                  <input
                    type="number"
                    value={item.weightKg}
                    onChange={(e) => handleItemChange(index, 'weightKg', Number(e.target.value))}
                    className="input-field text-sm"
                    step="0.1"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500">Qty</label>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                    className="input-field text-sm"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500">Rate</label>
                  <input
                    type="number"
                    value={item.rate}
                    onChange={(e) => handleItemChange(index, 'rate', Number(e.target.value))}
                    className="input-field text-sm"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500">Total</label>
                    <span className="font-medium text-sm">
                      {formatCurrency(item.lineTotal || 0)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="font-medium">Sub Total</span>
              <span className="text-xl font-bold">{formatCurrency(subTotal)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2 py-3">
            <FaSave />
            Create Invoice
          </button>
          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="btn-secondary flex-1 py-3"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default InvoiceForm;