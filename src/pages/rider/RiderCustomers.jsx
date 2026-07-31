import React, { useCallback, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, SectionTitle, Button } from "../../components/UI";
import { FaUsers, FaEye, FaSync } from "react-icons/fa";

export default function RiderCustomers() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/customers");
      setCustomers(res.data);
    } catch (err) {
      toast.error("Failed to load customers");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
    toast.info("Customers refreshed");
  };

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaUsers />}>My Customers</SectionTitle>
        <Button title="Refresh" variant="secondary" onClick={onRefresh} loading={refreshing} size="small" icon={<FaSync />} />
      </div>
      {customers.length === 0 && <p className="text-gray-500">No customers assigned to you yet.</p>}
      {customers.map((c) => (
        <Card key={c._id}>
          <p className="font-bold text-gray-800">{c.name}</p>
          <p className="text-sm text-gray-500">{c.phone}</p>
          <p className={`font-bold ${c.outstandingBalance > 0 ? "text-red-600" : "text-green-600"}`}>
            Outstanding: Rs. {Number(c.outstandingBalance || 0).toLocaleString()}
          </p>
          <Button title="View Ledger" variant="secondary" onClick={() => navigate(`/shared/customer-ledger/${c._id}`, { state: { customerName: c.name } })} icon={<FaEye />} className="mt-2" />
        </Card>
      ))}
    </Screen>
  );
}