import {
  ArrowLeft,
  Star,
  Wallet,
  Package,
  MessageCircle,
  TrendingUp,
} from "lucide-react";

const DEFAULT_SELL_PRODUCTS = [
  {
    id: "4",
    name: "Fresh Maize",
    category: "sell",
    price: "KSh 45/kg",
    location: "Nakuru",
    image: "https://images.unsplash.com/photo-1551641506-ee5bf4cb45f1?w=400",
    rating: 4.8,
    feedback: 24,
    quantitySold: "320kg",
    walletAmount: 14400,
  },
  {
    id: "5",
    name: "Organic Tomatoes",
    category: "sell",
    price: "KSh 60/kg",
    location: "Nairobi",
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400",
    rating: 4.6,
    feedback: 18,
    quantitySold: "120kg",
    walletAmount: 7200,
  },
];

export default function SellerRecords() {
  const params = new URLSearchParams(window.location.search);
  const pathParts = window.location.pathname.split("/");
  const productId = pathParts[pathParts.length - 1] !== "seller-records"
    ? pathParts[pathParts.length - 1]
    : params.get("productId");

  const products = JSON.parse(
    localStorage.getItem("marketProducts") || JSON.stringify(DEFAULT_SELL_PRODUCTS)
  );

  const sellProducts = products.filter((product: any) => product.category === "sell");

  const selectedProduct =
    sellProducts.find((product: any) => product.id === productId) || null;

  const productList = productId
    ? selectedProduct
      ? [selectedProduct]
      : []
    : sellProducts;

  const totalWallet = sellProducts.reduce(
    (sum: number, product: any) => sum + (product.walletAmount || 0),
    0
  );

  const totalFeedback = sellProducts.reduce(
    (sum: number, product: any) => sum + (product.feedback || 0),
    0
  );

  const goToMarket = () => {
    window.location.href = "/market";
  };

  const goToChats = () => {
    window.location.href = "/chats";
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white px-4 py-5 border-b">
        <button
          type="button"
          onClick={goToMarket}
          className="flex items-center gap-2 text-gray-700 mb-3"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Market
        </button>

        <h1 className="text-2xl font-bold text-gray-900">
          {productId ? "Product Records" : "Seller Records"}
        </h1>
        <p className="text-gray-600">
          Track sales, feedback, wallet and product performance
        </p>
      </div>

      {!productId && (
        <div className="px-4 pt-6 grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 border">
            <Wallet className="w-6 h-6 text-green-600 mb-2" />
            <p className="text-sm text-gray-600">Wallet</p>
            <p className="text-xl font-bold text-green-600">
              KSh {totalWallet.toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border">
            <MessageCircle className="w-6 h-6 text-purple-600 mb-2" />
            <p className="text-sm text-gray-600">Feedback</p>
            <p className="text-xl font-bold text-gray-900">{totalFeedback}</p>
          </div>
        </div>
      )}

      <div className="px-4 py-6 space-y-4">
        {productList.length > 0 ? (
          productList.map((product: any) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border shadow-sm overflow-hidden"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-40 object-cover"
              />

              <div className="p-5 space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {product.name}
                  </h3>
                  <p className="text-green-600 font-bold">{product.price}</p>
                  <p className="text-sm text-gray-600">{product.location}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-yellow-50 rounded-xl p-4">
                    <Star className="w-5 h-5 text-yellow-600 mb-1" />
                    <p className="text-sm text-gray-600">Rating</p>
                    <p className="font-bold text-gray-900">
                      {product.rating || 0} ⭐
                    </p>
                  </div>

                  <div className="bg-purple-50 rounded-xl p-4">
                    <MessageCircle className="w-5 h-5 text-purple-600 mb-1" />
                    <p className="text-sm text-gray-600">Feedback</p>
                    <p className="font-bold text-gray-900">
                      {product.feedback || 0}
                    </p>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4">
                    <Package className="w-5 h-5 text-blue-600 mb-1" />
                    <p className="text-sm text-gray-600">Quantity Sold</p>
                    <p className="font-bold text-gray-900">
                      {product.quantitySold || "0kg"}
                    </p>
                  </div>

                  <div className="bg-green-50 rounded-xl p-4">
                    <Wallet className="w-5 h-5 text-green-600 mb-1" />
                    <p className="text-sm text-gray-600">Wallet</p>
                    <p className="font-bold text-green-600">
                      KSh {(product.walletAmount || 0).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold text-gray-900">
                      Performance
                    </h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    This product is performing well based on current sales and
                    feedback records.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={goToChats}
                  className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold"
                >
                  View Buyer Chats
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center bg-white rounded-2xl p-10">
            <Package className="w-14 h-14 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No seller records found</p>
          </div>
        )}
      </div>
    </div>
  );
}