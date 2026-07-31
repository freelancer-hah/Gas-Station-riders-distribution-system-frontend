import React, { useCallback, useState, useEffect } from "react";
import api from "../../api/client";
import {
  Screen,
  Card,
  Button,
  SectionTitle,
  Badge,
  ErrorText,
  LoadingSpinner,
} from "../../components/UI";
import { FaUserPlus, FaUsers, FaCheck, FaBan, FaSync } from "react-icons/fa";

export default function VerifyRiders() {
  const [pendingRiders, setPendingRiders] = useState([]);
  const [verifiedRiders, setVerifiedRiders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [pageLoading, setPageLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/riders/pending");
      setPendingRiders(res.data.pending || []);
      setVerifiedRiders(res.data.verified || []);
    } catch (err) {
      setError("Failed to load riders");
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const verifyRider = async (riderId) => {
    setLoading(true);
    try {
      await api.put(`/riders/${riderId}/verify`);
      load();
    } catch (err) {
      setError("Failed to verify rider");
    } finally {
      setLoading(false);
    }
  };

  const toggleRiderStatus = async (riderId, currentStatus) => {
    try {
      const endpoint = currentStatus ? "deactivate" : "activate";
      await api.put(`/riders/${riderId}/${endpoint}`);
      load();
    } catch (err) {
      setError("Failed to update rider status");
    }
  };

  if (pageLoading)
    return (
      <Screen className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={48} />
      </Screen>
    );

  return (
    <Screen>
      <div className="flex justify-between items-center">
        <SectionTitle icon={<FaUserPlus />}>Pending Verification</SectionTitle>
        <Button
          title="Refresh"
          variant="secondary"
          onClick={onRefresh}
          loading={refreshing}
          size="small"
          icon={<FaSync />}
        />
      </div>
      <ErrorText>{error}</ErrorText>
      {pendingRiders.length === 0 ? (
        <Card>
          <p className="text-gray-500">No pending verification requests</p>
        </Card>
      ) : (
        pendingRiders.map((r) => (
          <Card key={r._id}>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{r.name}</p>
                <p className="text-sm text-gray-500">{r.phone}</p>
                <p className="text-sm text-gray-500">{r.email || "No email"}</p>
                <Badge variant="warning" className="mt-2">
                  Pending
                </Badge>
              </div>
              <Button
                title="Verify"
                variant="primary"
                onClick={() => verifyRider(r._id)}
                loading={loading}
                icon={<FaCheck />}
                size="small"
              />
            </div>
          </Card>
        ))
      )}

      <SectionTitle icon={<FaUsers />}>Active Riders</SectionTitle>
      {verifiedRiders.length === 0 ? (
        <Card>
          <p className="text-gray-500">No active riders</p>
        </Card>
      ) : (
        verifiedRiders.map((r) => (
          <Card key={r._id}>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{r.name}</p>
                <p className="text-sm text-gray-500">{r.phone}</p>
                <Badge variant="success" className="mt-2">
                  Verified
                </Badge>
              </div>
              <Button
                title="Deactivate"
                variant="danger"
                onClick={() => toggleRiderStatus(r._id, r.isActive)}
                icon={<FaBan />}
                size="small"
              />
            </div>
          </Card>
        ))
      )}
    </Screen>
  );
}