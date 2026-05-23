import { X, MapPin, ShoppingCart, User, Package } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  category: "buy" | "sell";
  price: string;
  priceValue: number;
  location: string;
  image: string;
  seller?: string;
  quantity?: string;
}

interface ProductDetailsModalProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
}

export default function ProductDetailsModal({
  open,
  onClose,
  product,
  onAddToCart,
  onBuyNow,
}: ProductDetailsModalProps) {
  const [quantity, setQuantity] = useState(1);

  if (!open || !product) return null;

  const totalPrice = product.priceValue * quantity;

  const handleAddToCart = () => {
    if (quantity < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }

    onAddToCart(product, quantity);

    toast.success("Added to cart");

    onClose();
    setQuantity(1);
  };

  const handleProceedToCheckout = () => {
    if (quantity < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }

    // Directly proceed to checkout
    onBuyNow(product, quantity);

    onClose();
    setQuantity(1);
  };

  const handleClose = () => {
    setQuantity(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white flex items-center justify-between p-5 border-b border-gray-200">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">
              Product Details
            </h3>

            <p className="text-sm text-gray-500">
              Review item before adding to cart
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover rounded-2xl bg-gray-200"
          />

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {product.name}
            </h2>

            <p className="text-green-600 font-bold mt-1">
              {product.price}
            </p>

            <div className="flex items-center gap-1 text-sm text-gray-600 mt-2">
              <MapPin className="w-4 h-4" />
              <span>{product.location}</span>
            </div>

            {product.seller && (
              <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                <User className="w-4 h-4" />
                <span>{product.seller}</span>
              </div>
            )}

            {product.quantity && (
              <div className="flex items-center gap-1 text-sm text-green-600 mt-1">
                <Package className="w-4 h-4" />
                <span>{product.quantity}</span>
              </div>
            )}
          </div>

          {/* Quantity */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Quantity
            </label>

            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            />
          </div>

          {/* Price Summary */}
          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700">
                Price per unit
              </span>

              <span className="font-semibold text-gray-900">
                KSh {product.priceValue.toLocaleString()}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">
                Total
              </span>

              <span className="text-lg font-bold text-green-600">
                KSh {totalPrice.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <p className="text-sm text-blue-800">
              You can add this item to your cart and continue shopping,
              or proceed directly to checkout.
            </p>
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="sticky bottom-0 bg-white p-5 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              className="py-3 border-2 border-green-600 text-green-600 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-green-50 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />

              Add Cart
            </button>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}