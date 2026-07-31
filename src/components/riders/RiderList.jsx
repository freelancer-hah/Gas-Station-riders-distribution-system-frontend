import React, { useState, useEffect } from 'react';
import { riderAPI } from '../../api/riders';
import { Link } from 'react-router-dom';
import { FaEye, FaCheck, FaTimes, FaUserPlus } from 'react-icons/fa';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const RiderList = () => {
  const [riders, setRiders] = useState([]);
  const [pendingRiders, setPendingRiders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRiders();
  }, []);

  const fetchRiders = async () => {
    try {
      const response = await riderAPI.getAll();
      setRiders(response.data);
      
      // Get pending riders
      const pendingRes = await riderAPI.getPending();
      setPendingRiders(pendingRes.data.pending || []);
    } catch (error) {
      toast.error('Failed to load riders');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id) => {
    try {
      await riderAPI.verify(id);
      toast.success('Rider verified successfully');
      fetchRiders();
    } catch (error) {
      toast.error('Failed to verify rider');
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await riderAPI.deactivate(id);
      toast.success('Rider deactivated');
      fetchRiders();
    } catch (error) {
      toast.error('Failed to deactivate rider');
    }
  };

  const handleActivate = async (id) => {
    try {
      await riderAPI.activate(id);
      toast.success('Rider activated');
      fetchRiders();
    } catch (error) {
      toast.error('Failed to activate rider');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Rider Management</h1>
        <Link to="/riders/new" className="btn-primary flex items-center gap-2">
          <FaUserPlus />
          Add Rider
        </Link>
      </div>

      {/* Pending Riders */}
      {pendingRiders.length > 0 && (
        <div className="card border-yellow-200 bg-yellow-50">
          <h2 className="text-lg font-semibold text-yellow-800 mb-4">
            Pending Verification ({pendingRiders.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-sm">Name</th>
                  <th className="px-4 py-2 text-left text-sm">Phone</th>
                  <th className="px-4 py-2 text-left text-sm">Email</th>
                  <th className="px-4 py-2 text-center text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingRiders.map(rider => (
                  <tr key={rider._id} className="border-t border-yellow-200">
                    <td className="px-4 py-2">{rider.name}</td>
                    <td className="px-4 py-2">{rider.phone}</td>
                    <td className="px-4 py-2">{rider.email || '-'}</td>
                    <td className="px-4 py-2 text-center">
                      <button
                        onClick={() => handleVerify(rider._id)}
                        className="btn-success text-xs py-1 px-3 flex items-center gap-1 inline-flex"
                      >
                        <FaCheck /> Verify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Riders */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">All Riders</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {riders.map((rider) => (
                <tr key={rider._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{rider.name}</td>
                  <td className="px-4 py-3">{rider.phone}</td>
                  <td className="px-4 py-3">{rider.email || '-'}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      rider.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {rider.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-sm text-gray-500">
                    {formatDate(rider.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <Link
                        to={`/riders/${rider._id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <FaEye />
                      </Link>
                      {rider.isActive ? (
                        <button
                          onClick={() => handleDeactivate(rider._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <FaTimes />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleActivate(rider._id)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        >
                          <FaCheck />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {riders.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No riders found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RiderList;