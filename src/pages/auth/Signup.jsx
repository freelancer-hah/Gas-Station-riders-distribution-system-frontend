import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Screen, Field, Button, ErrorText } from "../../components/UI";
import { FaUser, FaPhone, FaEnvelope, FaLock } from "react-icons/fa";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name || !phone || !password) {
      setError("Name, phone and password are required");
      return;
    }
    setLoading(true);
    try {
      const result = await signup({ name, phone: phone.trim(), email: email || undefined, password });
      if (result.user && result.user.role === "rider" && !result.user.isActive) {
        alert("Your account has been created and is pending admin verification.");
        navigate("/login");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-extrabold text-center text-gray-800">Create Account</h1>
        <p className="text-center text-gray-500 mb-6">Sign up as a rider (pending admin approval)</p>
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md">
          <ErrorText>{error}</ErrorText>
          <Field label="Full Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ahmed Khan" icon={<FaUser />} />
          <Field label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xxxxxxxxx" icon={<FaPhone />} />
          <Field label="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" icon={<FaEnvelope />} />
          <Field label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Choose a password" icon={<FaLock />} />
          <Button title="Sign Up" type="submit" loading={loading} className="w-full" />
          <div className="text-center mt-4">
            <button type="button" onClick={() => navigate("/login")} className="text-blue-600 hover:underline text-sm">
              Already have an account? Log in
            </button>
          </div>
        </form>
      </div>
    </Screen>
  );
}