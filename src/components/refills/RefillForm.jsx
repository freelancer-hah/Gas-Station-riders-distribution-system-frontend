import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { refillAPI } from '../../api/plantRefills';
import { supplierAPI } from '../../api/suppliers';
import { inventoryAPI } from '../../api/inventory';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import { formatCurrency } from '../../utils/formatters';

const RefillForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [formData, setFormData] = useState({
    supplier: '',
    cylinderSize: '',
    quantity: 1,
    weightKg: 0,
    rate: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [suppliersRes, inventoryRes] = await Promise.all([
        supplierAPI.getAll(),
        inventoryAPI.getAll(),
      ]);
      setSuppliers(suppliersRes.data);
      setInventory(inventoryRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'cylinderSize') {
      const selected = inventory.find(i => i.cylinderSize === value);
      if (selected) {
        setFormData(prev => ({ ...prev, weightKg: selected.weightKg || 0 }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.supplier || !formData.cylinderSize || formData.quantity <= 0 || formData.rate <= 0) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const data = {
        ...formData,
        quantity: Number(formData.quantity),
        weightKg: Number(formData.weightKg),
        rate: Number(formData.rate),
        totalWeightKg: Number(formData.quantity) * Number(formData.weightKg),
        totalAmount: Number(formData.quantity) * Number(formData.weightKg) * Number(formData.rate),
      };
      
      await refillAPI.create(data);
      toast.success('Refill recorded successfully');
      navigate('/refills');
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const totalWeight = Number(formData.quantity) * Number(formData.weightKg);
  const totalAmount = totalWeight * Number(formData.rate);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Record Plant Refill</h1>

      <form onSubmit={handleSubmit} className="card space-y-6">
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
                {supplier.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cylinder Size *
          </label>
          <select
            name="cylinderSize"
            value={formData.cylinderSize}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="">Select Cylinder Size</option>
            {inventory.map(item => (
              <option key={item._id} value={item.cylinderSize}>
                {item.cylinderSize} ({item.weightKg} kg)
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity *
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              className="input-field"
              min="1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight per Cylinder (kg)
            </label>
            <input
              type="number"
              name="weightKg"
              value={formData.weightKg}
              onChange={handleChange}
              className="input-field"
              step="0.1"
              min="0"
              readOnly
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Rate per kg *
          </label>
          <input
            type="number"
            name="rate"
            value={formData.rate}
            onChange={handleChange}
            className="input-field"
            step="0.01"
            min="0"
            required
          />
        </div>

        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Weight</span>
            <span className="font-medium">{totalWeight.toFixed(2)} kg</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Total Amount</span>
            <span className="text-xl font-bold text-primary-600">
              {formatCurrency(totalAmount)}
            </span>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" className="btn-primary flex-1 py-3">
            Record Refill
          </button>
          <button
            type="button"
            onClick={() => navigate('/refills')}
            className="btn-secondary flex-1 py-3"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default RefillForm;