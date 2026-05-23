import { useEffect, useState } from "react";
import { Sparkles, X, CloudSun, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import WeatherSoilModal from "../components/WeatherSoilModal";
import CropDetailsModal from "../components/CropDetailsModal";
import { authApi, farmsApi, activitiesApi } from "../utils/api";

export default function Home() {
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState<any>(null);
  const [selectedCrops, setSelectedCrops] = useState<any[]>([]);
  const [todayActions, setTodayActions] = useState<any[]>([]);

  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedActionForModal, setSelectedActionForModal] =
    useState<any | null>(null);

  const [showWeatherSoil, setShowWeatherSoil] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const normalizeDate = (value: any) => {
    if (!value) return "";
    return String(value).slice(0, 10);
  };

  const loadHomeData = async () => {
    try {
      let profile = null;

      try {
        const meResponse = await authApi.me();
        profile = meResponse.user;
      } catch {
        profile = JSON.parse(localStorage.getItem("userProfile") || "null");
      }

      if (profile) {
        if (profile.points === undefined || profile.points === null) {
          profile.points = 0;
        }

        if (profile.rating === undefined || profile.rating === null) {
          profile.rating = 5.0;
        }

        setUserProfile(profile);
        localStorage.setItem("userProfile", JSON.stringify(profile));
      }

      const farmsResponse = await farmsApi.getAll();
      const farms = farmsResponse.farms || [];

      const allCrops = farms.flatMap((farm: any) =>
        (farm.crops || []).map((crop: any) => ({
          ...crop,
          farmId: farm.id,
          farmName: farm.name,
          farmLocation: farm.location,
        }))
      );

      setSelectedCrops(allCrops);
      localStorage.setItem("selectedCrops", JSON.stringify(allCrops));

      const allActivitiesArrays = await Promise.all(
        allCrops.map(async (crop: any) => {
          const response = await activitiesApi.getByCrop(crop.id);

          return (response.activities || []).map((activity: any) => {
            const scheduledDate = normalizeDate(activity.scheduled);

            return {
              ...activity,
              cropId: crop.id,
              cropName: activity.crop_name || crop.name,
              cropEmoji: activity.crop_emoji || crop.emoji || "🌱",
              farmId: activity.farm_id || crop.farmId,
              farmName: activity.farm_name || crop.farmName,
              farmLocation: activity.farm_location || crop.farmLocation,
              scheduled: scheduledDate,
              status:
                activity.status === "completed"
                  ? "completed"
                  : scheduledDate < today
                  ? "overdue"
                  : "pending",
            };
          });
        })
      );

      const actions = allActivitiesArrays
        .flat()
        .filter((activity) => activity.status !== "completed")
        .filter((activity) => activity.scheduled <= today)
        .sort((a, b) => a.scheduled.localeCompare(b.scheduled));

      setTodayActions(actions);
    } catch (error: any) {
      toast.error(error.message || "Failed to load home data");
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const riskCount = todayActions.filter(
    (item) => item.status === "overdue"
  ).length;

  const warningCount = todayActions.filter(
    (item) => item.status === "pending"
  ).length;

  const getFarmStatus = () => {
    if (riskCount >= 2) {
      return {
        label: "Critical",
        badgeClass: "bg-red-500",
      };
    }

    if (riskCount === 1) {
      return {
        label: "Risk",
        badgeClass: "bg-red-500",
      };
    }

    if (warningCount > 0) {
      return {
        label: "Needs Attention",
        badgeClass: "bg-yellow-500",
      };
    }

    return {
      label: "Okay",
      badgeClass: "bg-green-500",
    };
  };

  const farmStatus = getFarmStatus();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-50 border-green-200 border-green-500";
      case "pending":
        return "bg-yellow-50 border-yellow-200 border-yellow-500";
      case "overdue":
        return "bg-red-50 border-red-200 border-red-500";
      default:
        return "bg-gray-50 border-gray-200 border-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return "🟢";
      case "pending":
        return "🟡";
      case "overdue":
        return "🔴";
      default:
        return "⚪";
    }
  };

  const getHealthText = (status: string) => {
    switch (status) {
      case "completed":
        return "Done";
      case "pending":
        return "Needs Attention";
      case "overdue":
        return "Overdue";
      default:
        return "Pending";
    }
  };

  const getIssueText = (activity: any) => {
    if (activity.status === "overdue") {
      return `${activity.name} was scheduled for ${activity.scheduled} and is now overdue.`;
    }

    return `${activity.name} is scheduled for today.`;
  };

  const handleActionClick = (activity: any) => {
    setSelectedActionForModal(activity);
    setShowCropModal(true);
  };

  const handleMarkDone = async (activityId: string | number) => {
    try {
      await activitiesApi.complete(activityId);
      await loadHomeData();
      toast.success("Activity completed!");
    } catch (error: any) {
      toast.error(error.message || "Failed to complete activity");
    }
  };

  const getSelectedCropForDetails = () => {
    if (!selectedActionForModal) return null;

    return {
      id: selectedActionForModal.cropId,
      name: selectedActionForModal.cropName,
      emoji: selectedActionForModal.cropEmoji || "🌱",
      status:
        selectedActionForModal.status === "overdue"
          ? "risk"
          : selectedActionForModal.status === "pending"
          ? "warning"
          : "healthy",
      health: getHealthText(selectedActionForModal.status),
      issue: getIssueText(selectedActionForModal),
      tasks: [selectedActionForModal.name],
      farmName: selectedActionForModal.farmName,
      farmLocation: selectedActionForModal.farmLocation,
    };
  };

  if (!userProfile) {
    return (
      <div className="p-4">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-4">
      <div className="bg-gradient-to-br from-green-600 to-green-700 text-white px-4 pt-6 pb-6 rounded-b-3xl">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-1">
              Hello{" "}
              {(userProfile.fullName || userProfile.full_name || "Farmer")
                .split(" ")[0]}{" "}
              👋
            </h1>

            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full w-fit">
              <span className="font-bold text-white">
                {userProfile.points || 0} Points
              </span>

              <span className="text-xs text-green-100">
                • {Number(userProfile.rating || 5.0).toFixed(1)} ⭐
              </span>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-green-100 mb-1">Farms Status</div>

            <div
              className={`flex items-center gap-2 ${farmStatus.badgeClass} px-3 py-1.5 rounded-full`}
            >
              <div className="w-2 h-2 bg-white rounded-full" />

              <span className="font-semibold text-sm">
                {farmStatus.label}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/payment")}
          className="bg-white/10 backdrop-blur-sm rounded-xl p-3 hover:bg-white/20 transition-colors w-full"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-2xl">💳</span>
              </div>

              <div className="text-left">
                <p className="text-white font-semibold">Billing & Wallet</p>

                <p className="text-green-100 text-sm">
                  {userProfile.subscription?.plan === "premium"
                    ? "Premium Plan"
                    : userProfile.subscription?.plan === "basic"
                    ? "Basic Plan"
                    : "Not Subscribed"}
                </p>
              </div>
            </div>

            <span className="text-white text-2xl">→</span>
          </div>
        </button>
      </div>

      <div className="px-4 py-4 space-y-4">
        <button
          type="button"
          onClick={() => setShowWeatherSoil(true)}
          className="w-full bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl p-5 border border-blue-200 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <CloudSun className="w-6 h-6 text-blue-600" />
            </div>

            <div className="flex-1 text-left">
              <h3 className="font-semibold text-gray-900">
                Check Conditions
              </h3>
              <p className="text-sm text-gray-600">
                Check weather & soil data
              </p>
            </div>
          </div>
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-white" />

              <h2 className="font-semibold text-white">
                Actions Needed Today
              </h2>
            </div>
          </div>

          {todayActions.length > 0 ? (
            <>
              <div className="grid grid-cols-[1fr_2fr_1fr_auto] gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200 font-semibold text-xs text-gray-700">
                <div>Crop</div>
                <div>Activity</div>
                <div>Farm</div>
                <div className="text-center w-12">Status</div>
              </div>

              <div className="divide-y divide-gray-200">
                {todayActions.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleActionClick(item)}
                    className={`grid grid-cols-[1fr_2fr_1fr_auto] gap-2 px-4 py-3.5 cursor-pointer hover:bg-gray-50 transition-all ${getStatusColor(
                      item.status
                    )} border-l-4`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        {item.cropEmoji || "🌱"}
                      </span>

                      <span className="font-medium text-gray-900 text-sm">
                        {item.cropName}
                      </span>
                    </div>

                    <div className="flex items-center">
                      <span className="text-gray-700 text-sm">
                        {item.name}
                      </span>
                    </div>

                    <div className="flex items-center">
                      <span className="text-gray-600 text-xs">
                        {item.farmName || item.farmLocation || "Farm"}
                      </span>
                    </div>

                    <div className="flex items-center justify-center">
                      <span className="text-xl">
                        {getStatusIcon(item.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="px-4 py-8 text-center">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>

              <p className="text-green-700 font-semibold">
                Everything is okay
              </p>

              <p className="text-gray-500 text-sm mt-1">
                No scheduled activities need action today.
              </p>
            </div>
          )}
        </div>
      </div>

      {showCropModal && selectedActionForModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <span className="text-3xl">
                  {selectedActionForModal.cropEmoji || "🌱"}
                </span>

                <div>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {selectedActionForModal.cropName}
                  </h3>

                  <p className="text-sm text-gray-600">
                    Scheduled Activity
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCropModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
              <div
                className={`rounded-xl p-4 border ${getStatusColor(
                  selectedActionForModal.status
                )}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">
                    {getStatusIcon(selectedActionForModal.status)}
                  </span>

                  <span className="font-semibold text-gray-900">
                    {getHealthText(selectedActionForModal.status)}
                  </span>
                </div>

                <p className="text-sm text-gray-700">
                  {getIssueText(selectedActionForModal)}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">
                  Required Action:
                </h4>

                <ul className="space-y-2">
                  <li className="flex items-start gap-3 text-sm">
                    <span className="w-6 h-6 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-semibold text-xs flex-shrink-0 mt-0.5">
                      1
                    </span>

                    <span className="text-gray-700">
                      {selectedActionForModal.name}
                    </span>
                  </li>

                  {selectedActionForModal.notes && (
                    <li className="flex items-start gap-3 text-sm">
                      <span className="w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold text-xs flex-shrink-0 mt-0.5">
                        i
                      </span>

                      <span className="text-gray-700">
                        {selectedActionForModal.notes}
                      </span>
                    </li>
                  )}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCropModal(false);
                    setShowDetailsModal(true);
                  }}
                  className="py-3 border-2 border-green-600 text-green-600 rounded-xl font-medium hover:bg-green-50 transition-colors"
                >
                  View Details
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleMarkDone(selectedActionForModal.id);
                    setShowCropModal(false);
                  }}
                  className="py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <WeatherSoilModal
        open={showWeatherSoil}
        onClose={() => setShowWeatherSoil(false)}
        cropName={
          selectedCrops.length > 0 ? selectedCrops[0].name : "Your Crops"
        }
        cropStage="Current Stage"
      />

      <CropDetailsModal
        open={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        crop={getSelectedCropForDetails()}
      />
    </div>
  );
}