import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { Card, Button } from "../components/UI";
import { FaClock } from "react-icons/fa";

export default function PendingVerification() {
  const { logout } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="max-w-md w-full text-center p-8">
        <FaClock className="text-5xl text-yellow-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800">Pending Verification</h2>
        <p className="text-gray-600 mt-2">Your account is waiting for admin approval.</p>
        <p className="text-sm text-gray-500 mt-1">You will be notified once verified.</p>
        <Button title="Log Out" variant="secondary" onClick={logout} className="mt-6 mx-auto" />
      </Card>
    </div>
  );
}