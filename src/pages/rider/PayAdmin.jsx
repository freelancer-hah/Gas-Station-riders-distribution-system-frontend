import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, Field, Button, SectionTitle, ErrorText, SuccessText, Badge } from "../../components/UI";
import { FaClock, FaMoneyBill, FaBuilding, FaPhone, FaFileAlt, FaCheck, FaSync } from "react-icons/fa";

const METHODS = ["cash", "bank_transfer", "jazzcash", "easypaisa", "cheque"];

export default function PayAdmin() {
  const [riderData, setRiderData] = useState(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await api.get("/riders/my-balance");
      setRiderData(res.data);
    } catch (err) {
      setError("Failed to load your balance");
      toast.error("Failed to load balance");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.info("Balance refreshed");
  };

  const processPayment = async () => {
    setLoading(true);
    try {
      const res = await api.post("/riders/pay-admin", {
        amount: Number(amount),
        method,
        notes,
      });
      toast.success(`Payment of ${formatMoney(Number(amount))} recorded successfully`);
      setSuccess(`✅ Payment of ${formatMoney(Number(amount))} recorded successfully`);
      setAmount("");
      setNotes("");
      loadData();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to record payment";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const submitPayment = async () => {
    setError("");
    setSuccess("");
    if (!amount || Number(amount) <= 0) {
      setError("Please enter valid amount");
      toast.error("Please enter valid amount");
      return;
    }
    if (Number(amount) > (riderData?.outstandingBalance || 0)) {
      if (!confirm(`Your outstanding balance is ${formatMoney(riderData?.outstandingBalance || 0)}. Do you want to continue?`)) return;
    }
    await processPayment();
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaMoneyBill />}>Pay to Admin</SectionTitle>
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
        <div className="bg-blue-50 p-4 rounded-lg text-center mb-4">
          <p className="text-sm text-gray-500">Your Outstanding Balance</p>
          <p
            className={`text-3xl font-extrabold ${
              (riderData?.outstandingBalance || 0) > 0 ? "text-red-600" : "text-green-600"
            }`}
          >
            {formatMoney(riderData?.outstandingBalance || 0)}
          </p>
          <p className="text-sm text-gray-500">Total Purchased: {formatMoney(riderData?.totalPurchased || 0)}</p>
          <p className="text-sm text-gray-500">Total Paid: {formatMoney(riderData?.totalPaid || 0)}</p>
        </div>
        <Field
          label="Amount to Pay (Rs.)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          type="number"
          icon={<FaMoneyBill />}
        />
        <p className="text-sm font-semibold text-gray-600 mt-2 mb-1">Payment Method:</p>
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
          title="Pay Now"
          onClick={submitPayment}
          loading={loading}
          icon={<FaCheck />}
          className="w-full"
        />
      </Card>

      <SectionTitle icon={<FaClock />}>Payment History</SectionTitle>
      {riderData?.payments?.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center">No payment history yet.</p>
        </Card>
      ) : (
        (riderData?.payments || []).slice(0, 10).map((p, idx) => (
          <Card key={idx}>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-800">{formatMoney(p.totalAmount || p.amount || 0)}</span>
              <Badge variant="primary">{p.method || "cash"}</Badge>
            </div>
            <p className="text-sm text-gray-500">{new Date(p.createdAt || p.transactionDate).toLocaleDateString()}</p>
            {p.notes && <p className="text-sm text-gray-500">{p.notes}</p>}
          </Card>
        ))
      )}
    </Screen>
  );
}