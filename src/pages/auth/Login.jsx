import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Screen, Field, Button, ErrorText } from "../../components/UI";
import { FaEnvelope, FaLock } from "react-icons/fa";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username || !password) {
      setError("Please enter email/phone and password");
      return;
    }
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-extrabold text-center text-gray-800">Gas Cylinder Manager</h1>
        <p className="text-center text-gray-500 mb-6">Log in to continue</p>
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md">
          <ErrorText>{error}</ErrorText>
          <Field
            label="Email or Phone"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin@example.com"
            icon={<FaEnvelope />}
          />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            icon={<FaLock />}
          />
          <Button title="Log In" type="submit" loading={loading} className="w-full" />
          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => navigate("/signup")}
              className="text-blue-600 hover:underline text-sm"
            >
              Create an account
            </button>
          </div>
        </form>
      </div>
    </Screen>
  );
}