import React, { useState, useEffect } from 'react';
import { inventoryAPI } from '../../api/inventory';
import { FaPlus, FaEdit, FaExclamationTriangle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';

const InventoryList = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    cylinderSize: '',
    weightKg: '',
    filledQty: '',
    emptyQty: '',
    lowStockThreshold: '10',
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await inventoryAPI.getAll();
      setInventory(response.data);
    } catch (error) {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        weightKg: Number(formData.weightKg),
        filledQty: Number(formData.filledQty),
        emptyQty: Number(formData.emptyQty),
        lowStockThreshold: Number(formData.lowStockThreshold),
      };

      if (editingItem) {
        await inventoryAPI.update(editingItem._id, data);
        toast.success('Inventory updated successfully');
      } else {
        await inventoryAPI.create(data);
        toast.success('Inventory added successfully');
      }
      
      setShowAddForm(false);
      setEditingItem(null);
      setFormData({
        cylinderSize: '',
        weightKg: '',
        filledQty: '',
        emptyQty: '',
        lowStockThreshold: '10',
      });
      fetchInventory();
    } catch (error) {
      // Error handled by interceptor
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      cylinderSize: item.cylinderSize,
      weightKg: item.weightKg,
      filledQty: item.filledQty,
      emptyQty: item.emptyQty,
      lowStockThreshold: item.lowStockThreshold || 10,
    });
    setShowAddForm(true);
  };

  if (loading) return <LoadingSpinner />;

  const totalFilled = inventory.reduce((sum, item) => sum + item.filledQty, 0);
  const totalEmpty = inventory.reduce((sum, item) => sum + item.emptyQty, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
        <button
          onClick={() => {
            setEditingItem(null);
            setFormData({
              cylinderSize: '',
              weightKg: '',
              filledQty: '',
              emptyQty: '',
              lowStockThreshold: '10',
            });
            setShowAddForm(!showAddForm);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <FaPlus />
          Add Cylinder Size
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-sm text-gray-600">Total Cylinders</p>
          <p className="text-2xl font-bold">{totalFilled + totalEmpty}</p>
        </div>
        <div className="card border-l-4 border-green-500">
          <p className="text-sm text-gray-600">Filled</p>
          <p className="text-2xl font-bold text-green-600">{totalFilled}</p>
        </div>
        <div className="card border-l-4 border-red-500">
          <p className="text-sm text-gray-600">Empty</p>
          <p className="text-2xl font-bold text-red-600">{totalEmpty}</p>
        </div>
        <div className="card border-l-4 border-yellow-500">
          <p className="text-sm text-gray-600">Low Stock Items</p>
          <p className="text-2xl font-bold text-yellow-600">
            {inventory.filter(item => item.filledQty <= item.lowStockThreshold).length}
          </p>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="card bg-gray-50">
          <h3 className="text-lg font-semibold mb-4">
            {editingItem ? 'Edit Cylinder Size' : 'Add New Cylinder Size'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cylinder Size *
              </label>
              <input
                type="text"
                name="cylinderSize"
                required
                value={formData.cylinderSize}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 48KG"
                disabled={!!editingItem}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Weight (kg) *
              </label>
              <input
                type="number"
                name="weightKg"
                required
                value={formData.weightKg}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 48"
                step="0.1"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Filled Quantity
              </label>
              <input
                type="number"
                name="filledQty"
                value={formData.filledQty}
                onChange={handleChange}
                className="input-field"
                placeholder="0"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Empty Quantity
              </label>
              <input
                type="number"
                name="emptyQty"
                value={formData.emptyQty}
                onChange={handleChange}
                className="input-field"
                placeholder="0"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Low Stock Threshold
              </label>
              <input
                type="number"
                name="lowStockThreshold"
                value={formData.lowStockThreshold}
                onChange={handleChange}
                className="input-field"
                placeholder="10"
                min="1"
              />
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="btn-primary flex-1">
                {editingItem ? 'Update' : 'Add'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingItem(null);
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inventory Table */}
      <div className="card">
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
                  Filled
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Empty
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {inventory.map((item) => {
                const isLowStock = item.filledQty <= item.lowStockThreshold;
                const total = item.filledQty + item.emptyQty;
                
                return (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{item.cylinderSize}</td>
                    <td className="px-4 py-3 text-right">{item.weightKg}</td>
                    <td className="px-4 py-3 text-right text-green-600">{item.filledQty}</td>
                    <td className="px-4 py-3 text-right text-red-600">{item.emptyQty}</td>
                    <td className="px-4 py-3 text-right font-medium">{total}</td>
                    <td className="px-4 py-3 text-center">
                      {isLowStock ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                          <FaExclamationTriangle className="text-yellow-500" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <FaEdit />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InventoryList;