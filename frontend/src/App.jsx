import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./styles/App.css";
import Welcome from "./components/welcome/Welcome";
import Development from "./components/development/Development";
import Home from "./pages/Home";
import Kukura from "./pages/Kukura";
import Support from "./pages/Support";
import Files from "./pages/Files";
import CloudBox from "./pages/CloudBox";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import { AuthProvider } from "./context/AuthContext";
import RequireAuth from "./components/RequireAuth";
import ScrollToTop from "./components/ScrollToTop";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/home" element={<Home />} />
          <Route path="/dev" element={<Development />} />
          <Route path="/kukura" element={<Kukura />} />
          <Route path="/suporte" element={<Support />} />
          <Route path="/ficheiros" element={<Files />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/cloudbox"
            element={
              <RequireAuth>
                <CloudBox />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <Admin />
              </RequireAuth>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}