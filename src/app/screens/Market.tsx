import { useEffect, useState } from "react";
import {
  ShoppingBag,
  MapPin,
  Search,
  Package,
  MessageCircle,
  ShoppingCart,
  BarChart3,
  Truck,
  Filter,
  Star,
  X,
} from "lucide-react";
import { useNavigate } from "react-router";
import ListProduceModal from "../components/ListProduceModal";
import ProductDetailsModal from "../components/ProductDetailsModal";
import ChatModal from "../components/ChatModal";
import { toast } from "sonner";

export interface Product {
  id: string;
  name: string;
  category: "buy" | "sell";
  productType:
    | "seedlings"
    | "seeds"
    | "fertilizer"
    | "pesticide"
    | "fruits"
    | "vegetables"
    | "grains"
    | "tools";
  price: string;
  priceValue: number;
  location: string;
  image: string;
  seller?: string;
  quantity?: string;
  rating: number;
  feedback?: number;
  quantitySold?: string;
  walletAmount?: number;
}

type CartProduct = {
  id: string;
  name: string;
  price: string;
  priceValue: number;
  location: string;
  image: string;
  seller?: string;
  quantity?: string;
  category?: "buy" | "sell";
  productType?: Product["productType"];
  rating?: number;
  feedback?: number;
  quantitySold?: string;
  walletAmount?: number;
};

const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Maize Seeds (Hybrid)",
    category: "buy",
    productType: "seeds",
    price: "KSh 1,200/kg",
    priceValue: 1200,
    location: "Nairobi",
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400",
    seller: "AgriSupply Ltd",
    rating: 4.3,
    feedback: 210,
    quantitySold: "10,000+ sold",
  },
  {
    id: "2",
    name: "NPK Fertilizer",
    category: "buy",
    productType: "fertilizer",
    price: "KSh 3,500/50kg",
    priceValue: 3500,
    location: "Nairobi",
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400",
    seller: "FarmTech Kenya",
    rating: 4.5,
    feedback: 180,
    quantitySold: "7,500+ sold",
  },
  {
    id: "3",
    name: "Organic Pesticide",
    category: "buy",
    productType: "pesticide",
    price: "KSh 800/liter",
    priceValue: 800,
    location: "Kiambu",
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400",
    seller: "EcoFarm Solutions",
    rating: 4.2,
    feedback: 96,
    quantitySold: "3,200+ sold",
  },
  {
    id: "4",
    name: "Fresh Maize",
    category: "sell",
    productType: "grains",
    price: "KSh 45/kg",
    priceValue: 45,
    location: "Nakuru",
    image: "https://images.unsplash.com/photo-1551641506-ee5bf4cb45f1?w=400",
    seller: "John's Farm",
    quantity: "500kg available",
    rating: 4.8,
    feedback: 24,
    quantitySold: "320kg sold",
    walletAmount: 14400,
  },
  {
    id: "5",
    name: "Organic Tomatoes",
    category: "sell",
    productType: "vegetables",
    price: "KSh 60/kg",
    priceValue: 60,
    location: "Nairobi",
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400",
    seller: "Green Valley Farm",
    quantity: "200kg available",
    rating: 4.6,
    feedback: 18,
    quantitySold: "120kg sold",
    walletAmount: 7200,
  },
];

const PRODUCT_TYPES = [
  { label: "All", value: "all" },
  { label: "Seedlings", value: "seedlings" },
  { label: "Seeds", value: "seeds" },
  { label: "Fertilizer", value: "fertilizer" },
  { label: "Pesticide", value: "pesticide" },
  { label: "Fruits", value: "fruits" },
  { label: "Vegetables", value: "vegetables" },
  { label: "Grains", value: "grains" },
  { label: "Tools", value: "tools" },
];

export default function Market() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"buy" | "sell" | "delivery">("buy");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [tempSelectedType, setTempSelectedType] = useState("all");
  const [showFilterModal, setShowFilterModal] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductDetails, setShowProductDetails] = useState(false);
  const [showListModal, setShowListModal] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const [showChatModal, setShowChatModal] = useState(false);
  const [chatRecipient, setChatRecipient] = useState<{
    name: string;
    type: "seller" | "buyer" | "driver";
    subtitle: string;
    storageKey: string;
    firstMessage: string;
  } | null>(null);

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCartCount(
      cart.reduce((total: number, item: any) => total + (item.quantity || 0), 0)
    );
  };

  useEffect(() => {
    updateCartCount();
    if (!localStorage.getItem("marketProducts")) {
      localStorage.setItem("marketProducts", JSON.stringify(PRODUCTS));
    }
  }, []);

  const allProducts: Product[] = JSON.parse(
    localStorage.getItem("marketProducts") || JSON.stringify(PRODUCTS)
  );

  const filteredProducts = allProducts.filter((product) => {
    if (product.category !== activeTab) return false;
    if (selectedType !== "all" && product.productType !== selectedType) return false;
    if (searchQuery && !product.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const saveProductToCart = (
    product: CartProduct,
    quantity: number,
    showToast = true
  ) => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingItem = cart.find((item: any) => item.id === product.id);

    const safeProduct = {
      ...product,
      category: product.category || "buy",
      productType: product.productType || "tools",
      rating: product.rating ?? 4.0,
    };

    const updatedCart = existingItem
      ? cart.map((item: any) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                total: (item.quantity + quantity) * item.priceValue,
              }
            : item
        )
      : [
          ...cart,
          {
            ...safeProduct,
            quantity,
            total: safeProduct.priceValue * quantity,
          },
        ];

    localStorage.setItem("cart", JSON.stringify(updatedCart));
    updateCartCount();

    if (showToast) toast.success("Added to cart!");
  };

  const handleProceedToCheckout = (product: CartProduct, quantity: number) => {
    saveProductToCart(product, quantity, false);
    setShowProductDetails(false);
    setSelectedProduct(null);
    navigate("/checkout");
  };

  const openProductChat = (product: Product) => {
    if (activeTab === "sell") {
      localStorage.setItem("selectedChatProduct", JSON.stringify(product));
      navigate(`/chats?productId=${product.id}&type=buyer`);
      return;
    }

    setChatRecipient({
      name: product.seller || "Seller",
      type: "seller",
      subtitle: product.name,
      storageKey: `market-chat-buy-${product.id}`,
      firstMessage: `Hello, I am interested in ${product.name}. Is it available?`,
    });

    setShowChatModal(true);
  };

  const openAllBuyerChats = () => {
    localStorage.removeItem("selectedChatProduct");
    navigate("/chats?type=buyer");
  };

  const applyFilter = () => {
    setSelectedType(tempSelectedType);
    setShowFilterModal(false);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-to-br from-green-600 to-green-700 text-white px-4 pt-6 pb-6 rounded-b-3xl">
        <h1 className="text-2xl font-bold">Marketplace</h1>
      </div>

      <div className="px-4 mt-4 pb-6 space-y-4">
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => navigate("/cart")}
            className="relative bg-white rounded-2xl p-3 border border-gray-100 shadow-sm flex flex-col items-center gap-2"
          >
            <ShoppingCart className="w-6 h-6 text-green-600" />
            <span className="text-xs font-semibold text-gray-700">Cart</span>
            {cartCount > 0 && (
              <span className="absolute top-2 right-3 bg-red-600 text-white text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm flex flex-col items-center gap-2"
          >
            <Package className="w-6 h-6 text-blue-600" />
            <span className="text-xs font-semibold text-gray-700">Orders</span>
          </button>

          <button
            type="button"
            onClick={openAllBuyerChats}
            className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm flex flex-col items-center gap-2"
          >
            <MessageCircle className="w-6 h-6 text-purple-600" />
            <span className="text-xs font-semibold text-gray-700">Chats</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/seller-records")}
            className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm flex flex-col items-center gap-2"
          >
            <BarChart3 className="w-6 h-6 text-indigo-600" />
            <span className="text-xs font-semibold text-gray-700">Records</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl p-1 shadow-sm border border-gray-100 grid grid-cols-3 gap-1">
          {(["buy", "sell", "delivery"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setSelectedType("all");
                setTempSelectedType("all");
              }}
              className={`py-3 rounded-xl font-semibold text-sm ${
                activeTab === tab
                  ? "bg-green-600 text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {tab === "buy" ? "Buy Inputs" : tab === "sell" ? "Sell Produce" : "Delivery"}
            </button>
          ))}
        </div>

        {activeTab === "delivery" ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => navigate("/delivery-service")}
              className="w-full bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                  <Truck className="w-7 h-7 text-green-600" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-gray-900">Delivery Services</h3>
                  <p className="text-sm text-gray-600">Find trucks on your route</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate("/delivery")}
              className="w-full bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Package className="w-7 h-7 text-purple-600" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-gray-900">My Deliveries</h3>
                  <p className="text-sm text-gray-600">Track My Truck</p>
                </div>
              </div>
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm">
              <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder={`Search ${activeTab === "buy" ? "inputs" : "produce"}...`}
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTempSelectedType(selectedType);
                    setShowFilterModal(true);
                  }}
                  className="w-12 h-12 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center"
                >
                  <Filter className="w-5 h-5 text-green-700" />
                </button>
              </div>

              {selectedType !== "all" && (
                <p className="text-xs text-green-700 mt-2 font-medium">
                  Filter: {PRODUCT_TYPES.find((t) => t.value === selectedType)?.label}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100"
                >
                  <div
                    onClick={() => {
                      setSelectedProduct(product);
                      if (activeTab === "buy") {
                        setShowProductDetails(true);
                      } else {
                        navigate(`/seller-records/${product.id}`);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <div className="w-full h-32 bg-gray-200">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-3">
                      <h3 className="font-semibold text-gray-900 mb-1 text-sm line-clamp-2">
                        {product.name}
                      </h3>

                      <div className="flex items-center gap-1 mb-1">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs font-semibold text-gray-800">
                          {product.rating !== undefined && product.rating !== null ? (
                             Number(product.rating).toFixed(1)
                              ) : (
                               "No rating"
                                )}
                        </span>
                      </div>

                      <p className="text-green-600 font-bold mb-2">{product.price}</p>

                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <MapPin className="w-3 h-3" />
                          <span>{product.location}</span>
                        </div>

                        {product.seller && (
                          <p className="text-xs text-gray-500">{product.seller}</p>
                        )}

                        {product.quantity && (
                          <p className="text-xs text-green-600 font-medium">
                            {product.quantity}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-3 pt-0">
                    <button
                      type="button"
                      onClick={() => openProductChat(product)}
                      className={`py-2 border-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 ${
                        activeTab === "buy"
                          ? "border-green-600 text-green-600"
                          : "border-purple-600 text-purple-600"
                      }`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      Chat
                    </button>

                    {activeTab === "buy" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProduct(product);
                          setShowProductDetails(true);
                        }}
                        className="py-2 bg-green-600 text-white rounded-lg text-xs font-semibold"
                      >
                        Buy Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate(`/seller-records/${product.id}`)}
                        className="py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <BarChart3 className="w-4 h-4" />
                        Records
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No products found</p>
              </div>
            )}

            {activeTab === "sell" && (
              <button
                type="button"
                onClick={() => setShowListModal(true)}
                className="w-full py-4 bg-green-600 text-white rounded-xl font-semibold text-lg shadow-sm"
              >
                + Add Product
              </button>
            )}
          </>
        )}
      </div>

      {showFilterModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className="font-bold text-lg text-gray-900">Filter Products</h3>
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-3">
              <h4 className="font-semibold text-gray-900">Category</h4>

              {PRODUCT_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setTempSelectedType(type.value)}
                  className="w-full flex items-center gap-3 text-left py-2"
                >
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      tempSelectedType === type.value
                        ? "border-green-600"
                        : "border-gray-400"
                    }`}
                  >
                    {tempSelectedType === type.value && (
                      <span className="w-3 h-3 bg-green-600 rounded-full" />
                    )}
                  </span>
                  <span className="text-sm text-gray-800">{type.label}</span>
                </button>
              ))}
            </div>

            <div className="p-5 border-t grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setTempSelectedType("all");
                  setSelectedType("all");
                  setShowFilterModal(false);
                }}
                className="py-3 border rounded-xl font-medium"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={applyFilter}
                className="py-3 bg-green-600 text-white rounded-xl font-medium"
              >
                Save Filter
              </button>
            </div>
          </div>
        </div>
      )}

      <ProductDetailsModal
        open={showProductDetails}
        onClose={() => {
          setShowProductDetails(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct}
        onAddToCart={(product, quantity) => saveProductToCart(product, quantity)}
        onBuyNow={(product, quantity) => handleProceedToCheckout(product, quantity)}
      />

      <ListProduceModal
        open={showListModal}
        onClose={() => setShowListModal(false)}
      />

      <ChatModal
        open={showChatModal}
        onClose={() => setShowChatModal(false)}
        recipientName={chatRecipient?.name || "User"}
        recipientType={chatRecipient?.type || "seller"}
        subtitle={chatRecipient?.subtitle}
        storageKey={chatRecipient?.storageKey}
        initialMessages={
          chatRecipient
            ? [{ from: "them", text: chatRecipient.firstMessage, time: "Now" }]
            : []
        }
      />
    </div>
  );
}