import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { riderAPI } from '../../api/riders';
import { FaArrowLeft } from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatters';

const RiderDetail = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRiderData();
  }, [id]);

  const fetchRiderData = async () => {
    try {
      const response = await riderAPI.getSummary(id);
      setData(response.data);
    } catch (error) {
      toast.error('Failed to load rider data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!data) return <div>Rider not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/riders" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <FaArrowLeft className="text-gray-600" />
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Rider Summary</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-600">Today's Sales</p>
          <p className="text-2xl font-bold">{formatCurrency(data.todaysSales || 0)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Today's Collection</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(data.todaysCollection || 0)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Today's Deliveries</p>
          <p className="text-2xl font-bold">{data.todaysDeliveries || 0}</p>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Rider Inventory</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cylinder Size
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
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.inventory?.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{item.cylinderSize}</td>
                  <td className="px-4 py-3 text-right text-green-600">{item.filledQty}</td>
                  <td className="px-4 py-3 text-right text-red-600">{item.emptyQty}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {item.filledQty + item.emptyQty}
                  </td>
                </tr>
              ))}
              {(!data.inventory || data.inventory.length === 0) && (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-gray-500">
                    No inventory assigned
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

export default RiderDetail;