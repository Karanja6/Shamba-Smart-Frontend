const API_BASE_URL = "http://localhost:3000/api";

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  let data: any = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.message || data.error || "Something went wrong");
  }

  return data;
}

export const authApi = {
  register: (payload: any) =>
    apiRequest("/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: any) =>
    apiRequest("/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  me: () => apiRequest("/me"),
};

export const farmsApi = {
  getAll: () => apiRequest("/farms"),

  create: (payload: any) =>
    apiRequest("/farms", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (farmId: string | number, payload: any) =>
    apiRequest(`/farm/${farmId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  delete: (farmId: string | number) =>
    apiRequest(`/farm/${farmId}`, {
      method: "DELETE",
    }),
};

export const cropsApi = {
  create: (payload: any) =>
    apiRequest("/crops", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getByFarm: (farmId: string | number) => apiRequest(`/crops/${farmId}`),

  update: (cropId: string | number, payload: any) =>
    apiRequest(`/crops/${cropId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  delete: (cropId: string | number) =>
    apiRequest(`/crops/${cropId}`, {
      method: "DELETE",
    }),
};

export const activitiesApi = {
  getByCrop: (cropId: string | number) => apiRequest(`/activities/${cropId}`),

  create: (payload: any) =>
    apiRequest("/activities", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (activityId: string | number, payload: any) =>
    apiRequest(`/activities/${activityId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  complete: (activityId: string | number) =>
    apiRequest(`/activities/${activityId}/complete`, {
      method: "PATCH",
    }),

  delete: (activityId: string | number) =>
    apiRequest(`/activities/${activityId}`, {
      method: "DELETE",
    }),
};

export const cropStatusApi = {
  check: (payload: {
    crop_id?: string | number;
    crop_name: string;
    variety?: string;
    soil_type?: string;
    days_after_planting: number;
  }) =>
    apiRequest("/crop-status/check", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const weatherApi = {
  getWeather: (location: string) =>
    apiRequest(`/weather?location=${encodeURIComponent(location)}`),
};

export const recommendationApi = {
  recommend: (payload: {
    location?: string;
    soil_type: string;
    soil_ph: number;
    temperature: number;
    rainfall: number;
    humidity: number;
    altitude: number;
  }) =>
    apiRequest("/recommend", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const conditionsApi = {
  check: (payload: {
    crop_name: string;
    variety?: string;
    soil_type?: string;
    days_after_planting: number;
  }) =>
    apiRequest("/conditions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const autoFillApi = {
  fetch: (location: string) =>
    apiRequest("/auto-fill", {
      method: "POST",
      body: JSON.stringify({ location }),
    }),
};