import { CreditCard, Smartphone, Star, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ReusableModal from "./ReusableModal";
import {
  cleanDigits,
  formatCardNumber,
  formatExpiryDate,
  isValidCardNumber,
  isValidCvv,
  isValidExpiryDate,
  isValidPhoneNumber,
} from "../utils/validation";

type PaymentMethod = "visa" | "mpesa" | "points";
type PaymentMode = "pay" | "deposit" | "withdraw";

interface PaymentPopupModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  amount: number;
  mode: PaymentMode;
  showPoints?: boolean;
  pointsBalance?: number;
  requiredPoints?: number;
  isProcessing?: boolean;
  onSuccess: (data: {
    method: PaymentMethod;
    phone?: string;
    cardNumber?: string;
    expiryDate?: string;
    cvv?: string;
  }) => void;
}

export default function PaymentPopupModal({
  open,
  onClose,
  title,
  amount,
  mode,
  showPoints = false,
  pointsBalance = 0,
  requiredPoints = 0,
  isProcessing = false,
  onSuccess,
}: PaymentPopupModalProps) {
  const [activeMethod, setActiveMethod] = useState<PaymentMethod>("mpesa");
  const [mpesaNumber, setMpesaNumber] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");

  const [errors, setErrors] = useState({
    mpesaNumber: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
  });

  const actionText =
    mode === "deposit" ? "Deposit" : mode === "withdraw" ? "Withdraw" : "Pay";

  const clearErrors = () => {
    setErrors({
      mpesaNumber: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
    });
  };

  const handleMethodChange = (method: PaymentMethod) => {
    setActiveMethod(method);
    clearErrors();
  };

  const handleMpesaChange = (value: string) => {
    const cleaned = cleanDigits(value, 10);
    setMpesaNumber(cleaned);

    setErrors((prev) => ({
      ...prev,
      mpesaNumber:
        cleaned.length === 0 || isValidPhoneNumber(cleaned)
          ? ""
          : "Phone number must be exactly 10 digits",
    }));
  };

  const handleCardNumberChange = (value: string) => {
    const formatted = formatCardNumber(value);
    const digitsOnly = cleanDigits(formatted);

    setCardNumber(formatted);

    setErrors((prev) => ({
      ...prev,
      cardNumber:
        digitsOnly.length === 0 || isValidCardNumber(digitsOnly)
          ? ""
          : "Card number must be exactly 16 digits",
    }));
  };

  const handleExpiryDateChange = (value: string) => {
    const formatted = formatExpiryDate(value);
    setExpiryDate(formatted);

    setErrors((prev) => ({
      ...prev,
      expiryDate:
        formatted.length === 0 || isValidExpiryDate(formatted)
          ? ""
          : "Expiry date must be in MM/YY format",
    }));
  };

  const handleCvvChange = (value: string) => {
    const cleaned = cleanDigits(value, 3);
    setCvv(cleaned);

    setErrors((prev) => ({
      ...prev,
      cvv:
        cleaned.length === 0 || isValidCvv(cleaned)
          ? ""
          : "CVV must be exactly 3 digits",
    }));
  };

  const validateForm = () => {
    const newErrors = {
      mpesaNumber: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
    };

    if (activeMethod === "mpesa") {
      if (!isValidPhoneNumber(mpesaNumber)) {
        newErrors.mpesaNumber = "Phone number must be exactly 10 digits";
      }
    }

    if (activeMethod === "visa") {
      const cardDigits = cleanDigits(cardNumber);

      if (!isValidCardNumber(cardDigits)) {
        newErrors.cardNumber = "Card number must be exactly 16 digits";
      }

      if (!isValidExpiryDate(expiryDate)) {
        newErrors.expiryDate = "Expiry date must be in MM/YY format";
      }

      if (!isValidCvv(cvv)) {
        newErrors.cvv = "CVV must be exactly 3 digits";
      }
    }

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  };

  const handleSubmit = () => {
    if (activeMethod === "points") {
      if (pointsBalance < requiredPoints) {
        toast.error("You do not have enough points");
        return;
      }

      onSuccess({ method: activeMethod });
      return;
    }

    if (!validateForm()) {
      toast.error("Please correct the highlighted fields");
      return;
    }

    onSuccess({
      method: activeMethod,
      phone: mpesaNumber,
      cardNumber: cleanDigits(cardNumber),
      expiryDate,
      cvv,
    });
  };

  const closeModal = () => {
    setActiveMethod("mpesa");
    setMpesaNumber("");
    setCardNumber("");
    setExpiryDate("");
    setCvv("");
    clearErrors();
    onClose();
  };

  return (
    <ReusableModal
      open={open}
      onClose={closeModal}
      title={title}
      subtitle={`Amount: KSh ${amount.toLocaleString()}`}
      icon={<Wallet className="w-5 h-5 text-green-600" />}
      footer={
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isProcessing}
          className={`w-full py-3 rounded-xl font-medium transition-colors text-white disabled:bg-gray-300 ${
            activeMethod === "visa"
              ? "bg-blue-600 hover:bg-blue-700"
              : activeMethod === "points"
              ? "bg-purple-600 hover:bg-purple-700"
              : mode === "withdraw"
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {isProcessing
            ? "Processing..."
            : activeMethod === "points"
            ? `${actionText} ${requiredPoints} Points`
            : `${actionText} KSh ${amount.toLocaleString()} ${
                activeMethod === "visa" ? "with Card" : "with M-Pesa"
              }`}
        </button>
      }
    >
      <div
        className={`bg-white rounded-2xl p-1 shadow-sm border border-gray-100 grid ${
          showPoints ? "grid-cols-3" : "grid-cols-2"
        } gap-1`}
      >
        <button
          type="button"
          onClick={() => handleMethodChange("visa")}
          className={`py-3 rounded-xl font-semibold transition-colors flex flex-col items-center gap-1 ${
            activeMethod === "visa"
              ? "bg-blue-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <CreditCard className="w-5 h-5" />
          <span className="text-xs">Card</span>
        </button>

        <button
          type="button"
          onClick={() => handleMethodChange("mpesa")}
          className={`py-3 rounded-xl font-semibold transition-colors flex flex-col items-center gap-1 ${
            activeMethod === "mpesa"
              ? "bg-green-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Smartphone className="w-5 h-5" />
          <span className="text-xs">M-Pesa</span>
        </button>

        {showPoints && (
          <button
            type="button"
            onClick={() => handleMethodChange("points")}
            className={`py-3 rounded-xl font-semibold transition-colors flex flex-col items-center gap-1 ${
              activeMethod === "points"
                ? "bg-purple-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Star className="w-5 h-5" />
            <span className="text-xs">Points</span>
          </button>
        )}
      </div>

      {activeMethod === "mpesa" && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-green-200 text-sm mb-1">M-Pesa</p>
                <p className="text-2xl font-bold">
                  {mode === "withdraw" ? "Withdraw to M-Pesa" : "Lipa na M-Pesa"}
                </p>
              </div>

              <Smartphone className="w-12 h-12" />
            </div>

            <p className="text-green-100 text-sm">
              {mode === "withdraw"
                ? "Enter your phone number to receive money from your wallet."
                : "Enter your phone number to receive a payment prompt."}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              M-Pesa Phone Number
            </label>

            <input
              type="tel"
              value={mpesaNumber}
              onChange={(e) => handleMpesaChange(e.target.value)}
              onBlur={validateForm}
              placeholder="0712345678"
              className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 ${
                errors.mpesaNumber
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300 focus:ring-green-500"
              }`}
            />

            <p
              className={`text-xs mt-1 ${
                errors.mpesaNumber ? "text-red-500" : "text-gray-500"
              }`}
            >
              {errors.mpesaNumber || `${mpesaNumber.length}/10 digits`}
            </p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-sm text-green-800">
              {mode === "withdraw"
                ? "The amount will be sent to your M-Pesa number."
                : "You will receive an STK push notification. Enter your M-Pesa PIN to complete."}
            </p>
          </div>
        </div>
      )}

      {activeMethod === "visa" && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex justify-between items-start mb-8">
              <div>
                <p className="text-blue-200 text-sm mb-1">Card Number</p>
                <p className="text-xl font-mono">
                  {cardNumber || "•••• •••• •••• ••••"}
                </p>
              </div>

              <CreditCard className="w-8 h-8" />
            </div>

            <div className="flex justify-between">
              <div>
                <p className="text-blue-200 text-xs mb-1">Expiry Date</p>
                <p className="font-mono">{expiryDate || "MM/YY"}</p>
              </div>

              <div>
                <p className="text-blue-200 text-xs mb-1">CVV</p>
                <p className="font-mono">{cvv || "•••"}</p>
              </div>
            </div>
          </div>

          <div>
            <input
              type="text"
              value={cardNumber}
              onChange={(e) => handleCardNumberChange(e.target.value)}
              onBlur={validateForm}
              placeholder="Card Number"
              className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 ${
                errors.cardNumber
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
            />

            <p
              className={`text-xs mt-1 ${
                errors.cardNumber ? "text-red-500" : "text-gray-500"
              }`}
            >
              {errors.cardNumber || `${cleanDigits(cardNumber).length}/16 digits`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                value={expiryDate}
                onChange={(e) => handleExpiryDateChange(e.target.value)}
                onBlur={validateForm}
                placeholder="MM/YY"
                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 ${
                  errors.expiryDate
                    ? "border-red-500 focus:ring-red-300"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />

              {errors.expiryDate && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.expiryDate}
                </p>
              )}
            </div>

            <div>
              <input
                type="text"
                value={cvv}
                onChange={(e) => handleCvvChange(e.target.value)}
                onBlur={validateForm}
                placeholder="CVV"
                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 ${
                  errors.cvv
                    ? "border-red-500 focus:ring-red-300"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />

              <p
                className={`text-xs mt-1 ${
                  errors.cvv ? "text-red-500" : "text-gray-500"
                }`}
              >
                {errors.cvv || `${cvv.length}/3 digits`}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeMethod === "points" && showPoints && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 text-white shadow-lg">
            <p className="text-purple-200 text-sm mb-1">Your Balance</p>
            <p className="text-4xl font-bold">{pointsBalance}</p>
            <p className="text-purple-200 text-sm mt-1">Points Available</p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-700">Conversion Rate:</span>
              <span className="font-bold text-gray-900">
                100 points = KSh 10
              </span>
            </div>

            <p className="text-xs text-gray-600">
              Required: {requiredPoints} points
            </p>
          </div>
        </div>
      )}
    </ReusableModal>
  );
}