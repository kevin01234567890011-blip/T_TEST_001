import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { ToastProvider } from "./context/ToastContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { Layout } from "./components/Layout";
import { FullLoader } from "./components/ui";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Login from "./pages/Login";
import ProfilePage from "./pages/Profile";
import Orders from "./pages/Orders";
import Checkout from "./pages/Checkout";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

/** Authentication guard — bounces visitors to /login with a return path. */
const RequireAuth = ({ children }: { children: ReactNode }) => {
  const { profile, initializing } = useAuth();
  if (initializing) return <FullLoader label="Checking the member ledger…" />;
  if (!profile) {
    const here = window.location.hash.replace(/^#/, "") || "/";
    return <Navigate to={`/login?next=${encodeURIComponent(here)}`} replace />;
  }
  return <>{children}</>;
};

/** Authorization guard — the back office is for ADMIN profiles only. */
const RequireAdmin = ({ children }: { children: ReactNode }) => {
  const { profile, initializing, isAdmin } = useAuth();
  if (initializing) return <FullLoader label="Checking the member ledger…" />;
  if (!profile) return <Navigate to="/login?next=%2Fadmin" replace />;
  if (!isAdmin) return <NoAccess />;
  return <>{children}</>;
};

const NoAccess = () => (
  <div className="max-w-lg mx-auto px-4 py-24 text-center">
    <span className="mx-auto w-14 h-14 rounded-[6px] bg-clay/12 border-[1.5px] border-clay/45 text-clay flex items-center justify-center font-display font-black text-2xl">
      ✕
    </span>
    <h1 className="mt-5 font-display text-3xl font-black tracking-tight">Staff only past this point.</h1>
    <p className="mt-2 text-sm text-ink-soft leading-relaxed">
      The back office requires the <span className="font-bold text-ink">admin</span> role, and your
      member card says customer. The shelf is open to everyone, though.
    </p>
    <div className="mt-7 flex justify-center gap-3">
      <a href="#/" className="btn btn-spruce btn-hard">Back to the shelf</a>
      <a href="#/orders" className="btn btn-outline">Your orders</a>
    </div>
  </div>
);

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <HashRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/login" element={<Login />} />
                <Route
                  path="/user/:id"
                  element={
                    <RequireAuth>
                      <ProfilePage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <RequireAuth>
                      <Orders />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/checkout"
                  element={
                    <RequireAuth>
                      <Checkout />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <RequireAdmin>
                      <Admin />
                    </RequireAdmin>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </HashRouter>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
