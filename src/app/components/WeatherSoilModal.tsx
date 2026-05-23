import {
  X,
  Cloud,
  Thermometer,
  Droplets,
  AlertCircle,
  CheckCircle,
  Wifi,
  MapPin,
} from "lucide-react";
import { useState } from "react";

interface WeatherSoilModalProps {
  open: boolean;
  onClose: () => void;
  cropName: string;
  cropStage: string;
}

interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  soilMoisture: number;
}

export default function WeatherSoilModal({
  open,
  onClose,
  cropName,
  cropStage,
}: WeatherSoilModalProps) {
  const [inputMethod, setInputMethod] = useState<"weather" | "sensor">(
    "weather"
  );

  const [farmLocation, setFarmLocation] = useState("");
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [soilMoisture, setSoilMoisture] = useState("");
  const [rainfall, setRainfall] = useState("");

  const [result, setResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isFetchingWeather, setIsFetchingWeather] = useState(false);
  const [isFetchingSensor, setIsFetchingSensor] = useState(false);
  const [error, setError] = useState("");
  const [dataSource, setDataSource] = useState("");

  const getDummyWeatherData = (location: string): WeatherData => {
    const farm = location.toLowerCase();

    if (farm.includes("nairobi")) {
      return {
        temperature: 22,
        humidity: 80,
        rainfall: 15,
        soilMoisture: 60,
      };
    }

    if (farm.includes("kiambu")) {
      return {
        temperature: 21,
        humidity: 78,
        rainfall: 18,
        soilMoisture: 65,
      };
    }

    if (farm.includes("nakuru")) {
      return {
        temperature: 20,
        humidity: 75,
        rainfall: 20,
        soilMoisture: 58,
      };
    }

    if (farm.includes("eldoret")) {
      return {
        temperature: 19,
        humidity: 85,
        rainfall: 25,
        soilMoisture: 70,
      };
    }

    if (farm.includes("mombasa")) {
      return {
        temperature: 31,
        humidity: 90,
        rainfall: 5,
        soilMoisture: 40,
      };
    }

    return {
      temperature: 24,
      humidity: 70,
      rainfall: 12,
      soilMoisture: 55,
    };
  };

  const fillWeatherData = (data: WeatherData, source: string) => {
    setTemperature(String(data.temperature));
    setHumidity(String(data.humidity));
    setRainfall(String(data.rainfall));
    setSoilMoisture(String(data.soilMoisture));
    setDataSource(source);
  };

  const handleGetWeather = () => {
    if (!farmLocation.trim()) {
      setError("Please enter the farm location first.");
      return;
    }

    setError("");
    setResult(null);
    setIsFetchingWeather(true);

    setTimeout(() => {
      const dummyData = getDummyWeatherData(farmLocation);
      fillWeatherData(dummyData, `Weather data for ${farmLocation}`);
      setIsFetchingWeather(false);
    }, 1000);
  };

  const handleSensorFetch = () => {
    setError("");
    setResult(null);
    setIsFetchingSensor(true);

    setTimeout(() => {
      fillWeatherData(
        {
          temperature: 26,
          humidity: 65,
          soilMoisture: 55,
          rainfall: 0,
        },
        "Sensor data"
      );

      setIsFetchingSensor(false);
    }, 1000);
  };

  const handleAnalyze = () => {
    if (!temperature || !humidity || !soilMoisture) {
      setError("Please fetch weather or sensor data first.");
      return;
    }

    setError("");
    setIsAnalyzing(true);

    setTimeout(() => {
      const temp = parseFloat(temperature) || 25;
      const humid = parseFloat(humidity) || 60;
      const moisture = parseFloat(soilMoisture) || 50;
      const rain = parseFloat(rainfall) || 0;

      const isOptimal =
        temp >= 20 &&
        temp <= 30 &&
        humid >= 50 &&
        humid <= 80 &&
        moisture >= 40;

      setResult({
        status: isOptimal ? "optimal" : "warning",
        message: isOptimal
          ? `Conditions are optimal for ${cropStage} stage`
          : `Conditions need adjustment for ${cropStage} stage`,
        details: [
          {
            label: "Temperature",
            value: `${temp}°C`,
            status: temp >= 20 && temp <= 30 ? "good" : "warning",
            recommendation:
              temp >= 20 && temp <= 30
                ? "Temperature is ideal"
                : temp < 20
                ? "Too cold - consider protective measures"
                : "Too hot - increase irrigation",
          },
          {
            label: "Humidity",
            value: `${humid}%`,
            status: humid >= 50 && humid <= 80 ? "good" : "warning",
            recommendation:
              humid >= 50 && humid <= 80
                ? "Humidity is ideal"
                : humid < 50
                ? "Low humidity - increase irrigation frequency"
                : "High humidity - monitor for fungal diseases",
          },
          {
            label: "Soil Moisture",
            value: `${moisture}%`,
            status: moisture >= 40 ? "good" : "warning",
            recommendation:
              moisture >= 40
                ? "Soil moisture is adequate"
                : "Low soil moisture - irrigate immediately",
          },
          {
            label: "Rainfall",
            value: `${rain} mm`,
            status: rain >= 0 ? "good" : "warning",
            recommendation:
              rain > 20
                ? "Heavy rainfall detected - check drainage"
                : rain > 0
                ? "Recent rainfall can support crop growth"
                : "No recent rainfall - monitor irrigation needs",
          },
        ],
      });

      setIsAnalyzing(false);
    }, 1000);
  };

  const resetForm = () => {
    setFarmLocation("");
    setTemperature("");
    setHumidity("");
    setSoilMoisture("");
    setRainfall("");
    setResult(null);
    setError("");
    setInputMethod("weather");
    setDataSource("");
  };

  if (!open) return null;

  const hasFetchedData = temperature && humidity && soilMoisture;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">
              Weather & Soil Data
            </h3>
            <p className="text-sm text-gray-600">{cropName}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              resetForm();
            }}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {!result ? (
            <>
              <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setInputMethod("weather");
                    setResult(null);
                  }}
                  className={`py-2 rounded-lg font-medium transition-colors ${
                    inputMethod === "weather"
                      ? "bg-white text-green-600 shadow-sm"
                      : "text-gray-600"
                  }`}
                >
                  <Cloud className="w-4 h-4 inline mr-1" />
                  Weather
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setInputMethod("sensor");
                    setResult(null);
                  }}
                  className={`py-2 rounded-lg font-medium transition-colors ${
                    inputMethod === "sensor"
                      ? "bg-white text-green-600 shadow-sm"
                      : "text-gray-600"
                  }`}
                >
                  <Wifi className="w-4 h-4 inline mr-1" />
                  Sensor
                </button>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {inputMethod === "weather" && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 space-y-3">
                  <p className="text-sm text-blue-800">
                    Enter your farm location, then tap Get Weather to autofill
                    the conditions.
                  </p>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-1" />
                      Farm Location *
                    </label>

                    <input
                      type="text"
                      value={farmLocation}
                      onChange={(e) => setFarmLocation(e.target.value)}
                      placeholder="e.g. Nairobi, Kiambu, Nakuru"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleGetWeather}
                    disabled={isFetchingWeather}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-xl font-medium transition-colors"
                  >
                    {isFetchingWeather
                      ? "Getting Weather..."
                      : "Get Weather"}
                  </button>
                </div>
              )}

              {inputMethod === "sensor" && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <p className="text-sm text-blue-800 mb-3">
                    Fetch real-time data from connected sensors.
                  </p>

                  <button
                    type="button"
                    onClick={handleSensorFetch}
                    disabled={isFetchingSensor}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-xl font-medium transition-colors"
                  >
                    {isFetchingSensor ? "Fetching..." : "Fetch Sensor Data"}
                  </button>
                </div>
              )}

              {hasFetchedData && (
                <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <p className="font-semibold text-gray-900 text-sm">
                      {dataSource || "Fetched Conditions"}
                    </p>
                  </div>

                  <div className="divide-y divide-gray-100">
                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Thermometer className="w-4 h-4 text-orange-500" />
                        <span className="text-sm">Temperature</span>
                      </div>
                      <span className="font-semibold text-gray-900">
                        {temperature}°C
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Cloud className="w-4 h-4 text-blue-500" />
                        <span className="text-sm">Humidity</span>
                      </div>
                      <span className="font-semibold text-gray-900">
                        {humidity}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Droplets className="w-4 h-4 text-green-500" />
                        <span className="text-sm">Soil Moisture</span>
                      </div>
                      <span className="font-semibold text-gray-900">
                        {soilMoisture}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Cloud className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">Rainfall</span>
                      </div>
                      <span className="font-semibold text-gray-900">
                        {rainfall || 0} mm
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Current Stage:</span>{" "}
                  {cropStage}
                </p>

                <p className="text-xs text-gray-600 mt-1">
                  Analysis will check if conditions are optimal for this stage.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isAnalyzing || !hasFetchedData}
                className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-xl font-medium transition-colors"
              >
                {isAnalyzing ? "Analyzing..." : "Analyze Conditions"}
              </button>
            </>
          ) : (
            <div className="space-y-4">
              <div
                className={`rounded-xl p-5 border ${
                  result.status === "optimal"
                    ? "bg-green-50 border-green-200"
                    : "bg-yellow-50 border-yellow-200"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      result.status === "optimal"
                        ? "bg-green-100"
                        : "bg-yellow-100"
                    }`}
                  >
                    {result.status === "optimal" ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-yellow-600" />
                    )}
                  </div>

                  <div>
                    <h4
                      className={`font-semibold mb-1 ${
                        result.status === "optimal"
                          ? "text-green-900"
                          : "text-yellow-900"
                      }`}
                    >
                      {result.message}
                    </h4>

                    <p
                      className={`text-sm ${
                        result.status === "optimal"
                          ? "text-green-700"
                          : "text-yellow-700"
                      }`}
                    >
                      Analyzed for {cropStage} stage
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {result.details.map((detail: any, idx: number) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-4 border ${
                      detail.status === "good"
                        ? "bg-green-50 border-green-200"
                        : "bg-yellow-50 border-yellow-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">
                        {detail.label}
                      </span>

                      <span
                        className={`font-bold ${
                          detail.status === "good"
                            ? "text-green-600"
                            : "text-yellow-600"
                        }`}
                      >
                        {detail.value}
                      </span>
                    </div>

                    <p
                      className={`text-sm ${
                        detail.status === "good"
                          ? "text-green-700"
                          : "text-yellow-700"
                      }`}
                    >
                      {detail.recommendation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  New Check
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    resetForm();
                  }}
                  className="py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}