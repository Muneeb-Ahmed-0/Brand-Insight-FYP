// src/api.js
import axios from "axios";

// use .env later, for now hardcode
const API = axios.create({
  baseURL: "http://127.0.0.1:8000", // FastAPI backend
});

// --- Google Trends ---
export const fetchTrends = (keyword) => API.post(`/fetch-trends/${keyword}`);
export const getTrends = (keyword) => API.get(`/trends/${keyword}`);

// --- Reddit ---
export const fetchReddit = (keyword) => API.post(`/fetch-reddit/${keyword}`);
export const analyzeSentiment = () => API.post(`/analyze-reddit-sentiment`);

// --- Forecast ---
export const forecastTrends = (keyword) =>
  API.get(`/forecast-google-trends/${keyword}`);

// --- Insights (Fusion Layer) ---
export const getInsights = (keyword) => API.get(`/insights/${keyword}`);
