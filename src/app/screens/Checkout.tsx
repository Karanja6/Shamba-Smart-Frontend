import { useEffect, useState } from "react";
import { ArrowLeft, Wallet } from "lucide-react";
import { useNavigate } from "react-router";
import WalletPaymentModal from "../components/WalletPaymentModal";
import OrderSuccessModal from "../components/OrderSuccessModal";
import { KENYA_LOCATIONS, getDeliveryFee } from "../utils/kenyaLocations";
import { cleanDigits, isValidPhoneNumber } from "../utils/validation";

export default function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState<any[]>([]);
  const [county, setCounty] = useState("");
  const [town, setTown] = useState("");
  const [countySearch, setCountySearch] = useState("");
  const [townSearch, setTownSearch] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(storedCart);
  }, []);

  const counties = Object.keys(KENYA_LOCATIONS);

  const filteredCounties = counties.filter((countyName) =>
    countyName.toLowerCase().includes(countySearch.toLowerCase())
  );

  const availableTowns = county ? KENYA_LOCATIONS[county] || [] : [];

  const filteredTowns = availableTowns.filter((townName) =>
    townName.toLowerCase().includes(townSearch.toLowerCase())
  );

  const itemsTotal = cart.reduce((sum, item) => sum + item.total, 0);
  const deliveryFee = county && town ? getDeliveryFee(county, town) : 0;
  const totalAmount = itemsTotal + deliveryFee;
  const deliveryLocation = county && town ? `${town}, ${county} County` : "";

  const canPay =
    cart.length > 0 && county && town && isValidPhoneNumber(phoneNumber);

  const createOrder = () => {
    const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]");

    const newOrder = {
      id: `ORD-${Date.now()}`,
      items: cart,
      itemsTotal,
      deliveryFee,
      totalAmount,
      county,
      town,
      deliveryLocation,
      phoneNumber,
      status: "Processing",
      createdAt: new Date().toLocaleString(),
    };

    localStorage.setItem("orders", JSON.stringify([newOrder, ...existingOrders]));
    localStorage.removeItem("cart");

    setShowPaymentModal(false);
    setShowSuccessModal(true);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white px-4 py-5 border-b">
        <button
          type="button"
          onClick={() => navigate("/cart")}
          className="flex items-center gap-2 text-gray-700 mb-3"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Cart
        </button>

        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
        <p className="text-gray-600">Confirm delivery and payment</p>
      </div>

      <div className="px-4 py-6 space-y-4">
        <div className="bg-white rounded-2xl p-5 border shadow-sm space-y-4">
          <h2 className="font-bold text-gray-900">Delivery Details</h2>
          <select
            value={county}
            onChange={(e) => {
              setCounty(e.target.value);
              setTown("");
              setTownSearch("");
            }}
            className="w-full px-4 py-3 border rounded-xl bg-white"
          >
            <option value="">Select county</option>
            {filteredCounties.map((countyName) => (
              <option key={countyName} value={countyName}>
                {countyName}
              </option>
            ))}
          </select>

          <select
            value={town}
            onChange={(e) => setTown(e.target.value)}
            disabled={!county}
            className="w-full px-4 py-3 border rounded-xl bg-white disabled:bg-gray-100"
          >
            <option value="">Select town</option>
            {filteredTowns.map((townName) => (
              <option key={townName} value={townName}>
                {townName}
              </option>
            ))}
          </select>

          {county && town && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-sm text-gray-700">Delivery Fees</p>
              <p className="text-xl font-bold text-green-700">
                KSh {deliveryFee.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Delivery to {deliveryLocation}
              </p>
            </div>
          )}

          <div>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(cleanDigits(e.target.value, 10))}
              placeholder="Phone number e.g. 0712345678"
              className="w-full px-4 py-3 border rounded-xl"
            />
            <p className="text-xs text-gray-500 mt-1">
              Phone number must be exactly 10 digits
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <h2 className="font-bold text-gray-900 mb-3">Order Summary</h2>

          <div className="space-y-3">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span>KSh {item.total.toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div className="border-t mt-4 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Items Total</span>
              <span>KSh {itemsTotal.toLocaleString()}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span>Delivery Fees</span>
              <span>KSh {deliveryFee.toLocaleString()}</span>
            </div>

            <div className="flex justify-between pt-2 border-t">
              <span className="font-bold">Total</span>
              <span className="font-bold text-green-600">
                KSh {totalAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!canPay}
          onClick={() => setShowPaymentModal(true)}
          className="w-full py-4 bg-green-600 disabled:bg-gray-300 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
        >
          <Wallet className="w-5 h-5" />
          Pay with Wallet
        </button>
      </div>

      <WalletPaymentModal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={totalAmount}
        onSuccess={createOrder}
      />

      <OrderSuccessModal
        open={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          navigate("/orders");
        }}
      />
    </div>
  );
}