import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import { toast } from "react-toastify"; // <-- Import toast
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
import {
  FaUser,
  FaPhone,
  FaMoneyBill,
  FaCashRegister,
  FaCheck,
  FaBuilding,
  FaMobile,
  FaFileAlt,
  FaSync,
} from "react-icons/fa";

const METHODS = ["cash", "bank_transfer", "jazzcash", "easypaisa", "cheque"];

export default function AdminRecordPayment() {
  const [riders, setRiders] = useState([]);
  const [selectedRider, setSelectedRider] = useState(null);
  const [riderLedger, setRiderLedger] = useState(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const loadRiders = useCallback(async () => {
    try {
      const res = await api.get("/riders");
      setRiders(res.data || []);
    } catch (err) {
      setError("Failed to load riders");
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRiders();
  }, [loadRiders]);

  const loadRiderLedger = async (riderId) => {
    try {
      const res = await api.get(`/admin/rider-ledger/${riderId}`);
      setRiderLedger(res.data);
    } catch (err) {
      setError("Failed to load rider ledger");
    }
  };

  const handleRiderSelect = (rider) => {
    setSelectedRider(rider);
    setAmount("");
    setError("");
    setSuccess("");
    loadRiderLedger(rider._id);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRiders();
    if (selectedRider) await loadRiderLedger(selectedRider._id);
    setRefreshing(false);
  };

  const recordPayment = async () => {
    setError("");
    setSuccess("");
    if (!selectedRider) {
      setError("Please select a rider");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError("Please enter valid amount");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/admin/record-payment", {
        riderId: selectedRider._id,
        amount: Number(amount),
        method,
        notes,
      });
      
      // Success Toast
      toast.success(
        `Payment of Rs. ${Number(amount).toLocaleString()} recorded from ${selectedRider.name}! Remaining outstanding: Rs. ${res.data.ledger.outstandingBalance.toLocaleString()}`
      );
      
      setSuccess(
        `✅ Payment of Rs. ${Number(amount).toLocaleString()} recorded from ${selectedRider.name}`
      );
      setAmount("");
      setNotes("");
      loadRiderLedger(selectedRider._id);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to record payment";
      setError(msg);
      toast.error(msg); // Error Toast
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;

  if (pageLoading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaCashRegister />}>Record Payment from Rider</SectionTitle>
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
        {selectedRider && riderLedger && (
          <div className="bg-gray-50 p-4 rounded-xl mb-4 border border-gray-200">
            <p className="font-bold text-gray-800">{selectedRider.name}</p>
            <p className="text-sm text-gray-500">Phone: {selectedRider.phone}</p>
            <div className="flex justify-between mt-2">
              <span className="text-gray-500">Total Purchased:</span>
              <span className="font-semibold">{formatMoney(riderLedger?.ledger?.totalPurchased || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total Paid:</span>
              <span className="font-semibold text-emerald-600">
                {formatMoney(riderLedger?.ledger?.totalPaid || 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Outstanding:</span>
              <span
                className={`font-bold ${
                  (riderLedger?.ledger?.outstandingBalance || 0) > 0 ? "text-red-600" : "text-emerald-600"
                }`}
              >
                {formatMoney(riderLedger?.ledger?.outstandingBalance || 0)}
              </span>
            </div>
          </div>
        )}
        <Field
          label="Amount (Rs.)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          type="number"
          icon={<FaMoneyBill />}
        />
        <p className="text-sm font-semibold text-gray-700 mt-2 mb-1">Payment Method:</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {METHODS.map((m) => (
            <Button
              key={m}
              title={m.replace("_", " ")}
              variant={method === m ? "primary" : "secondary"}
              onClick={() => setMethod(m)}
              size="small"
              className="px-3 py-1"
            />
          ))}
        </div>
        <Field
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Payment reference"
          icon={<FaFileAlt />}
        />
        <Button
          title="Record Payment"
          onClick={recordPayment}
          loading={loading}
          icon={<FaCheck />}
          className="w-full"
        />
      </Card>
    </Screen>
  );
}