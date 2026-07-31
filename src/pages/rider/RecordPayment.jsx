import React, { useEffect, useState } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, Field, Button, SectionTitle, ErrorText } from "../../components/UI";
import { FaUser, FaMoneyBill, FaCheck, FaBuilding, FaPhone, FaFileAlt } from "react-icons/fa";

const METHODS = ["cash", "bank_transfer", "jazzcash", "easypaisa", "cheque"];

export default function RecordPayment() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/customers");
        setCustomers(res.data);
      } catch (err) {
        setError("Failed to load customers");
      }
    })();
  }, []);

  const submit = async () => {
    setError("");
    setSuccess("");
    if (!selectedCustomer || !amount) {
      setError("Select a customer and enter an amount");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/payments/customer", {
        customerId: selectedCustomer._id,
        amount: Number(amount),
        method,
        notes,
      });
      toast.success(`Payment recorded. New outstanding: Rs. ${Number(res.data.customerOutstanding).toLocaleString()}`);
      setSuccess(`Payment recorded. New outstanding: Rs. ${Number(res.data.customerOutstanding).toLocaleString()}`);
      setAmount("");
      setNotes("");
      setSelectedCustomer({ ...selectedCustomer, outstandingBalance: res.data.customerOutstanding });
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to record payment";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <SectionTitle icon={<FaMoneyBill />}>Receive Customer Payment</SectionTitle>
      <Card>
        <ErrorText>{error}</ErrorText>
        {success && <div className="text-green-600 mb-3">{success}</div>}
        <p className="text-sm font-semibold text-gray-600 mb-2">Select Customer:</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {customers.map((c) => (
            <Button key={c._id} title={c.name} variant={selectedCustomer?._id === c._id ? "primary" : "secondary"} onClick={() => setSelectedCustomer(c)} size="small" />
          ))}
        </div>
        {selectedCustomer && (
          <p className="text-sm text-gray-500 mb-3">Current outstanding: Rs. {Number(selectedCustomer.outstandingBalance || 0).toLocaleString()}</p>
        )}
        <Field label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} type="number" icon={<FaMoneyBill />} />
        <p className="text-sm font-semibold text-gray-600 mt-2 mb-1">Payment Method:</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {METHODS.map((m) => (
            <Button key={m} title={m.replace("_", " ")} variant={method === m ? "primary" : "secondary"} onClick={() => setMethod(m)} size="small" className="px-3 py-1" />
          ))}
        </div>
        <Field label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} icon={<FaFileAlt />} />
        <Button title="Record Payment" onClick={submit} loading={loading} icon={<FaCheck />} className="w-full" />
      </Card>
    </Screen>
  );
}