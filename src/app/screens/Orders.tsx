import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  ChevronDown,
  ChevronUp,
  Truck,
  CheckCircle2,
  Clock,
  RotateCcw,
  MapPin,
  ShoppingBag,
  Circle,
} from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  total: number;
}

interface Order {
  id: string;
  items: OrderItem[];
  itemsTotal: number;
  deliveryFee: number;
  totalAmount: number;
  county: string;
  town: string;
  deliveryLocation: string;
  phoneNumber: string;
  status: "Processing" | "Confirmed" | "Out for Delivery" | "Delivered";
  createdAt: string;
}

const STATUS_CONFIG = {
  Processing: {
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: Clock,
    step: 0,
  },
  Confirmed: {
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: CheckCircle2,
    step: 1,
  },
  "Out for Delivery": {
    color: "bg-purple-100 text-purple-800 border-purple-200",
    icon: Truck,
    step: 2,
  },
  Delivered: {
    color: "bg-green-100 text-green-800 border-green-200",
    icon: CheckCircle2,
    step: 3,
  },
};

const TIMELINE_STEPS = ["Processing", "Confirmed", "Out for Delivery", "Delivered"];

function OrderTimeline({ status }: { status: Order["status"] }) {
  const currentStep = STATUS_CONFIG[status]?.step ?? 0;

  return (
    <div className="flex items-center gap-0 mt-4 mb-1">
      {TIMELINE_STEPS.map((step, index) => {
        const completed = index <= currentStep;
        const isLast = index === TIMELINE_STEPS.length - 1;

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1 min-w-0">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                  completed
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-400 border border-gray-200"
                }`}
              >
                {completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Circle className="w-2.5 h-2.5" />
                )}
              </div>
              <span
                className={`text-[9px] font-medium text-center leading-tight max-w-[50px] ${
                  completed ? "text-green-700" : "text-gray-400"
                }`}
              >
                {step}
              </span>
            </div>
            {!isLast && (
              <div
                className={`flex-1 h-0.5 mx-1 mb-4 transition-colors ${
                  index < currentStep ? "bg-green-500" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  const statusCfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG["Processing"];
  const StatusIcon = statusCfg.icon;

  const handleReorder = () => {
    const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");

    const reorderItems = order.items.map((item) => ({
      id: `${item.id}-reorder-${Date.now()}`,
      name: item.name,
      price: `KSh ${(item.total / item.quantity).toLocaleString()}`,
      priceValue: item.total / item.quantity,
      location: order.deliveryLocation,
      image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400",
      quantity: item.quantity,
      total: item.total,
    }));

    const merged = [...existingCart, ...reorderItems];
    localStorage.setItem("cart", JSON.stringify(merged));
    toast.success("Items added to cart!");
    navigate("/cart");
  };

  const handleTrackDelivery = () => {
    navigate("/delivery");
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all">
      {/* Card Header */}
      <div
        className="p-5 cursor-pointer"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-gray-900 text-sm truncate">
                {order.id}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusCfg.color}`}
              >
                <StatusIcon className="w-3 h-3" />
                {order.status}
              </span>
            </div>
            <p className="text-xs text-gray-400">{order.createdAt}</p>
          </div>

          <div className="text-right flex-shrink-0">
            <p className="font-bold text-green-600 text-base">
              KSh {order.totalAmount.toLocaleString()}
            </p>
            <p className="text-xs text-gray-400">
              {order.items.length} item{order.items.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Items preview */}
        <p className="text-sm text-gray-600 truncate mb-3">
          {order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
        </p>

        {/* Timeline */}
        <OrderTimeline status={order.status} />

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin className="w-3 h-3" />
            <span className="truncate max-w-[160px]">
              {order.deliveryLocation}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-green-700 font-medium">
            {expanded ? (
              <>
                <span>Less</span>
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Details</span>
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Detail */}
      {expanded && (
        <div className="border-t border-gray-100 px-5 pb-5 pt-4 space-y-4 animate-in">
          {/* Items breakdown */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Order Items
            </p>
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-700">
                  {item.name}
                  <span className="text-gray-400 ml-1">×{item.quantity}</span>
                </span>
                <span className="font-semibold text-gray-900">
                  KSh {item.total.toLocaleString()}
                </span>
              </div>
            ))}
            <div className="border-t border-gray-200 mt-2 pt-2 space-y-1">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Items subtotal</span>
                <span>KSh {order.itemsTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Delivery fee</span>
                <span>KSh {order.deliveryFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-1 border-t border-gray-200">
                <span>Total paid</span>
                <span className="text-green-600">
                  KSh {order.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery info */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 space-y-2">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
              Delivery Info
            </p>
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <span className="text-blue-900">{order.deliveryLocation}</span>
            </div>
            <p className="text-xs text-blue-700">
              Contact: {order.phoneNumber}
            </p>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleReorder}
              className="py-3 border-2 border-green-600 text-green-700 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-green-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Re-order
            </button>

            {order.status !== "Delivered" ? (
              <button
                type="button"
                onClick={handleTrackDelivery}
                className="py-3 bg-green-600 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-green-700 transition-colors"
              >
                <Truck className="w-4 h-4" />
                Track
              </button>
            ) : (
              <div className="py-3 bg-gray-100 text-gray-500 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 cursor-default">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Delivered
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"all" | Order["status"]>("all");

  useEffect(() => {
    const storedOrders = JSON.parse(localStorage.getItem("orders") || "[]");
    setOrders(storedOrders);
  }, []);

  const FILTERS: Array<{ label: string; value: "all" | Order["status"] }> = [
    { label: "All", value: "all" },
    { label: "Processing", value: "Processing" },
    { label: "In Transit", value: "Out for Delivery" },
    { label: "Delivered", value: "Delivered" },
  ];

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const totalSpend = orders.reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-600 to-green-700 text-white px-4 pt-6 pb-8 rounded-b-3xl">
        <button
          type="button"
          onClick={() => navigate("/market")}
          className="flex items-center gap-2 mb-4 text-white/80 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to Market</span>
        </button>

        <h1 className="text-2xl font-bold">My Orders</h1>
        <p className="text-green-100 text-sm mt-1">Track your purchases</p>

        {orders.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4">
              <p className="text-green-100 text-xs">Total Orders</p>
              <p className="text-2xl font-bold">{orders.length}</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4">
              <p className="text-green-100 text-xs">Total Spent</p>
              <p className="text-2xl font-bold">
                KSh {totalSpend.toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Filter tabs */}
      {orders.length > 0 && (
        <div className="px-4 mt-4">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {FILTERS.map((f) => {
              const count =
                f.value === "all"
                  ? orders.length
                  : orders.filter((o) => o.status === f.value).length;

              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                    filter === f.value
                      ? "bg-green-600 text-white shadow-sm"
                      : "bg-white text-gray-600 border border-gray-200"
                  }`}
                >
                  {f.label}
                  {count > 0 && (
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                        filter === f.value
                          ? "bg-white/20 text-white"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Orders list */}
      <div className="px-4 py-4 space-y-3">
        {filtered.length > 0 ? (
          filtered.map((order) => <OrderCard key={order.id} order={order} />)
        ) : orders.length === 0 ? (
          /* Empty state */
          <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm mt-4">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="font-bold text-gray-900 mb-2 text-lg">
              No orders yet
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Browse the marketplace and place your first order.
            </p>
            <button
              type="button"
              onClick={() => navigate("/market")}
              className="px-6 py-3 bg-green-600 text-white rounded-xl font-semibold"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          /* No results for filter */
          <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm mt-4">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No orders match this filter</p>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-3 text-green-600 font-semibold text-sm"
            >
              Show all orders
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
