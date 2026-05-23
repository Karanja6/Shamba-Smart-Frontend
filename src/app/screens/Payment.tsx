import { useEffect, useState } from "react";
import { Wallet, Crown, CheckCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router";
import PaymentPopupModal from "../components/PaymentPopupModal";
import SubscriptionPlansModal from "../components/SubscriptionPlansModal";

type Plan = "basic" | "premium";
type Billing = "monthly" | "annual";

interface Subscription {
  plan: Plan;
  billing: Billing;
  startDate: string;
  dueDate: string;
  amount: number;
  paymentMethod: string;
}

export default function Payment() {
  const navigate = useNavigate();

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [selectedBilling, setSelectedBilling] = useState<Billing>("monthly");

  const [showPlansModal, setShowPlansModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [pointsBalance, setPointsBalance] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentSubscription, setCurrentSubscription] =
    useState<Subscription | null>(null);

  useEffect(() => {
    const profile = localStorage.getItem("userProfile");

    if (profile) {
      const parsed = JSON.parse(profile);
      setPointsBalance(parsed.points || 0);
      setCurrentSubscription(parsed.subscription || null);
    }
  }, []);

  const getMonthlyAmount = (plan: Plan | null) => {
    if (plan === "basic") return 100;
    if (plan === "premium") return 300;
    return 0;
  };

  const getFullPlanAmount = (plan: Plan | null, billing: Billing) => {
    const monthlyAmount = getMonthlyAmount(plan);

    if (billing === "monthly") return monthlyAmount;

    return monthlyAmount * 12 * 0.9;
  };

  const getPlanName = (plan: Plan | null) => {
    if (plan === "basic") return "Basic";
    if (plan === "premium") return "Premium";
    return "";
  };

  const getBillingName = (billing: Billing) => {
    return billing === "annual" ? "Annual" : "Monthly";
  };

  const getDueDate = (billing: Billing) => {
    const today = new Date();
    const dueDate = new Date(today);

    if (billing === "monthly") {
      dueDate.setDate(today.getDate() + 31);
    } else {
      dueDate.setDate(today.getDate() + 365);
    }

    return dueDate.toISOString();
  };

  const getRemainingPaymentAmount = (plan: Plan | null, billing: Billing) => {
    const newPlanAmount = getFullPlanAmount(plan, billing);

    if (!currentSubscription) return newPlanAmount;

    const currentAmount = currentSubscription.amount || 0;
    const currentPlan = currentSubscription.plan;
    const currentBilling = currentSubscription.billing || "monthly";

    const isSamePlan = currentPlan === plan && currentBilling === billing;

    if (isSamePlan) return 0;

    const remainingAmount = newPlanAmount - currentAmount;

    return remainingAmount > 0 ? remainingAmount : 0;
  };

  const getRequiredPoints = (plan: Plan | null, billing: Billing) => {
    const amount = getRemainingPaymentAmount(plan, billing);
    return amount * 10;
  };

  const getPaymentTitle = () => {
    if (!selectedPlan) return "Pay Subscription";

    const amountDue = getRemainingPaymentAmount(selectedPlan, selectedBilling);

    if (amountDue === 0) {
      return `${getPlanName(selectedPlan)} Plan Already Active`;
    }

    if (currentSubscription) {
      return `Upgrade to ${getPlanName(selectedPlan)} ${getBillingName(
        selectedBilling
      )}`;
    }

    return `Pay for ${getPlanName(selectedPlan)} Plan`;
  };

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan);

    const amountDue = getRemainingPaymentAmount(plan, selectedBilling);

    if (amountDue <= 0) {
      toast.success("You are already subscribed to this plan");
      return;
    }

    setShowPlansModal(false);
    setShowPaymentModal(true);
  };

  const handleSubscriptionPayment = (data: { method: string }) => {
    if (!selectedPlan) {
      toast.error("Please select a plan first");
      return;
    }

    const amountToPay = getRemainingPaymentAmount(
      selectedPlan,
      selectedBilling
    );

    const fullPlanAmount = getFullPlanAmount(selectedPlan, selectedBilling);
    const requiredPoints = getRequiredPoints(selectedPlan, selectedBilling);

    if (amountToPay <= 0) {
      toast.success("You are already subscribed to this plan");
      setShowPaymentModal(false);
      return;
    }

    if (data.method === "points" && pointsBalance < requiredPoints) {
      toast.error("You do not have enough points");
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const profile = localStorage.getItem("userProfile");

      if (profile) {
        const parsed = JSON.parse(profile);

        if (data.method === "points") {
          parsed.points = pointsBalance - requiredPoints;
          setPointsBalance(parsed.points);
        }

        parsed.subscription = {
          plan: selectedPlan,
          billing: selectedBilling,
          startDate: new Date().toISOString(),
          dueDate: getDueDate(selectedBilling),
          amount: fullPlanAmount,
          paymentMethod: data.method,
        };

        localStorage.setItem("userProfile", JSON.stringify(parsed));
        setCurrentSubscription(parsed.subscription);
      }

      toast.success(
        currentSubscription
          ? `${getPlanName(selectedPlan)} plan upgraded successfully!`
          : `${getPlanName(selectedPlan)} plan activated!`
      );

      setIsProcessing(false);
      setShowPaymentModal(false);

      setTimeout(() => navigate("/home"), 800);
    }, 1500);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not set";

    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const subscriptionLabel = currentSubscription
    ? `${getPlanName(currentSubscription.plan)} Plan • ${getBillingName(
        currentSubscription.billing || "monthly"
      )}`
    : "Not Subscribed";

  const selectedAmountDue = getRemainingPaymentAmount(
    selectedPlan,
    selectedBilling
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white px-4 py-5 border-b border-gray-200">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 mb-3"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back</span>
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Payments</h1>

        <p className="text-gray-600">Manage subscription and wallet</p>
      </div>

      <div className="px-4 py-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowPlansModal(true)}
          className="w-full bg-white rounded-2xl p-5 shadow-sm border border-gray-200 hover:border-green-500 transition-all text-left"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Crown className="w-6 h-6 text-purple-600" />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-gray-900">Subscription</h3>

              <p
                className={`text-sm mt-1 ${
                  currentSubscription ? "text-green-700" : "text-gray-600"
                }`}
              >
                {subscriptionLabel}
              </p>

              {currentSubscription ? (
                <div className="space-y-1 mt-3">
                  <div className="flex items-center gap-2 text-sm text-green-700">
                    <CheckCircle className="w-4 h-4" />
                    <span>Subscribed</span>
                  </div>

                  <p className="text-sm text-gray-600">
                    Due date:{" "}
                    <span className="font-semibold">
                      {formatDate(currentSubscription.dueDate)}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-500 mt-3">
                  Tap to choose a plan and pay for subscription
                </p>
              )}
            </div>

            <span className="text-gray-400 text-xl">→</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate("/wallet")}
          className="w-full bg-white rounded-2xl p-5 shadow-sm border border-gray-200 hover:border-green-500 transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6 text-green-600" />
          </div>

          <div className="flex-1 text-left">
            <h3 className="font-bold text-gray-900">Wallet</h3>
            <p className="text-sm text-gray-600">
              Deposit to wallet or withdraw to M-Pesa/card
            </p>
          </div>

          <span className="text-gray-400 text-xl">→</span>
        </button>
      </div>

      <SubscriptionPlansModal
        open={showPlansModal}
        onClose={() => setShowPlansModal(false)}
        selectedPlan={selectedPlan}
        selectedBilling={selectedBilling}
        currentSubscription={currentSubscription}
        onSelectBilling={setSelectedBilling}
        onSelectPlan={handleSelectPlan}
      />

      <PaymentPopupModal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title={getPaymentTitle()}
        amount={selectedAmountDue}
        mode="pay"
        showPoints={true}
        pointsBalance={pointsBalance}
        requiredPoints={getRequiredPoints(selectedPlan, selectedBilling)}
        isProcessing={isProcessing}
        onSuccess={handleSubscriptionPayment}
      />
    </div>
  );
}