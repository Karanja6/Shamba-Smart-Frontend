import { createBrowserRouter } from "react-router";

import Register from "./screens/Register";
import Login from "./screens/Login";
import Home from "./screens/Home";
import Evaluate from "./screens/Evaluate";
import CropDetails from "./screens/CropDetails";
import Diagnosis from "./screens/Diagnosis";
import Advice from "./screens/Advice";
import Market from "./screens/Market";
import News from "./screens/News";
import Settings from "./screens/Settings";
import Notifications from "./screens/Notifications";
import Farms from "./screens/Farms";
import Payment from "./screens/Payment";
import Delivery from "./screens/Delivery";
import DeliveryService from "./screens/DeliveryService";
import NotPaid from "./screens/NotPaid";
import Cart from "./screens/Cart";
import Checkout from "./screens/Checkout";
import Orders from "./screens/Orders";
import Wallet from "./screens/Wallet";
import Chats from "./screens/Chats";
import SellerRecords from "./screens/SellerRecords";

import MainLayout from "./components/MainLayout";

export const router = createBrowserRouter([
  { path: "/", element: <Register /> },
  { path: "/register", element: <Register /> },
  { path: "/login", element: <Login /> },
  { path: "/not-paid", element: <NotPaid /> },

  {
    element: <MainLayout />,
    children: [
      { path: "/home", element: <Home /> },
      { path: "/farms", element: <Farms /> },
      { path: "/evaluate", element: <Evaluate /> },
      { path: "/evaluate/:cropId", element: <CropDetails /> },
      { path: "/diagnosis", element: <Diagnosis /> },
      { path: "/advice", element: <Advice /> },
      { path: "/market", element: <Market /> },
      { path: "/news", element: <News /> },
      { path: "/payment", element: <Payment /> },
      { path: "/delivery", element: <Delivery /> },
      { path: "/delivery-service", element: <DeliveryService /> },
      { path: "/settings", element: <Settings /> },
      { path: "/notifications", element: <Notifications /> },
      { path: "/cart", element: <Cart /> },
      { path: "/checkout", element: <Checkout /> },
      { path: "/orders", element: <Orders /> },
      { path: "/wallet", element: <Wallet /> },
      { path: "/chats", element: <Chats /> },
      { path: "/seller-records", element: <SellerRecords /> },
      { path: "/seller-records/:productId", element: <SellerRecords /> },
    ],
  },

  {
    path: "*",
    element: <Register />,
  },
]);