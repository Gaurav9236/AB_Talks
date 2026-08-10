import { useAuth } from "../hooks/useAuth";
import Loader from "./Loader";

// FREE MODE: no auth required — always allow
export default function ProtectedRoute({ children }) {
  const { loading } = useAuth();
  if (loading) return <div style={{ padding: 40 }}><Loader /></div>;
  return children;
}
