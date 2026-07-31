import React, { useState, useEffect } from 'react';
import { refillAPI } from '../../api/plantRefills';
import { Link } from 'react-router-dom';
import { FaPlus, FaEye } from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatters';

const RefillList = () => {
  const [refills, setRefills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRefills();
  }, []);

  const fetchRefills = async () => {
    try {
      const response = await refillAPI.getAll();
      setRefills(response.data);
    } catch (error) {
      toast.error('Failed to load refills');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Plant Refills</h1>
        <Link to="/refills/new" className="btn-primary flex items-center gap-2">
          <FaPlus />
          Record Refill
        </Link>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Purchase #
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cylinder
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Qty
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {refills.map((refill) => (
                <tr key={refill._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{refill.purchaseNumber}</td>
                  <td className="px-4 py-3">{refill.supplier?.name || 'Unknown'}</td>
                  <td className="px-4 py-3">{refill.cylinderSize}</td>
                  <td className="px-4 py-3 text-right">{refill.quantity}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(refill.totalAmount)}
                  </td>
                  <td className="px-4 py-3 text-center text-sm text-gray-500">
                    {formatDate(refill.purchaseDate)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Link
                      to={`/refills/${refill._id}`}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <FaEye />
                    </Link>
                  </td>
                </tr>
              ))}
              {refills.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-gray-500">
                    No refills recorded yet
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

export default RefillList;