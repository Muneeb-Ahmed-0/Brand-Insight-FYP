import { useState } from "react";
import { forecastTrends } from "../api";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart, ReferenceLine, Legend
} from "recharts";

export default function Forecast() {
  const [kw, setKw] = useState("");
  const [forecastData, setForecastData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadForecast() {
    if (!kw.trim()) {
      setError("Please enter a keyword");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      setForecastData(null);
      
      const res = await forecastTrends(kw);
      console.log("API Response:", res);
      
      if (res.data.error) {
        setError(res.data.error);
        return;
      }
      
      // Your backend returns: { forecast: [...], chart: "base64string" }
      if (res.data.forecast && res.data.chart) {
        setForecastData({
          forecast: res.data.forecast,
          chart: res.data.chart,
          keyword: kw
        });
      } else {
        setError("No forecast data received from server");
      }
      
    } catch (err) {
      console.error("Forecast Error:", err);
      setError("Network error: " + err.message);
    } finally {
      setIsLoading(false);
    }
  }

  // Calculate insights from forecast data
  const calculateInsights = () => {
    if (!forecastData?.forecast || forecastData.forecast.length === 0) return null;
    
    const forecastValues = forecastData.forecast.map(item => item.predicted_value);
    const firstValue = forecastValues[0];
    const lastValue = forecastValues[forecastValues.length - 1];
    const avgValue = forecastValues.reduce((a, b) => a + b, 0) / forecastValues.length;
    
    const change = lastValue - firstValue;
    const percentChange = ((change / firstValue) * 100);
    
    let trend = 'stable';
    let trendDescription = 'Stable trend expected';
    
    if (percentChange > 10) {
      trend = 'growth';
      trendDescription = 'Strong upward trend expected';
    } else if (percentChange > 2) {
      trend = 'moderate_growth';
      trendDescription = 'Moderate growth expected';
    } else if (percentChange < -10) {
      trend = 'decline';
      trendDescription = 'Significant decline expected';
    } else if (percentChange < -2) {
      trend = 'moderate_decline';
      trendDescription = 'Moderate decline expected';
    }
    
    return {
      trend,
      trendDescription,
      percentChange: percentChange.toFixed(1),
      currentInterest: Math.round(firstValue),
      predictedAverage: Math.round(avgValue),
      confidence: forecastValues.length > 20 ? 'high' : 'medium'
    };
  };

  const insights = calculateInsights();

  const renderInsights = () => {
    if (!insights) return null;
    
    const isPositive = parseFloat(insights.percentChange) > 0;
    
    return (
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6 shadow-lg">
        <h3 className="font-semibold text-lg mb-4">🔮 Forecast Intelligence</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
            <div className={`text-2xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? '+' : ''}{insights.percentChange}%
            </div>
            <div className="text-sm text-gray-600">Expected Change</div>
          </div>
          
          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
            <div className="text-lg font-bold text-gray-800 capitalize">
              {insights.trend.replace('_', ' ')}
            </div>
            <div className="text-sm text-gray-600">Trend</div>
          </div>
          
          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
            <div className="text-lg font-bold text-blue-600 capitalize">
              {insights.confidence}
            </div>
            <div className="text-sm text-gray-600">Confidence</div>
          </div>
          
          <div className="text-center p-3 bg-white rounded-lg shadow-sm">
            <div className="text-lg font-bold text-purple-600">
              {insights.currentInterest} → {insights.predictedAverage}
            </div>
            <div className="text-sm text-gray-600">Interest Level</div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-3 border">
          <div className="text-sm text-gray-700">
            <strong>Insight:</strong> {insights.trendDescription}
          </div>
          <div className="text-sm text-gray-700 mt-1">
            <strong>Forecast Period:</strong> {forecastData.forecast.length} days
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Control Panel */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Forecast Keyword
            </label>
            <input
              value={kw}
              onChange={(e) => setKw(e.target.value)}
              placeholder="Enter keyword (e.g., AI, Bitcoin, Tesla)"
              className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-purple-500"
              onKeyPress={(e) => e.key === 'Enter' && loadForecast()}
            />
          </div>
          <button
            onClick={loadForecast}
            disabled={isLoading}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
          >
            {isLoading ? "🔄 Generating..." : "🔮 Generate Forecast"}
          </button>
        </div>
        
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="text-red-700 text-sm">{error}</div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white shadow rounded-xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Training AI Model</h3>
          <p className="text-gray-500">Analyzing historical trends and generating forecast...</p>
        </div>
      )}

      {/* Insights */}
      {insights && !isLoading && renderInsights()}

      {/* Backend Generated Chart */}
      {forecastData?.chart && !isLoading && (
        <div className="bg-white shadow rounded-xl p-6">
          <h3 className="font-semibold text-lg mb-4">
            AI Forecast for "{forecastData.keyword}"
          </h3>
          <div className="flex justify-center">
            <img
              src={`data:image/png;base64,${forecastData.chart}`}
              alt="Forecast Chart"
              className="rounded-lg shadow max-w-full h-auto"
            />
          </div>
          <p className="text-sm text-gray-600 text-center mt-3">
            LSTM Neural Network Forecast | Confidence Intervals Shaded
          </p>
        </div>
      )}

      {/* Forecast Data Table */}
      {forecastData?.forecast && !isLoading && (
        <div className="bg-white shadow rounded-xl p-6">
          <h3 className="font-semibold text-lg mb-4">Detailed Forecast Data</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Predicted Interest</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {forecastData.forecast.map((item, idx) => {
                  const change = idx === 0 ? 0 : item.predicted_value - forecastData.forecast[idx - 1].predicted_value;
                  return (
                    <tr key={idx} className="hover:bg-purple-50">
                      <td className="px-4 py-3 text-sm">
                        {new Date(item.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold">
                        {Math.round(item.predicted_value)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          change > 0 ? 'bg-green-100 text-green-800' :
                          change < 0 ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {change > 0 ? '↑' : change < 0 ? '↓' : '→'} {Math.abs(change).toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!forecastData && !isLoading && !error && (
        <div className="bg-white shadow rounded-xl p-12 text-center">
          <div className="text-6xl mb-4">🔮</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No Forecast Generated</h3>
          <p className="text-gray-500 max-w-md mx-auto">
            Enter a keyword above to generate AI-powered trend forecasts using LSTM neural networks.
            Get insights on future interest patterns and market trends.
          </p>
        </div>
      )}
    </div>
  );
}