import { useState } from "react";
import {
  ArrowLeft,
  User,
  MessageCircle,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useNavigate } from "react-router";
import ChatModal from "../components/ChatModal";

type ChatType = "buyer" | "seller" | "driver";

interface ChatThread {
  id: string;
  type: ChatType;
  name: string;
  title: string;
  lastMessage: string;
}

const DEFAULT_THREADS: ChatThread[] = [
  {
    id: "buyer-1",
    type: "buyer",
    name: "Anne Buyer",
    title: "Fresh Maize",
    lastMessage: "Is the maize still available?",
  },
  {
    id: "buyer-2",
    type: "buyer",
    name: "Kevin Otieno",
    title: "Organic Tomatoes",
    lastMessage: "Can you deliver to Nairobi?",
  },
  {
    id: "seller-1",
    type: "seller",
    name: "AgriSupply Ltd",
    title: "Maize Seeds",
    lastMessage: "We have hybrid seeds available.",
  },
  {
    id: "seller-2",
    type: "seller",
    name: "FarmTech Kenya",
    title: "NPK Fertilizer",
    lastMessage: "Delivery is available in Nairobi.",
  },
  {
    id: "driver-1",
    type: "driver",
    name: "Peter Driver",
    title: "Nakuru to Nairobi",
    lastMessage: "I can pick up your produce today.",
  },
];

export default function Chats() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ChatType>("buyer");

  const [threads] = useState<ChatThread[]>(() => {
    return JSON.parse(
      localStorage.getItem("chatThreadsList") ||
        JSON.stringify(DEFAULT_THREADS)
    );
  });

  const [selectedThread, setSelectedThread] = useState<ChatThread | null>(null);

  const filteredThreads = threads.filter((thread) => thread.type === activeTab);

  const getThreadIcon = (type: ChatType) => {
    if (type === "buyer") return MessageCircle;
    if (type === "seller") return ShoppingBag;
    return Truck;
  };

  const getThreadColors = (type: ChatType) => {
    if (type === "buyer") return "bg-purple-100 text-purple-700";
    if (type === "seller") return "bg-green-100 text-green-700";
    return "bg-blue-100 text-blue-700";
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white px-4 py-5 border-b">
        <button
          type="button"
          onClick={() => navigate("/market")}
          className="flex items-center gap-2 text-gray-700 mb-3"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Market
        </button>

        <h1 className="text-2xl font-bold text-gray-900">Chats</h1>
        <p className="text-gray-600">
          Manage buyer, seller, and driver conversations
        </p>
      </div>

      <div className="px-4 py-6 space-y-4">
        <div className="bg-white rounded-2xl p-1 shadow-sm border border-gray-100 grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("buyer")}
            className={`py-3 rounded-xl font-semibold text-sm ${
              activeTab === "buyer"
                ? "bg-purple-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Buyers
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("seller")}
            className={`py-3 rounded-xl font-semibold text-sm ${
              activeTab === "seller"
                ? "bg-green-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Sellers
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("driver")}
            className={`py-3 rounded-xl font-semibold text-sm ${
              activeTab === "driver"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Drivers
          </button>
        </div>

        {filteredThreads.length > 0 ? (
          <div className="space-y-3">
            {filteredThreads.map((thread) => {
              const Icon = getThreadIcon(thread.type);

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setSelectedThread(thread)}
                  className="w-full bg-white rounded-2xl p-4 border shadow-sm text-left hover:border-green-500 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center ${getThreadColors(
                        thread.type
                      )}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {thread.name}
                      </h3>
                      <p className="text-sm text-gray-600">{thread.title}</p>
                      <p className="text-sm text-gray-500 line-clamp-1">
                        {thread.lastMessage}
                      </p>
                    </div>

                    <User className="w-4 h-4 text-gray-300" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-center bg-white rounded-2xl p-10">
            <MessageCircle className="w-14 h-14 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No {activeTab} chats yet</p>
          </div>
        )}
      </div>

      <ChatModal
        open={!!selectedThread}
        onClose={() => setSelectedThread(null)}
        recipientName={selectedThread?.name || "User"}
        recipientType={selectedThread?.type || "seller"}
        subtitle={selectedThread?.title}
        storageKey={
          selectedThread ? `chat-thread-${selectedThread.id}` : undefined
        }
        initialMessages={
          selectedThread
            ? [
                {
                  id: `${selectedThread.id}-initial`,
                  from: "them",
                  text: selectedThread.lastMessage,
                  time: "Now",
                },
              ]
            : []
        }
      />
    </div>
  );
}