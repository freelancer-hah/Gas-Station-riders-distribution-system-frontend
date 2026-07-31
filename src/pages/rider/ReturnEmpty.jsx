import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, Field, Button, SectionTitle, ErrorText, SuccessText, Badge } from "../../components/UI";
import { FaList, FaCube, FaCheck, FaSync } from "react-icons/fa";

export default function ReturnEmpty() {
  const [inventory, setInventory] = useState([]);
  const [selectedCylinder, setSelectedCylinder] = useState(null);
  const [emptyQty, setEmptyQty] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadInventory = useCallback(async () => {
    try {
      const res = await api.get("/inventory/rider/me");
      const items = res.data.filter(item => (item.emptyQty || 0) > 0);
      setInventory(items);
    } catch (err) {
      setError("Failed to load inventory");
    }
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInventory();
    setRefreshing(false);
  };

  const handleCylinderSelect = (item) => {
    setSelectedCylinder(item);
    setEmptyQty("");
    setError("");
  };

  const returnEmpty = async () => {
    setError("");
    setSuccess("");
    if (!selectedCylinder) { setError("Please select a cylinder size"); return; }
    if (!emptyQty || Number(emptyQty) <= 0) { setError("Please enter valid quantity"); return; }
    if (Number(emptyQty) > selectedCylinder.emptyQty) {
      setError(`You only have ${selectedCylinder.emptyQty} empty cylinders to return`);
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/riders/return-empty", {
        cylinderSize: selectedCylinder.cylinderSize,
        emptyQty: Number(emptyQty),
      });
      toast.success(
        `Successfully returned ${emptyQty} empty cylinders of ${selectedCylinder.cylinderSize} to admin`
      );
      setSuccess(`✅ Successfully returned ${emptyQty} empty cylinders of ${selectedCylinder.cylinderSize} to admin`);
      setSelectedCylinder(null);
      setEmptyQty("");
      loadInventory();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to return empty cylinders";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaSync />}>Return Empty Cylinders to Admin</SectionTitle>
        <Button title="Refresh" variant="secondary" onClick={onRefresh} loading={refreshing} size="small" icon={<FaSync />} />
      </div>
      <Card>
        <ErrorText>{error}</ErrorText>
        <SuccessText>{success}</SuccessText>
        <p className="text-sm font-semibold text-gray-600 mb-2">Select Cylinder Size:</p>
        {inventory.length === 0 ? (
          <div className="bg-gray-100 p-4 rounded-lg text-center text-gray-500">
            <p>You don't have any empty cylinders to return.</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 mb-4">
            {inventory.map((item) => (
              <Button key={item._id} title={`${item.cylinderSize} (${item.emptyQty})`} variant={selectedCylinder?._id === item._id ? "primary" : "secondary"} onClick={() => handleCylinderSelect(item)} size="small" />
            ))}
          </div>
        )}
        {selectedCylinder && (
          <div className="bg-blue-50 p-3 rounded-lg mb-4">
            <p className="font-bold text-gray-800">{selectedCylinder.cylinderSize}</p>
            <div className="flex gap-4">
              <span>Filled: {selectedCylinder.filledQty}</span>
              <span className="font-bold text-red-600">Empty: {selectedCylinder.emptyQty}</span>
            </div>
          </div>
        )}
        <Field label="Number of Empty Cylinders to Return" value={emptyQty} onChange={(e) => setEmptyQty(e.target.value)} placeholder="Enter quantity" type="number" icon={<FaCube />} />
        <Button title="Return Empty Cylinders" onClick={returnEmpty} loading={loading} icon={<FaCheck />} className="w-full mt-3" disabled={!selectedCylinder} />
      </Card>

      <SectionTitle icon={<FaList />}>My Cylinder Summary</SectionTitle>
      {inventory.length === 0 ? (
        <Card><p className="text-gray-500 text-center">No cylinders in your inventory.</p></Card>
      ) : (
        inventory.map((item) => (
          <Card key={item._id}>
            <div className="flex justify-between items-center">
              <span className="font-bold text-gray-800">{item.cylinderSize}</span>
              <div className="flex gap-2">
                <Badge variant="primary">{item.filledQty} Filled</Badge>
                <Badge variant="danger">{item.emptyQty} Empty</Badge>
              </div>
            </div>
            <p className="text-sm text-gray-500">{item.weightKg} kg/cylinder</p>
          </Card>
        ))
      )}
    </Screen>
  );
}