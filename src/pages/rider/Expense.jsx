import React, { useState } from "react";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, Field, Button, SectionTitle, ErrorText } from "../../components/UI";
import { FaReceipt, FaCheck, FaDollarSign, FaInfo } from "react-icons/fa";

const CATEGORIES = ["diesel", "lunch", "salary", "vehicle_maintenance", "other"];

export default function Expense() {
  const [category, setCategory] = useState("diesel");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    setSuccess("");
    if (!amount) { setError("Enter an amount"); return; }
    setLoading(true);
    try {
      await api.post("/expenses", { category, amount: Number(amount), description });
      toast.success("Expense recorded successfully");
      setSuccess("Expense recorded successfully");
      setAmount("");
      setDescription("");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to record expense";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <SectionTitle icon={<FaReceipt />}>Record Daily Expense</SectionTitle>
      <Card>
        <ErrorText>{error}</ErrorText>
        {success && <div className="text-green-600 mb-3">{success}</div>}
        <p className="text-sm font-semibold text-gray-600 mb-2">Category:</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {CATEGORIES.map((c) => (
            <Button key={c} title={c.replace("_", " ")} variant={category === c ? "primary" : "secondary"} onClick={() => setCategory(c)} size="small" className="px-3 py-1" />
          ))}
        </div>
        <Field label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} type="number" icon={<FaDollarSign />} />
        <Field label="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} icon={<FaInfo />} />
        <Button title="Record Expense" onClick={submit} loading={loading} icon={<FaCheck />} className="w-full" />
      </Card>
    </Screen>
  );
}