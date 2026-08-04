import React, { useCallback, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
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
import {
  FaUser,
  FaBalanceScale,
  FaCube,
  FaCashRegister,
  FaCheck,
  FaSync,
  FaSearch,
  FaTimes,
  FaMinus,
  FaPlus,
} from "react-icons/fa";

export default function SellToRider() {
  const navigate = useNavigate();
  const [riders, setRiders] = useState([]);
  const [filteredRiders, setFilteredRiders] = useState([]);
  const [riderSearch, setRiderSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const [selectedRider, setSelectedRider] = useState(null);
  const [cylinderWeight, setCylinderWeight] = useState("");
  const [noOfCylinders, setNoOfCylinders] = useState(1); // number, default 1
  const [ratePerKg, setRatePerKg] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // Click outside dropdown to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadRiders = useCallback(async () => {
    try {
      const res = await api.get("/riders");
      setRiders(res.data || []);
      setFilteredRiders(res.data || []);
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

  // Rider search handler
  const handleRiderSearch = (e) => {
    const value = e.target.value;
    setRiderSearch(value);
    if (value.trim().length > 0) {
      const filtered = riders.filter(
        (r) =>
          r.name.toLowerCase().includes(value.toLowerCase()) ||
          r.phone.includes(value)
      );
      setFilteredRiders(filtered);
      setShowDropdown(true);
    } else {
      setFilteredRiders(riders);
      setShowDropdown(false);
    }
  };

  const selectRider = (rider) => {
    setSelectedRider(rider);
    setRiderSearch(rider.name);
    setShowDropdown(false);
    setError("");
    setSuccess("");
  };

  const clearRiderSelection = () => {
    setSelectedRider(null);
    setRiderSearch("");
    setFilteredRiders(riders);
    setShowDropdown(false);
  };

  // Quantity controls
  const increaseQuantity = () => {
    setNoOfCylinders((prev) => prev + 1);
  };

  const decreaseQuantity = () => {
    if (noOfCylinders > 1) {
      setNoOfCylinders((prev) => prev - 1);
    }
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
    if (!ratePerKg || Number(ratePerKg) <= 0) {
      setError("Please enter valid rate per kg");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/admin/sell-to-rider", {
        riderId: selectedRider._id,
        weightKg: Number(cylinderWeight),
        filledQty: noOfCylinders,
        ratePerKg: Number(ratePerKg),
      });

      toast.success(
        `Sold ${noOfCylinders} cylinders of ${cylinderWeight}kg to ${selectedRider.name}`
      );

      setSuccess(
        `✅ Sold ${noOfCylinders} cylinders of ${cylinderWeight}kg to ${selectedRider.name}`
      );
      // Clear form
      setCylinderWeight("");
      setNoOfCylinders(1);
      setRatePerKg("");
      setSelectedRider(null);
      setRiderSearch("");
      setFilteredRiders(riders);
      setShowDropdown(false);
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
  const qty = noOfCylinders;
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

        {/* Search Rider with Dropdown */}
        <p className="text-sm font-semibold text-gray-700 mb-2">Search Rider:</p>
        <div className="relative" ref={dropdownRef}>
          <div className="flex items-center border border-gray-300 rounded-lg bg-white px-3 py-1 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
            <FaSearch className="text-gray-400 mr-2" />
            <input
              ref={searchRef}
              type="text"
              className="flex-1 py-2 outline-none bg-transparent text-gray-800"
              placeholder="Search by name or phone..."
              value={riderSearch}
              onChange={handleRiderSearch}
              onFocus={() => {
                if (riderSearch.trim().length > 0) {
                  setShowDropdown(true);
                }
              }}
            />
            {riderSearch && (
              <button
                type="button"
                onClick={clearRiderSelection}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <FaTimes />
              </button>
            )}
          </div>

          {showDropdown && filteredRiders.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto z-50">
              {filteredRiders.map((r) => (
                <button
                  key={r._id}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-0 transition-colors"
                  onClick={() => selectRider(r)}
                >
                  <div className="font-medium text-gray-800">{r.name}</div>
                  <div className="text-sm text-gray-500">{r.phone}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {selectedRider && (
          <div className="bg-gray-50 p-3 rounded-xl mt-3 mb-4 border border-gray-200">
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

        {/* Quantity with + and - buttons */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Number of Cylinders *
          </label>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={decreaseQuantity}
              disabled={noOfCylinders <= 1}
              className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <FaMinus />
            </button>
            <span className="text-2xl font-bold text-gray-800 min-w-[40px] text-center">
              {noOfCylinders}
            </span>
            <button
              type="button"
              onClick={increaseQuantity}
              className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors"
            >
              <FaPlus />
            </button>
          </div>
        </div>

        <Field
          label="Rate per kg (Rs.) *"
          value={ratePerKg}
          onChange={(e) => setRatePerKg(e.target.value)}
          placeholder="e.g. 10"
          type="number"
          icon={<FaCashRegister />}
        />

        {cylinderWeight && noOfCylinders > 0 && ratePerKg && (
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