import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, SectionTitle, StatBox, ErrorText, Button, Field, SuccessText, Badge, LoadingSpinner } from "../../components/UI";
import {
  FaCube,
  FaPlus,
  FaList,
  FaCheck,
  FaTimes,
  FaHashtag,
  FaCashRegister,
  FaSync,
} from "react-icons/fa";
import { FaWeightScale } from "react-icons/fa6";

export default function AdminInventory() {
  const [inventory, setInventory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newSize, setNewSize] = useState("");
  const [newWeight, setNewWeight] = useState("");
  const [newFilled, setNewFilled] = useState("");
  const [newRate, setNewRate] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [pageLoading, setPageLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const res = await api.get("/admin/inventory");
      setInventory(res.data);
      setError("");
    } catch (err) {
      setError("Failed to load inventory");
      toast.error("Failed to load inventory");
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.info("Inventory refreshed");
  };

  const addInventory = async () => {
    setError("");
    setSuccess("");
    if (!newSize || !newWeight) {
      setError("Cylinder size and weight are required");
      toast.error("Cylinder size and weight are required");
      return;
    }
    setLoading(true);
    try {
      await api.post("/admin/inventory", {
        cylinderSize: newSize.trim(),
        weightKg: Number(newWeight),
        filledQty: Number(newFilled) || 0,
        saleRatePerKg: Number(newRate) || 0,
      });
      toast.success(`✅ Added ${newSize} to inventory`);
      setSuccess(`✅ Added ${newSize} to inventory`);
      setNewSize("");
      setNewWeight("");
      setNewFilled("");
      setNewRate("");
      setShowAdd(false);
      loadData();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to add inventory";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const totalFilled = inventory.reduce((sum, item) => sum + item.filledQty, 0);
  const totalEmpty = inventory.reduce((sum, item) => sum + item.emptyQty, 0);

  if (pageLoading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaCube />}>My Inventory</SectionTitle>
        <Button
          title="Refresh"
          variant="secondary"
          onClick={onRefresh}
          loading={refreshing}
          size="small"
          icon={<FaSync />}
        />
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-4">
        <StatBox label="Total Filled" value={totalFilled} accent="#10B981" icon={<FaCheck />} />
        <StatBox label="Total Empty" value={totalEmpty} accent="#EF4444" icon={<FaTimes />} />
      </div>

      <Button
        title={showAdd ? "Cancel" : "Add Cylinder Size"}
        variant={showAdd ? "secondary" : "primary"}
        onClick={() => setShowAdd(!showAdd)}
        icon={showAdd ? <FaTimes /> : <FaPlus />}
        className="w-full my-3"
      />

      {showAdd && (
        <Card>
          <SuccessText>{success}</SuccessText>
          <Field
            label="Cylinder Size"
            value={newSize}
            onChange={(e) => setNewSize(e.target.value)}
            placeholder="e.g. 48KG"
            icon={<FaCube />}
          />
          <Field
            label="Weight (kg)"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            placeholder="e.g. 48"
            type="number"
            icon={<FaWeightScale />}
          />
          <Field
            label="Initial Filled Quantity"
            value={newFilled}
            onChange={(e) => setNewFilled(e.target.value)}
            placeholder="0"
            type="number"
            icon={<FaHashtag />}
          />
          <Field
            label="Sale Rate per kg (Rs.)"
            value={newRate}
            onChange={(e) => setNewRate(e.target.value)}
            placeholder="0"
            type="number"
            icon={<FaCashRegister />}
          />
          <Button
            title="Add to Inventory"
            onClick={addInventory}
            loading={loading}
            icon={<FaCheck />}
            className="w-full"
          />
        </Card>
      )}

      <SectionTitle icon={<FaList />}>Current Stock</SectionTitle>
      {inventory.length === 0 ? (
        <Card>
          <p className="text-gray-500">No inventory items. Add your first cylinder size above.</p>
        </Card>
      ) : (
        inventory.map((item) => (
          <Card key={item._id}>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{item.cylinderSize}</p>
                <p className="text-sm text-gray-500">{item.weightKg} kg/cylinder</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-emerald-600">Filled: {item.filledQty}</p>
                <p className="font-bold text-red-600">Empty: {item.emptyQty}</p>
              </div>
            </div>
            {item.saleRatePerKg > 0 && (
              <p className="text-sm text-gray-500 mt-1">Sale Rate: Rs. {item.saleRatePerKg}/kg</p>
            )}
            {item.filledQty <= item.lowStockThreshold && (
              <Badge variant="danger" className="mt-2">
                Low Stock!
              </Badge>
            )}
          </Card>
        ))
      )}
    </Screen>
  );
}