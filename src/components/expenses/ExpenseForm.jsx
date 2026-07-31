import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { expenseAPI } from '../../api/expenses';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';

const ExpenseForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    category: 'diesel',
    amount: '',
    description: '',
    expenseDate: new Date().toISOString().split('T')[0],
  });

  const categories = [
    { value: 'diesel', label: 'Diesel' },
    { value: 'lunch', label: 'Lunch' },
    { value: 'salary', label: 'Salary' },
    { value: 'vehicle_maintenance', label: 'Vehicle Maintenance' },
    { value: 'other', label: 'Other' },
  ];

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
      await expenseAPI.create({
        ...formData,
        amount: Number(formData.amount),
      });
      toast.success('Expense recorded successfully');
      navigate('/expenses');
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Record Expense</h1>

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="input-field"
            required
          >
            {categories.map(cat => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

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
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="input-field"
            placeholder="Enter expense description..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <input
            type="date"
            name="expenseDate"
            value={formData.expenseDate}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" className="btn-primary flex-1 py-3">
            Record Expense
          </button>
          <button
            type="button"
            onClick={() => navigate('/expenses')}
            className="btn-secondary flex-1 py-3"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default ExpenseForm;