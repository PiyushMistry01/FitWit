import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Shop from "./pages/Shop";
import AboutUs from "./pages/AboutUs";
import SignOrLog from "./pages/SignOrLog";
import Profile from "./pages/Profile";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout"
import { UseAppDispatch, UseAppSelector } from "./app/hooks";
import { switchCartUser } from "./features/cart/cartSlice";

function CartAuthSync() {
  const dispatch = UseAppDispatch();
  const user = UseAppSelector((state) => state.auth.user);

  const activeUserIdentifier =
    user?.id ?? user?.name ?? user?.username ?? null;

  useEffect(() => {
    dispatch(switchCartUser(activeUserIdentifier));
  }, [activeUserIdentifier, dispatch]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <CartAuthSync />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/signorlog" element={<SignOrLog />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
      </Routes>
    </BrowserRouter>
  );
}