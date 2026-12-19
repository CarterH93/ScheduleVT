import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuthContext } from "./hooks/useAuthContext";
import AuthPage from "./pages/auth/AuthPage";
import Home from "./pages/home/Home";
import Navbar from "./components/Navbar";
import Brand from "./components/Brand";
import Favorites from "./pages/favorites/Favorites";
import "./App.css";

export default function App() {
  const { user, authIsReady } = useAuthContext();

  if (!authIsReady) {
    return (
      <div className="loading" role="status">
        <Brand />
      </div>
    );
  }

  return (
    <BrowserRouter>
      {user && <Navbar />}
      <Routes>
        {user ? (
          <>
            <Route path="/" element={<Home />}>
              <Route path="favorites" element={<Favorites />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : (
          <>
            <Route path="/login" element={<AuthPage key="login" />} />
            <Route path="/signup" element={<AuthPage key="signup" signingUp />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}
