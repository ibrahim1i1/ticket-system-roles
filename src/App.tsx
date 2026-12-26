import { Route, Routes } from "react-router";
import { useAuth } from "./hooks/useAuth";
import Login from "./pages/Login";



export default function App() {




  return (
    <Routes>
      <Route 
      path="/login" element={<Login />}
       />

       
    </Routes>
  );
}
