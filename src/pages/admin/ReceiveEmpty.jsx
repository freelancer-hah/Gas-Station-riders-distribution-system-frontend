import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import {
  Screen,
  Card,
  Field,
  Button,
  SectionTitle,
  ErrorText,
  SuccessText,
  LoadingSpinner,
} from "../../components/UI";
import { FaUser, FaCube, FaCheck, FaSync } from "react-icons/fa";

export default function ReceiveEmpty() {
  const [riders, setRiders] = useState([]);
  const [selectedRider, setSelectedRider] = useState(null);
  const [riderInventory, setRiderInventory] = useState([]);
  const [selectedCylinder, setSelectedCylinder] = useState(null);
  const [emptyQty, setEmptyQty] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const loadRiders = useCallback(async () => {
    try {
      const res = await api.get("/riders");
      setRiders(res.data);
    } catch (err) {
      setError("Failed to load riders");
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRiders();
  }, [loadRiders]);

  const loadRiderInventory = async (riderId) => {
    try {
      const res = await api.get(`/admin/rider-inventory/${riderId}`);
      setRiderInventory(res.data.inventory);
    } catch (err) {
      setError("Failed to load rider inventory");
    }
  };

  const handleRiderSelect = (rider) => {
    setSelectedRider(rider);
    setSelectedCylinder(null);
    setEmptyQty("");
    loadRiderInventory(rider._id);
  };

  const handleCylinderSelect = (item) => {
    setSelectedCylinder(item);
    setEmptyQty("");
  };

  const receiveEmpty = async () => {
    setError("");
    setSuccess("");
    if (!selectedRider) {
      setError("Please select a rider");
      return;
    }
    if (!selectedCylinder) {
      setError("Please select a cylinder size");
      return;
    }
    if (!emptyQty || Number(emptyQty) <= 0) {
      setError("Please enter valid quantity");
      return;
    }
    if (Number(emptyQty) > selectedCylinder.emptyQty) {
      setError(`Insufficient empty cylinders. Available: ${selectedCylinder.emptyQty}`);
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/admin/receive-empty", {
        riderId: selectedRider._id,
        cylinderSize: selectedCylinder.cylinderSize,
        emptyQty: Number(emptyQty),
      });
      toast.success(
        `Received ${emptyQty} empty cylinders of ${selectedCylinder.cylinderSize} from ${selectedRider.name}`
      );
      setSuccess(
        `✅ Received ${emptyQty} empty cylinders of ${selectedCylinder.cylinderSize} from ${selectedRider.name}`
      );
      setSelectedCylinder(null);
      setEmptyQty("");
      loadRiderInventory(selectedRider._id);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to receive empty cylinders";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRiders();
    if (selectedRider) await loadRiderInventory(selectedRider._id);
    setRefreshing(false);
  };

  if (pageLoading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaSync />}>Receive Empty Cylinders</SectionTitle>
        <Button
          title="Refresh"
          variant="secondary"
          onClick={onRefresh}
          loading={refreshing}
          size="small"
          icon={<FaSync />}
        />
      </div>
      <Card>
        <ErrorText>{error}</ErrorText>
        <SuccessText>{success}</SuccessText>
        <p className="text-sm font-semibold text-gray-700 mb-2">Select Rider:</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {riders.map((r) => (
            <Button
              key={r._id}
              title={r.name}
              variant={selectedRider?._id === r._id ? "primary" : "secondary"}
              onClick={() => handleRiderSelect(r)}
              size="small"
            />
          ))}
        </div>
        {selectedRider && (
          <div className="bg-gray-50 p-3 rounded-xl mb-4 border border-gray-200">
            <p className="font-bold">{selectedRider.name}</p>
            <p className="text-sm text-gray-500">{selectedRider.phone}</p>
          </div>
        )}
        {riderInventory.length > 0 && (
          <>
            <p className="text-sm font-semibold text-gray-700 mb-2">Rider's Empty Cylinders:</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {riderInventory.map((item) => (
                <Button
                  key={item._id}
                  title={`${item.cylinderSize} (${item.emptyQty})`}
                  variant={selectedCylinder?._id === item._id ? "primary" : "secondary"}
                  onClick={() => handleCylinderSelect(item)}
                  size="small"
                  disabled={item.emptyQty <= 0}
                />
              ))}
            </div>
          </>
        )}
        {selectedCylinder && (
          <div className="bg-indigo-50 p-3 rounded-xl mb-4 border border-indigo-200">
            <p className="font-bold">{selectedCylinder.cylinderSize}</p>
            <p className="text-sm">Empty available: {selectedCylinder.emptyQty}</p>
            <p className="text-sm">Filled: {selectedCylinder.filledQty}</p>
          </div>
        )}
        <Field
          label="Number of Empty Cylinders to Receive"
          value={emptyQty}
          onChange={(e) => setEmptyQty(e.target.value)}
          placeholder="Enter quantity"
          type="number"
          icon={<FaCube />}
        />
        <Button
          title="Receive Empty Cylinders"
          onClick={receiveEmpty}
          loading={loading}
          icon={<FaCheck />}
          className="w-full mt-3"
        />
      </Card>
    </Screen>
  );
}