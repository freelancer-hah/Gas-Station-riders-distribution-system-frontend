import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify";
import { 
  Screen, Card, Field, Button, SectionTitle, 
  ErrorText, SuccessText, Badge 
} from "../../components/UI";
import { 
  FaList, FaUser, FaBox, FaPlus, FaTrash, 
  FaCheck, FaCube, FaCashRegister, FaSync, 
  FaFileInvoice, FaSearch, FaTimes, FaMinus, FaPlus as FaPlusIcon
} from "react-icons/fa";

export default function CreateInvoice() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const [inventory, setInventory] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [cylinderSize, setCylinderSize] = useState("");
  const [quantity, setQuantity] = useState(1); // changed to number
  const [ratePerKg, setRatePerKg] = useState("");
  const [items, setItems] = useState([]);
  const [amountPaid, setAmountPaid] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingInventory, setLoadingInventory] = useState(true);
  const [lastCreatedInvoice, setLastCreatedInvoice] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  // Click outside dropdown to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoadingInventory(true);
    setError("");
    try {
      const custRes = await api.get("/customers");
      setCustomers(custRes.data || []);
      setFilteredCustomers(custRes.data || []);
      const invRes = await api.get("/inventory/rider/me");
      setInventory(invRes.data || []);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to load data";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoadingInventory(false);
    }
  };

  const availableInventory = inventory.filter(item => (item.filledQty || 0) > 0);

  const getInventoryItem = (size) => {
    return inventory.find(i => i.cylinderSize.toLowerCase() === size.toLowerCase());
  };

  const handleCylinderSelect = (size) => {
    setCylinderSize(size);
    const item = getInventoryItem(size);
    if (item && item.ratePerKg > 0) {
      setRatePerKg(item.ratePerKg.toString());
    }
    setQuantity(1); // reset quantity when cylinder changes
  };

  // Customer search handler
  const handleCustomerSearch = (e) => {
    const value = e.target.value;
    setCustomerSearch(value);
    if (value.trim().length > 0) {
      const filtered = customers.filter(c => 
        c.name.toLowerCase().includes(value.toLowerCase()) ||
        c.phone.includes(value)
      );
      setFilteredCustomers(filtered);
      setShowDropdown(true);
    } else {
      setFilteredCustomers(customers);
      setShowDropdown(false);
    }
  };

  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.name);
    setShowDropdown(false);
  };

  const clearCustomerSelection = () => {
    setSelectedCustomer(null);
    setCustomerSearch("");
    setFilteredCustomers(customers);
    setShowDropdown(false);
  };

  // Quantity controls
  const increaseQuantity = () => {
    setQuantity(prev => prev + 1);
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const addItem = () => {
    setError("");
    const invItem = getInventoryItem(cylinderSize);
    if (!invItem) {
      setError("Cylinder size not found in your inventory");
      toast.error("Cylinder size not found in your inventory");
      return;
    }
    if (invItem.filledQty < quantity) {
      const msg = `Insufficient stock. Available: ${invItem.filledQty}`;
      setError(msg);
      toast.error(msg);
      return;
    }
    if (!ratePerKg || Number(ratePerKg) <= 0) {
      setError("Please enter valid rate per kg");
      toast.error("Please enter valid rate per kg");
      return;
    }
    const qty = quantity;
    const rate = Number(ratePerKg);
    const weightPerCylinder = invItem.weightKg || 0;
    const totalWeightKg = weightPerCylinder * qty;
    const lineTotal = totalWeightKg * rate;
    const existingIndex = items.findIndex(i => i.cylinderSize === invItem.cylinderSize);
    if (existingIndex >= 0) {
      const updatedItems = [...items];
      const existing = updatedItems[existingIndex];
      const newQty = existing.quantity + qty;
      const newTotalWeight = weightPerCylinder * newQty;
      updatedItems[existingIndex] = {
        ...existing,
        quantity: newQty,
        totalWeightKg: newTotalWeight,
        lineTotal: newTotalWeight * rate,
        ratePerKg: rate,
      };
      setItems(updatedItems);
    } else {
      setItems([
        ...items,
        {
          cylinderSize: invItem.cylinderSize,
          weightKg: weightPerCylinder,
          quantity: qty,
          ratePerKg: rate,
          totalWeightKg,
          lineTotal,
        },
      ]);
    }
    // Reset quantity to 1 after adding
    setQuantity(1);
    setCylinderSize("");
    setRatePerKg("");
    toast.success(`Added ${qty} cylinder(s) of ${invItem.cylinderSize}`);
  };

  const removeItem = (idx) => {
    setItems(items.filter((_, i) => i !== idx));
    toast.info("Item removed");
  };

  const subTotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const previousBalance = selectedCustomer?.outstandingBalance || 0;
  const grandTotal = subTotal + previousBalance;

  const submitInvoice = async () => {
    setError("");
    setSuccess("");
    if (!selectedCustomer) {
      setError("Please select a customer");
      toast.error("Please select a customer");
      return;
    }
    if (items.length === 0) {
      setError("Add at least one cylinder item");
      toast.error("Add at least one cylinder item");
      return;
    }
    for (const item of items) {
      if (!item.cylinderSize || !item.weightKg || !item.quantity || !item.ratePerKg) {
        setError("Invalid item data. Please re-add items.");
        toast.error("Invalid item data. Please re-add items.");
        return;
      }
    }
    setLoading(true);
    try {
      const payload = {
        customer: selectedCustomer._id,
        items: items.map(item => ({
          cylinderSize: item.cylinderSize,
          weightKg: item.weightKg,
          quantity: item.quantity,
          ratePerKg: item.ratePerKg,
        })),
        amountPaid: Number(amountPaid || 0),
      };
      const res = await api.post("/invoices", payload);
      
      const invoice = res.data.invoice;
      setLastCreatedInvoice(invoice);
      setShowPreview(true);
      
      toast.success(`Invoice ${invoice.invoiceNumber} created successfully!`);
      setSuccess(`✅ Invoice ${invoice.invoiceNumber} created successfully!`);
      setItems([]);
      setAmountPaid("");
      setSelectedCustomer(null);
      setCustomerSearch("");
      setFilteredCustomers(customers);
      setShowDropdown(false);
      loadData();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to create invoice";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const invItem = getInventoryItem(cylinderSize);
  const weight = invItem?.weightKg || 0;
  const qty = quantity;
  const rate = Number(ratePerKg) || 0;
  const totalWeight = weight * qty;
  const previewTotal = totalWeight * rate;

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaUser />}>Select Customer</SectionTitle>
        <Button title="Refresh" variant="secondary" onClick={loadData} size="small" icon={<FaSync />} />
      </div>
      <Card>
        <ErrorText>{error}</ErrorText>
        <SuccessText>{success}</SuccessText>
        
        {/* Customer Search with Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <div className="flex items-center border border-gray-300 rounded-lg bg-white px-3 py-1 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
            <FaSearch className="text-gray-400 mr-2" />
            <input
              ref={searchRef}
              type="text"
              className="flex-1 py-2 outline-none bg-transparent text-gray-800"
              placeholder="Search customer by name or phone..."
              value={customerSearch}
              onChange={handleCustomerSearch}
              onFocus={() => {
                if (customerSearch.trim().length > 0) {
                  setShowDropdown(true);
                }
              }}
            />
            {customerSearch && (
              <button
                type="button"
                onClick={clearCustomerSelection}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <FaTimes />
              </button>
            )}
          </div>
          
          {showDropdown && filteredCustomers.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto z-50">
              {filteredCustomers.map((c) => (
                <button
                  key={c._id}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-0 transition-colors"
                  onClick={() => selectCustomer(c)}
                >
                  <div className="font-medium text-gray-800">{c.name}</div>
                  <div className="text-sm text-gray-500">{c.phone}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {selectedCustomer && (
          <div className="bg-gray-100 p-3 rounded-lg mt-3">
            <p className="font-bold text-gray-800">{selectedCustomer.name}</p>
            <p className="text-sm text-gray-500">Phone: {selectedCustomer.phone}</p>
            <p className="text-sm text-gray-500">Previous balance: {formatMoney(selectedCustomer.outstandingBalance || 0)}</p>
          </div>
        )}
      </Card>

      <SectionTitle icon={<FaCube />}>My Inventory</SectionTitle>
      {loadingInventory ? (
        <Card><p className="text-gray-500">Loading inventory...</p></Card>
      ) : availableInventory.length === 0 ? (
        <Card><div className="text-center py-4 text-gray-500">No inventory available. Contact admin.</div></Card>
      ) : (
        <div className="flex flex-wrap gap-2 mb-4">
          {availableInventory.map((item) => (
            <button
              key={item._id}
              onClick={() => handleCylinderSelect(item.cylinderSize)}
              className={`p-3 rounded-lg border ${
                cylinderSize === item.cylinderSize ? "bg-blue-600 text-white border-blue-600" : "bg-gray-100 border-gray-300 hover:bg-gray-200"
              } flex-1 min-w-[80px] text-center transition-colors`}
            >
              <p className="font-bold">{item.cylinderSize}</p>
              <p className="text-xs">Stock: {item.filledQty}</p>
              <p className="text-xs">{item.weightKg || 0}kg/cyl</p>
              {item.ratePerKg > 0 && <p className="text-xs">Rate: Rs.{item.ratePerKg}/kg</p>}
            </button>
          ))}
        </div>
      )}

      <SectionTitle icon={<FaPlus />}>Add Cylinder Item</SectionTitle>
      <Card>
        <Field
          label="Cylinder Size"
          value={cylinderSize}
          onChange={(e) => setCylinderSize(e.target.value)}
          placeholder="Select from inventory above"
          icon={<FaCube />}
        />
        {cylinderSize && getInventoryItem(cylinderSize) && (
          <>
            <p className="text-sm text-gray-500">Available: {getInventoryItem(cylinderSize).filledQty} cylinders</p>
            <p className="text-sm text-gray-500">Weight: {getInventoryItem(cylinderSize).weightKg} kg per cylinder</p>
          </>
        )}
        
        {/* Quantity with + and - buttons */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Number of Cylinders</label>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={decreaseQuantity}
              disabled={quantity <= 1}
              className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <FaMinus />
            </button>
            <span className="text-2xl font-bold text-gray-800 min-w-[40px] text-center">{quantity}</span>
            <button
              type="button"
              onClick={increaseQuantity}
              className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors"
            >
              <FaPlusIcon />
            </button>
          </div>
        </div>

        <Field
          label="Rate per kg (Rs.)"
          value={ratePerKg}
          onChange={(e) => setRatePerKg(e.target.value)}
          placeholder="Auto-filled from purchase"
          type="number"
          icon={<FaCashRegister />}
        />
        {quantity > 0 && ratePerKg && cylinderSize && getInventoryItem(cylinderSize) && (
          <div className="bg-blue-50 p-3 rounded-lg mt-2">
            <p className="text-sm text-gray-500">Calculation: {weight}kg × {quantity} = {totalWeight}kg × Rs.{rate}/kg</p>
            <p className="font-bold text-blue-600">Total: {formatMoney(previewTotal)}</p>
            <p className="text-xs text-gray-500">Total Gas: {totalWeight} kg</p>
          </div>
        )}
        <Button title="Add Item" variant="secondary" onClick={addItem} icon={<FaPlus />} className="w-full mt-2" />
      </Card>

      {items.length > 0 && (
        <>
          <SectionTitle icon={<FaList />}>Invoice Items</SectionTitle>
          {items.map((it, idx) => (
            <Card key={idx}>
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-800">{it.cylinderSize}</span>
                <Badge variant="primary">x{it.quantity}</Badge>
              </div>
              <p className="text-sm text-gray-500">Total weight: {it.totalWeightKg} kg | Rate: Rs.{it.ratePerKg}/kg</p>
              <p className="font-semibold text-gray-800">Line total: {formatMoney(it.lineTotal)}</p>
              <Button
                title="Remove"
                variant="danger"
                onClick={() => removeItem(idx)}
                icon={<FaTrash />}
                size="small"
                className="mt-2"
              />
            </Card>
          ))}

          <Card>
            <div className="flex justify-between">
              <span className="text-gray-500">Sub Total</span>
              <span>{formatMoney(subTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Previous Balance</span>
              <span className="text-red-600">{formatMoney(previousBalance)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-300 pt-2 mt-2">
              <span className="font-bold text-gray-800">Grand Total</span>
              <span className="font-bold text-blue-600">{formatMoney(grandTotal)}</span>
            </div>
            <Field
              label="Amount Paid Now (optional)"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              type="number"
              icon={<FaCashRegister />}
              className="mt-2"
            />
          </Card>

          <Button
            title="Generate Invoice"
            onClick={submitInvoice}
            loading={loading}
            icon={<FaCheck />}
            className="w-full mb-4"
          />
        </>
      )}

      {/* ===== INVOICE PREVIEW MODAL ===== */}
      {showPreview && lastCreatedInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="text-center mb-4">
              <p className="text-sm text-gray-500">✅ Invoice Created</p>
              <h2 className="text-2xl font-extrabold text-blue-600">
                #{lastCreatedInvoice.invoiceNumber}
              </h2>
              <Badge
                variant={
                  lastCreatedInvoice.status === "paid"
                    ? "success"
                    : lastCreatedInvoice.status === "partial"
                    ? "warning"
                    : "danger"
                }
              >
                {lastCreatedInvoice.status?.toUpperCase() || "UNPAID"}
              </Badge>
            </div>

            <div className="mb-3">
              <p className="font-semibold">Customer: {lastCreatedInvoice.customer?.name || "N/A"}</p>
              <p className="text-sm text-gray-500">Phone: {lastCreatedInvoice.customer?.phone || "N/A"}</p>
            </div>

            <div className="bg-gray-100 rounded-lg p-3 mb-4">
              {lastCreatedInvoice.items?.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between py-1 border-b border-gray-200 last:border-0"
                >
                  <div>
                    <span className="font-semibold">{item.cylinderSize}</span>
                    <span className="text-sm text-gray-500 ml-2">
                      {item.quantity} cylinders × {item.weightKg}kg
                    </span>
                  </div>
                  <span className="font-semibold">{formatMoney(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Sub Total</span>
                <span>{formatMoney(lastCreatedInvoice.subTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Previous Balance</span>
                <span className="text-red-600">{formatMoney(lastCreatedInvoice.previousBalance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Amount Paid</span>
                <span className="text-green-600">{formatMoney(lastCreatedInvoice.amountPaid)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-300 pt-2 mt-2">
                <span className="font-bold text-gray-800">Grand Total</span>
                <span className="font-bold text-blue-600">{formatMoney(lastCreatedInvoice.grandTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Remaining Balance</span>
                <span className={`font-bold ${lastCreatedInvoice.remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatMoney(lastCreatedInvoice.remainingBalance)}
                </span>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                title="📄 View Full Invoice"
                onClick={() => {
                  setShowPreview(false);
                  navigate(`/rider/invoice-detail/${lastCreatedInvoice._id}`);
                }}
                icon={<FaFileInvoice />}
                className="flex-1"
              />
              <Button
                title="Close"
                variant="secondary"
                onClick={() => setShowPreview(false)}
                className="flex-1"
              />
            </div>
          </div>
        </div>
      )}
    </Screen>
  );
}