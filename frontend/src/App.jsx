import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import ScrollProgressBar from "./components/ScrollProgressBar.jsx";

import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Calculator from "./pages/Calculator.jsx";
import Contracts from "./pages/Contracts.jsx";
import Compliance from "./pages/Compliance.jsx";
import Audit from "./pages/Audit.jsx";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-[100dvh] grid place-items-center" style={{ background: "var(--surface)" }}>
        <div className="shimmer rounded-[var(--radius)]" style={{ width: 220, height: 14 }} />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <ScrollProgressBar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/calculator" element={<Protected><Calculator /></Protected>} />
        <Route path="/contracts" element={<Protected><Contracts /></Protected>} />
        <Route path="/compliance" element={<Protected><Compliance /></Protected>} />
        <Route path="/audit" element={<Protected><Audit /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}