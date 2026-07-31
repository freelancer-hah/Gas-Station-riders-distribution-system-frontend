import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, SectionTitle, StatBox, ErrorText, Button } from "../../components/UI";
import { FaCube, FaCheckCircle, FaTimesCircle, FaSync } from "react-icons/fa";

export default function RiderInventory() {
  const [inventory, setInventory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.get("/inventory/rider/me");
      setInventory(res.data || []);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to load inventory";
      setError(msg);
      toast.error(msg);
      setInventory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
    toast.info("Inventory refreshed");
  };

  const totalFilled = inventory.reduce((sum, i) => sum + (i.filledQty || 0), 0);
  const totalEmpty = inventory.reduce((sum, i) => sum + (i.emptyQty || 0), 0);

  if (loading) return <div className="p-4 text-gray-600">Loading inventory...</div>;

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaCube />}>My Inventory</SectionTitle>
        <Button title="Refresh" variant="secondary" onClick={onRefresh} loading={refreshing} size="small" icon={<FaSync />} />
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-3">
        <StatBox label="Total Filled" value={totalFilled} accent="#24A148" icon={<FaCheckCircle />} />
        <StatBox label="Total Empty" value={totalEmpty} accent="#DA1E28" icon={<FaTimesCircle />} />
      </div>
      {inventory.length === 0 ? (
        <Card>
          <div className="text-center py-4 text-gray-500">
            <p>No inventory assigned to you yet.</p>
            <p className="text-sm">Contact admin to assign cylinders.</p>
            <Button title="Refresh" variant="secondary" onClick={onRefresh} size="small" className="mt-2" />
          </div>
        </Card>
      ) : (
        inventory.map((item) => (
          <Card key={item._id}>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{item.cylinderSize}</p>
                <div className="flex gap-4 text-sm">
                  <span><FaCheckCircle className="inline text-green-600 mr-1" /> Filled: {item.filledQty || 0}</span>
                  <span><FaTimesCircle className="inline text-red-600 mr-1" /> Empty: {item.emptyQty || 0}</span>
                </div>
              </div>
              <Button title="Return" variant="secondary" size="small" onClick={() => navigate("/rider/return-empty")} />
            </div>
          </Card>
        ))
      )}
    </Screen>
  );
}