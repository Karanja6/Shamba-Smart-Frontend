import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Wallet as WalletIcon,
  Plus,
  Send,
  Smartphone,
} from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import PaymentPopupModal from "../components/PaymentPopupModal";

export default function Wallet() {
  const navigate = useNavigate();

  const [balance, setBalance] = useState(0);
  const [activeAction, setActiveAction] = useState<"deposit" | "withdraw">(
    "deposit"
  );

  const [amount, setAmount] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const storedBalance = Number(localStorage.getItem("walletBalance") || "0");
    setBalance(storedBalance);
  }, []);

  const saveBalance = (newBalance: number) => {
    setBalance(newBalance);
    localStorage.setItem("walletBalance", String(newBalance));
  };

  const openWalletModal = () => {
    const value = Number(amount);

    if (!value || value <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    if (activeAction === "withdraw" && value > balance) {
      toast.error("Insufficient wallet balance");
      return;
    }

    setShowPaymentModal(true);
  };

  const handleWalletTransaction = () => {
    const value = Number(amount);

    setIsProcessing(true);

    setTimeout(() => {
      if (activeAction === "deposit") {
        saveBalance(balance + value);
        toast.success("Deposit successful. Wallet updated!");
      } else {
        saveBalance(balance - value);
        toast.success("Withdrawal request sent successfully!");
      }

      setAmount("");
      setIsProcessing(false);
      setShowPaymentModal(false);
    }, 1500);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white px-4 py-5 border-b">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-700 mb-3"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <h1 className="text-2xl font-bold text-gray-900">Wallet</h1>
        <p className="text-gray-600">Deposit or withdraw using M-Pesa/card</p>
      </div>

      <div className="px-4 py-6 space-y-4">
        <div className="bg-green-600 text-white rounded-3xl p-6 shadow-sm">
          <WalletIcon className="w-10 h-10 mb-4" />

          <p className="text-green-100">Available Balance</p>

          <h2 className="text-3xl font-bold">
            KSh {balance.toLocaleString()}
          </h2>
        </div>

        <div className="bg-white rounded-2xl p-1 shadow-sm border border-gray-100 grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setActiveAction("deposit")}
            className={`py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
              activeAction === "deposit"
                ? "bg-green-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Plus className="w-5 h-5" />
            Deposit
          </button>

          <button
            type="button"
            onClick={() => setActiveAction("withdraw")}
            className={`py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
              activeAction === "withdraw"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Send className="w-5 h-5" />
            Withdraw
          </button>
        </div>

        <div className="bg-white rounded-2xl p-5 border shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                activeAction === "deposit" ? "bg-green-100" : "bg-blue-100"
              }`}
            >
              {activeAction === "deposit" ? (
                <Smartphone className="w-6 h-6 text-green-600" />
              ) : (
                <Send className="w-6 h-6 text-blue-600" />
              )}
            </div>

            <div>
              <h3 className="font-bold text-gray-900">
                {activeAction === "deposit"
                  ? "Deposit to Wallet"
                  : "Withdraw from Wallet"}
              </h3>
              <p className="text-sm text-gray-600">
                {activeAction === "deposit"
                  ? "Add money to your app wallet"
                  : "Send money from wallet to M-Pesa/card"}
              </p>
            </div>
          </div>

          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={
              activeAction === "deposit"
                ? "Enter amount to deposit"
                : "Enter amount to withdraw"
            }
            className="w-full px-4 py-3 border rounded-xl"
          />

          <div
            className={`rounded-xl p-4 border ${
              activeAction === "deposit"
                ? "bg-green-50 border-green-200"
                : "bg-blue-50 border-blue-200"
            }`}
          >
            <p
              className={`text-sm ${
                activeAction === "deposit" ? "text-green-800" : "text-blue-800"
              }`}
            >
              {activeAction === "deposit"
                ? "Choose M-Pesa or card in the popup to deposit money into your wallet."
                : "Choose M-Pesa or card in the popup to withdraw money from your wallet."}
            </p>
          </div>

          <button
            type="button"
            onClick={openWalletModal}
            className={`w-full py-3 text-white rounded-xl font-semibold flex items-center justify-center gap-2 ${
              activeAction === "deposit"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {activeAction === "deposit" ? (
              <Plus className="w-5 h-5" />
            ) : (
              <Send className="w-5 h-5" />
            )}
            {activeAction === "deposit"
              ? "Deposit to Wallet"
              : "Withdraw from Wallet"}
          </button>
        </div>
      </div>

      <PaymentPopupModal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title={
          activeAction === "deposit"
            ? "Deposit to Wallet"
            : "Withdraw from Wallet"
        }
        amount={Number(amount) || 0}
        mode={activeAction}
        showPoints={false}
        isProcessing={isProcessing}
        onSuccess={handleWalletTransaction}
      />
    </div>
  );
}