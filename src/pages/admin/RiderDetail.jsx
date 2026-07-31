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
  FaPhone,
  FaChartBar,
  FaCube,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaExchangeAlt,
  FaSync,
} from "react-icons/fa";

export default function RiderDetail() {
  const { riderId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [riderId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/rider-ledger/${riderId}`);
      setData(res.data);
      setError("");
    } catch (err) {
      setError("Failed to load rider details");
      toast.error("Failed to load rider details");
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const formatDate = (date) => new Date(date).toLocaleDateString();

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

  const { rider, ledger, inventory, transactions } = data;

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaUser />}>{rider.name}</SectionTitle>
        <Button
          title="Refresh"
          variant="secondary"
          onClick={loadData}
          size="small"
          icon={<FaSync />}
        />
      </div>
      <Card>
        <p className="text-gray-500">Phone: {rider.phone}</p>
      </Card>

      <SectionTitle icon={<FaChartBar />}>Ledger Summary</SectionTitle>
      <Card>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-gray-500">Filled Received</p>
            <p className="font-bold">{ledger.totalFilledReceived}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Empty Returned</p>
            <p className="font-bold">{ledger.totalEmptyReturned}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Sold to Customers</p>
            <p className="font-bold">{ledger.totalFilledSold || 0}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Outstanding</p>
            <p
              className={`font-bold ${
                ledger.outstandingBalance > 0 ? "text-red-600" : "text-emerald-600"
              }`}
            >
              {formatMoney(ledger.outstandingBalance)}
            </p>
          </div>
        </div>
      </Card>

      <SectionTitle icon={<FaCube />}>Current Inventory</SectionTitle>
      {inventory.length === 0 ? (
        <Card>
          <p className="text-gray-500">No inventory</p>
        </Card>
      ) : (
        inventory.map((item) => (
          <Card key={item._id}>
            <div className="flex justify-between items-center">
              <span className="font-bold text-gray-800">{item.cylinderSize}</span>
              <div className="flex gap-2">
                <Badge variant="primary">{item.filledQty} Filled</Badge>
                <Badge variant="gray">{item.emptyQty} Empty</Badge>
              </div>
            </div>
            <p className="text-sm text-gray-500">{item.weightKg}kg/cylinder</p>
          </Card>
        ))
      )}

      <SectionTitle icon={<FaClock />}>Recent Transactions</SectionTitle>
      {transactions.length === 0 ? (
        <Card>
          <p className="text-gray-500">No transactions</p>
        </Card>
      ) : (
        transactions.slice(0, 20).map((t) => (
          <Card key={t._id}>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                {t.type === "purchase" ? (
                  <FaArrowDown className="text-red-600" />
                ) : t.type === "return_empty" ? (
                  <FaArrowUp className="text-emerald-600" />
                ) : (
                  <FaExchangeAlt className="text-indigo-600" />
                )}
                <span className="font-semibold text-gray-800 capitalize">
                  {t.type.replace("_", " ")}
                </span>
              </div>
              <Badge variant={t.type === "purchase" ? "danger" : "success"}>
                {t.type === "purchase" ? `+${t.filledQty}` : `+${t.emptyQty}`}
              </Badge>
            </div>
            <p className="text-sm text-gray-500">{t.cylinderSize}</p>
            {t.totalAmount > 0 && <p className="font-semibold">{formatMoney(t.totalAmount)}</p>}
            <p className="text-xs text-gray-500">{formatDate(t.transactionDate)}</p>
            {t.notes && <p className="text-xs text-gray-500">{t.notes}</p>}
          </Card>
        ))
      )}
    </Screen>
  );
}