import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify";
import {
  Screen,
  Card,
  SectionTitle,
  ErrorText,
  Badge,
  Button,
  LoadingSpinner,
} from "../../components/UI";
import {
  FaUser,
  FaChartBar,
  FaCube,
  FaList,
  FaArrowUp,
  FaArrowDown,
  FaMoneyBill,
  FaSync,
  FaFilter,
  FaExchangeAlt,
} from "react-icons/fa";

export default function RiderLedger() {
  const { riderId } = useParams();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    if (riderId) loadData();
  }, [riderId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/rider-ledger/${riderId}`);
      setData(res.data);
      setError("");
    } catch (err) {
      setError("Failed to load rider ledger");
      toast.error("Failed to load rider ledger");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    await loadData();
    toast.info("Ledger refreshed");
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const formatDate = (date) => new Date(date).toLocaleDateString();

  const getFilteredTransactions = () => {
    if (!data?.transactions) return [];
    if (filterType === "all") return data.transactions;
    return data.transactions.filter((t) => t.type === filterType);
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case "purchase":
        return <FaArrowDown className="text-red-600" />;
      case "return_empty":
        return <FaArrowUp className="text-emerald-600" />;
      case "payment":
        return <FaMoneyBill className="text-indigo-600" />;
      default:
        return <FaExchangeAlt className="text-gray-600" />;
    }
  };

  const filtered = getFilteredTransactions();

  if (loading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );
  if (!data)
    return (
      <Screen>
        <ErrorText>{error}</ErrorText>
      </Screen>
    );

  const { rider, ledger, inventory } = data;

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaUser />}>{rider?.name || "Rider"} Ledger</SectionTitle>
        <Button
          title="Refresh"
          variant="secondary"
          onClick={onRefresh}
          size="small"
          icon={<FaSync />}
        />
      </div>
      <Card>
        <p className="font-bold text-gray-800">{rider?.name}</p>
        <p className="text-sm text-gray-500">Phone: {rider?.phone}</p>
      </Card>

      <SectionTitle icon={<FaChartBar />}>Summary</SectionTitle>
      <Card>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-gray-500">Total Received</p>
            <p className="font-bold">{ledger?.totalFilledReceived || 0}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Sold</p>
            <p className="font-bold">{ledger?.totalFilledSold || 0}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Empty Returned</p>
            <p className="font-bold">{ledger?.totalEmptyReturned || 0}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Outstanding</p>
            <p
              className={`font-bold ${
                (ledger?.outstandingBalance || 0) > 0 ? "text-red-600" : "text-emerald-600"
              }`}
            >
              {formatMoney(ledger?.outstandingBalance || 0)}
            </p>
          </div>
        </div>
      </Card>

      <SectionTitle icon={<FaCube />}>Current Inventory</SectionTitle>
      {inventory?.length === 0 ? (
        <Card>
          <p className="text-gray-500">No inventory</p>
        </Card>
      ) : (
        inventory?.map((item) => (
          <Card key={item._id}>
            <div className="flex justify-between items-center">
              <span className="font-bold text-gray-800">{item.cylinderSize}</span>
              <div className="flex gap-2">
                <Badge variant="primary">{item.filledQty} Filled</Badge>
                <Badge variant="gray">{item.emptyQty} Empty</Badge>
              </div>
            </div>
            <p className="text-sm text-gray-500">{item.weightKg} kg/cylinder</p>
          </Card>
        ))
      )}

      <SectionTitle icon={<FaList />}>Transaction History</SectionTitle>
      <div className="flex flex-wrap gap-2 mb-4">
        <Button
          title="All"
          variant={filterType === "all" ? "primary" : "secondary"}
          onClick={() => setFilterType("all")}
          size="small"
        />
        <Button
          title="Purchases"
          variant={filterType === "purchase" ? "primary" : "secondary"}
          onClick={() => setFilterType("purchase")}
          size="small"
        />
        <Button
          title="Returns"
          variant={filterType === "return_empty" ? "primary" : "secondary"}
          onClick={() => setFilterType("return_empty")}
          size="small"
        />
        <Button
          title="Payments"
          variant={filterType === "payment" ? "primary" : "secondary"}
          onClick={() => setFilterType("payment")}
          size="small"
        />
      </div>
      {filtered.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center">No transactions found</p>
        </Card>
      ) : (
        filtered.map((t) => (
          <Card key={t._id}>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                {getTransactionIcon(t.type)}
                <span className="font-bold text-gray-800 capitalize">
                  {t.type.replace("_", " ")}
                </span>
              </div>
              <span className="text-xs text-gray-500">
                {formatDate(t.transactionDate || t.createdAt)}
              </span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-sm text-gray-500">{t.transactionNumber || t._id}</span>
              {t.totalAmount > 0 && (
                <span className="font-bold text-indigo-600">{formatMoney(t.totalAmount)}</span>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {t.cylinderSize} {t.filledQty > 0 ? `× ${t.filledQty}` : ""}
              {t.emptyQty > 0 ? ` × ${t.emptyQty} empty` : ""}
            </p>
            {t.notes && <p className="text-xs text-gray-500 mt-1">📝 {t.notes}</p>}
          </Card>
        ))
      )}
    </Screen>
  );
}