import React, { useCallback, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify"; // <-- Import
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
  FaBalanceScale,
  FaCube,
  FaCashRegister,
  FaCheck,
  FaSync,
} from "react-icons/fa";

export default function SellToRider() {
  const navigate = useNavigate();
  const [riders, setRiders] = useState([]);
  const [selectedRider, setSelectedRider] = useState(null);
  const [cylinderWeight, setCylinderWeight] = useState("");
  const [noOfCylinders, setNoOfCylinders] = useState("");
  const [ratePerKg, setRatePerKg] = useState("");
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

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRiders();
    setRefreshing(false);
  };

  const sellToRider = async () => {
    setError("");
    setSuccess("");
    if (!selectedRider) {
      setError("Please select a rider");
      return;
    }
    if (!cylinderWeight || Number(cylinderWeight) <= 0) {
      setError("Please enter valid cylinder weight");
      return;
    }
    if (!noOfCylinders || Number(noOfCylinders) <= 0) {
      setError("Please enter valid number of cylinders");
      return;
    }
    if (!ratePerKg || Number(ratePerKg) <= 0) {
      setError("Please enter valid rate per kg");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/admin/sell-to-rider", {
        riderId: selectedRider._id,
        weightKg: Number(cylinderWeight),
        filledQty: Number(noOfCylinders),
        ratePerKg: Number(ratePerKg),
      });
      
      toast.success(
        `Sold ${noOfCylinders} cylinders of ${cylinderWeight}kg to ${selectedRider.name}`
      );
      
      setSuccess(
        `✅ Sold ${noOfCylinders} cylinders of ${cylinderWeight}kg to ${selectedRider.name}`
      );
      setCylinderWeight("");
      setNoOfCylinders("");
      setRatePerKg("");
      loadRiders();
      if (res.data.invoice) {
        navigate("/admin/sale-invoice", { state: { invoiceData: res.data.invoice } });
      } else {
        setError("Sale recorded, but no invoice was returned.");
      }
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to sell to rider";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const weight = Number(cylinderWeight) || 0;
  const qty = Number(noOfCylinders) || 0;
  const rate = Number(ratePerKg) || 0;
  const totalWeight = weight * qty;
  const totalAmount = totalWeight * rate;

  if (pageLoading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaCashRegister />}>Sell Cylinders to Rider</SectionTitle>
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
              onClick={() => setSelectedRider(r)}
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
        <div className="bg-indigo-50 p-4 rounded-xl mb-4 border border-indigo-200">
          <p className="font-bold text-indigo-700">📦 Enter Cylinder Details</p>
          <p className="text-sm text-gray-500">Admin can sell ANY cylinder size to rider</p>
        </div>
        <Field
          label="Cylinder Weight (kg) *"
          value={cylinderWeight}
          onChange={(e) => setCylinderWeight(e.target.value)}
          placeholder="e.g. 10, 25, 48"
          type="number"
          icon={<FaBalanceScale />}
        />
        <Field
          label="Number of Cylinders *"
          value={noOfCylinders}
          onChange={(e) => setNoOfCylinders(e.target.value)}
          placeholder="e.g. 5"
          type="number"
          icon={<FaCube />}
        />
        <Field
          label="Rate per kg (Rs.) *"
          value={ratePerKg}
          onChange={(e) => setRatePerKg(e.target.value)}
          placeholder="e.g. 10"
          type="number"
          icon={<FaCashRegister />}
        />
        {cylinderWeight && noOfCylinders && ratePerKg && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl mt-3">
            <p className="font-bold text-gray-800">📊 Sale Summary</p>
            <div className="flex justify-between">
              <span className="text-gray-500">Cylinder:</span>
              <span>{weight}kg</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total Gas:</span>
              <span>
                {weight}kg × {qty} = {totalWeight}kg
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Rate:</span>
              <span>Rs. {rate}/kg</span>
            </div>
            <div className="flex justify-between border-t border-gray-300 pt-2 mt-2">
              <span className="font-bold text-gray-800">Total Amount:</span>
              <span className="font-bold text-indigo-600">{formatMoney(totalAmount)}</span>
            </div>
          </div>
        )}
        <Button
          title="Sell to Rider"
          onClick={sellToRider}
          loading={loading}
          icon={<FaCheck />}
          className="w-full mt-4"
        />
      </Card>
    </Screen>
  );
}