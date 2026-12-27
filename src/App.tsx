import { Navigate, Route, Routes } from "react-router";
import { useAuth } from "./hooks/useAuth";
import Login from "./pages/Login";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";



export default function App() {
  const { isAdmin, loading, session } = useAuth();

  if (loading) {
    return (
      <div className="bg-black min-h-screen text-white flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }


  return (
    <Routes>
      <Route
        path="/login"
        element={!session ? <Login /> : <Navigate to='/' replace /> }
      />
      <Route
      path="/"
      element={session ? <UserDashboard /> : <Navigate to='/login' replace />}
      />

      <Route 
      path="/admin"
      element={
        !session ? (
          <Navigate to='/login' replace />
        ) : isAdmin ? (
          <AdminDashboard />
        ) : (
          <Navigate to='/' replace />
        )
      }
      />

      <Route path="*" element={<Navigate to='/' replace />} />
    </Routes>
  );
}
