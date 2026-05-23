import { Outlet, Link, useLocation } from "react-router";
import {
  Home,
  Bug,
  MessageCircleQuestion,
  ShoppingCart,
  Newspaper,
  MessageCircle,
  Bell,
  Settings,
  Mic,
  ClipboardCheck,
} from "lucide-react";
import { useState } from "react";

import Chatbot from "./Chatbot";
import VoiceAccessibility from "./VoiceAccessibility";

export default function MainLayout() {
  const location = useLocation();

  const [chatOpen, setChatOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(4);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const handleClearNotifications = () => {
    setNotificationCount(0);
  };

  const navItems = [
    { path: "/home", icon: Home, label: "Home" },
    { path: "/farms", icon: ClipboardCheck, label: "Evaluate" },
    { path: "/diagnosis", icon: Bug, label: "Diagnosis" },
    { path: "/advice", icon: MessageCircleQuestion, label: "Advice" },
    { path: "/market", icon: ShoppingCart, label: "Market" },
    { path: "/news", icon: Newspaper, label: "News" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-30">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setVoiceOpen(true)}
            className="w-10 h-10 rounded-full bg-blue-100 hover:bg-blue-200 flex items-center justify-center transition-colors"
          >
            <Mic className="w-5 h-5 text-blue-700" />
          </button>

          <div className="relative">
            <Link
              to="/notifications"
              onClick={handleClearNotifications}
              className="relative w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
            >
              <Bell className="w-5 h-5 text-gray-700" />

              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {notificationCount}
                </span>
              )}
            </Link>
          </div>

          <Link
            to="/settings"
            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <Settings className="w-5 h-5 text-gray-700" />
          </Link>
        </div>
      </div>

      <main className="max-w-md mx-auto pt-14">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
        <div className="max-w-md mx-auto">
          <div className="grid grid-cols-6 gap-0.5 px-1 py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                location.pathname.startsWith(`${item.path}/`);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition-all active:scale-95 ${
                    isActive
                      ? "text-green-600 bg-green-50"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] mt-1 font-medium">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <button
        type="button"
        onClick={() => setChatOpen(true)}
        className="fixed bottom-24 right-4 z-50 w-14 h-14 bg-green-600 hover:bg-green-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      <Chatbot open={chatOpen} onClose={() => setChatOpen(false)} />

      <VoiceAccessibility
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
      />
    </div>
  );
}