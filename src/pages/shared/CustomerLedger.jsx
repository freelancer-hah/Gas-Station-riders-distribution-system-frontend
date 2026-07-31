import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import api from "../../api/client";
import { toast } from "react-toastify";
import { Screen, Card, SectionTitle, ErrorText, Button, Field } from "../../components/UI";
import { FaReceipt, FaMoneyBill, FaFilePdf, FaFilter, FaSync, FaPrint, FaCalendar } from "react-icons/fa";

export default function CustomerLedger() {
  const { customerId } = useParams();
  const location = useLocation();
  const customerNameFromState = location.state?.customerName;
  const [ledger, setLedger] = useState([]);
  const [outstanding, setOutstanding] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filteredLedger, setFilteredLedger] = useState([]);

  useEffect(() => {
    loadLedger();
  }, [customerId]);

  const loadLedger = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/customers/${customerId}/ledger`);
      setLedger(res.data.ledger);
      setFilteredLedger(res.data.ledger);
      setOutstanding(res.data.outstandingBalance);
      setError("");
    } catch (err) {
      setError("Failed to load ledger");
      toast.error("Failed to load ledger");
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = () => {
    if (!fromDate && !toDate) {
      setFilteredLedger(ledger);
      return;
    }
    const filtered = ledger.filter((entry) => {
      const entryDate = new Date(entry.date);
      let match = true;
      if (fromDate) {
        const from = new Date(fromDate);
        from.setHours(0,0,0,0);
        if (entryDate < from) match = false;
      }
      if (toDate) {
        const to = new Date(toDate);
        to.setHours(23,59,59,999);
        if (entryDate > to) match = false;
      }
      return match;
    });
    setFilteredLedger(filtered);
    setShowFilter(false);
    toast.success(`Filtered to ${filtered.length} entries`);
  };

  const resetFilter = () => {
    setFromDate("");
    setToDate("");
    setFilteredLedger(ledger);
    setShowFilter(false);
    toast.info("Filter reset");
  };

  const exportPDF = async () => {
    setExporting(true);
    try {
      const response = await api.get(`/dashboard/export/ledger/customer/${customerId}`);
      if (response.data.success) {
        const data = response.data.data;
        const htmlContent = `
          <html><head><style>
            body { font-family: Arial; padding: 20px; }
            h1 { color: #0F62FE; border-bottom: 2px solid #0F62FE; }
            table { width:100%; border-collapse: collapse; margin-top:20px; }
            th { background: #0F62FE; color: white; padding:10px; text-align:left; }
            td { padding:8px 10px; border-bottom:1px solid #ddd; }
            .outstanding { color: ${data.outstanding > 0 ? '#DA1E28' : '#24A148'}; font-weight:bold; font-size:18px; }
            .summary { display:flex; gap:20px; margin:15px 0; padding:15px; background:#f8f9fa; border-radius:8px; }
            .summary-item { flex:1; }
            .badge { display:inline-block; padding:3px 10px; border-radius:12px; color:white; }
            .badge-invoice { background:#0F62FE; }
            .badge-payment { background:#24A148; }
          </style></head>
          <body>
            <h1>${data.title || "Customer Ledger"}</h1>
            <div><p><strong>Customer:</strong> ${data.customer?.name}</p><p><strong>Phone:</strong> ${data.customer?.phone}</p></div>
            <div class="summary">
              <div class="summary-item"><label>Total Invoices</label><div>${data.totalInvoices || 0}</div></div>
              <div class="summary-item"><label>Total Purchases</label><div>Rs. ${(data.totalPurchases || 0).toLocaleString()}</div></div>
              <div class="summary-item"><label>Total Payments</label><div>Rs. ${(data.totalPaid || 0).toLocaleString()}</div></div>
              <div class="summary-item"><label>Outstanding</label><div class="outstanding">Rs. ${(data.outstanding || 0).toLocaleString()}</div></div>
            </div>
            <h2>Transaction History</h2>
            <table>
              <tr><th>Date</th><th>Type</th><th>Reference</th><th>Debit</th><th>Credit</th><th>Balance</th></tr>
              ${(filteredLedger || []).map(entry => `
                <tr>
                  <td>${new Date(entry.date).toLocaleDateString()}</td>
                  <td><span class="badge badge-${entry.kind}">${entry.kind}</span></td>
                  <td>${entry.reference || '-'}</td>
                  <td>${entry.debit > 0 ? entry.debit.toLocaleString() : '-'}</td>
                  <td>${entry.credit > 0 ? entry.credit.toLocaleString() : '-'}</td>
                  <td>${entry.runningBalance.toLocaleString()}</td>
                </tr>
              `).join('')}
            </table>
            <p style="margin-top:30px; text-align:center; color:#999; font-size:12px;">Generated from Gas Cylinder Management System</p>
          </body></html>
        `;
        const win = window.open('', '_blank');
        win.document.write(htmlContent);
        win.document.close();
        win.print();
        toast.info("PDF is being generated. Use the print dialog to save as PDF.");
      }
    } catch (err) {
      toast.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  };

  const formatMoney = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;

  if (loading) return <div className="p-4 text-gray-600">Loading ledger...</div>;

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle>{customerNameFromState ? `${customerNameFromState}'s Ledger` : "Customer Ledger"}</SectionTitle>
        <div className="flex gap-2">
          <Button title="Filter" variant="secondary" onClick={() => setShowFilter(true)} size="small" icon={<FaFilter />} />
          <Button title="PDF" variant="primary" onClick={exportPDF} loading={exporting} size="small" icon={<FaFilePdf />} />
          <Button title="Refresh" variant="secondary" onClick={loadLedger} size="small" icon={<FaSync />} />
        </div>
      </div>
      <ErrorText>{error}</ErrorText>
      <Card>
        <div className="flex justify-between">
          <span className="font-bold text-gray-800">Current Outstanding:</span>
          <span className={`font-bold ${outstanding > 0 ? "text-red-600" : "text-green-600"}`}>{formatMoney(outstanding)}</span>
        </div>
        {filteredLedger.length !== ledger.length && (
          <p className="text-sm text-gray-500">Showing {filteredLedger.length} of {ledger.length} entries</p>
        )}
      </Card>
      {filteredLedger.length === 0 ? (
        <Card><p className="text-gray-500 text-center">No transactions found.</p></Card>
      ) : (
        filteredLedger.map((entry, idx) => (
          <Card key={idx}>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                {entry.kind === "invoice" ? <FaReceipt className="text-blue-600" /> : <FaMoneyBill className="text-green-600" />}
                <span className="font-bold text-gray-800 capitalize">{entry.kind}</span>
              </div>
              <span className="text-sm text-gray-500">{new Date(entry.date).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-sm text-gray-500">{entry.reference || "-"}</span>
              <span className={`font-bold ${entry.debit ? "text-red-600" : "text-green-600"}`}>
                {entry.debit ? `+${formatMoney(entry.debit)}` : `-${formatMoney(entry.credit)}`}
              </span>
            </div>
            <div className="flex justify-end border-t border-gray-200 pt-1 mt-1">
              <span className="font-bold text-gray-800">Balance: {formatMoney(entry.runningBalance)}</span>
            </div>
          </Card>
        ))
      )}

      {/* Filter Modal */}
      {showFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Filter by Date</h3>
            <Field label="From Date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} placeholder="YYYY-MM-DD" icon={<FaCalendar />} />
            <Field label="To Date" value={toDate} onChange={(e) => setToDate(e.target.value)} placeholder="YYYY-MM-DD" icon={<FaCalendar />} />
            <div className="flex gap-2 mt-4">
              <Button title="Reset" variant="secondary" onClick={resetFilter} className="flex-1" />
              <Button title="Apply" variant="primary" onClick={applyFilter} className="flex-1" />
              <Button title="Close" variant="secondary" onClick={() => setShowFilter(false)} className="flex-1" />
            </div>
          </div>
        </div>
      )}
    </Screen>
  );
}