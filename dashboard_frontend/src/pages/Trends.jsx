import { useState, useEffect } from "react";
import { fetchTrends, getTrends } from "../api";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, ReferenceLine
} from "recharts";

export default function Trends() {
  const [kw, setKw] = useState("");
  const [data, setData] = useState([]);
  const [msg, setMsg] = useState("");
  const [comparisonKw, setComparisonKw] = useState("");
  const [comparisonData, setComparisonData] = useState([]);

  async function loadTrends() {
    if (!kw.trim()) {
      setMsg("");
      return;
    }
    
    try {
      setMsg("Fetching fresh trends…");
      await fetchTrends(kw);

      setMsg("Loading trends data…");
      const res = await getTrends(kw);
      setData(res.data.trends || []);
      setMsg("");

      // Load comparison if exists
      if (comparisonKw.trim()) {
        const compRes = await getTrends(comparisonKw);
        setComparisonData(compRes.data.trends || []);
      }
    } catch (err) {
      console.error(err);
      setMsg("Error loading trends");
    }
  }

  // Trend Analysis Insights
  const getTrendInsights = () => {
    if (data.length === 0) return null;

    const values = data.map(d => d.interest);
    const maxInterest = Math.max(...values);
    const minInterest = Math.min(...values);
    const avgInterest = values.reduce((a, b) => a + b, 0) / values.length;
    
    const spikeThreshold = avgInterest * 1.5;
    const spikes = data.filter(d => d.interest > spikeThreshold);
    
    const trend = values[values.length - 1] - values[0];
    const trendDirection = trend > 0 ? "upward" : trend < 0 ? "downward" : "stable";

    return {
      maxInterest,
      minInterest,
      avgInterest: avgInterest.toFixed(1),
      spikeCount: spikes.length,
      trendDirection,
      trendStrength: Math.abs(trend) > 10 ? "strong" : "moderate"
    };
  };

  const insights = getTrendInsights();

  return (
    <div className="p-6 space-y-6">
      {/* Control Panel */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Main Keyword
            </label>
            <input
              value={kw}
              onChange={(e) => setKw(e.target.value)}
              placeholder="Enter primary keyword"
              className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Compare With (Optional)
            </label>
            <input
              value={comparisonKw}
              onChange={(e) => setComparisonKw(e.target.value)}
              placeholder="Compare keyword"
              className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={loadTrends}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors w-full"
            >
              Analyze Trends
            </button>
          </div>
        </div>
        <div className="text-sm text-gray-600">{msg}</div>
      </div>

      {/* Insights Card */}
      {insights && (
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-6 shadow-lg">
          <h3 className="font-semibold text-lg mb-3">📈 Trend Intelligence</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-600">Trend Direction</div>
              <div className="font-semibold text-blue-700 capitalize">{insights.trendDirection}</div>
            </div>
            <div>
              <div className="text-gray-600">Peak Interest</div>
              <div className="font-semibold">{insights.maxInterest}</div>
            </div>
            <div>
              <div className="text-gray-600">Spike Alerts</div>
              <div className="font-semibold">{insights.spikeCount} detected</div>
            </div>
            <div>
              <div className="text-gray-600">Avg Engagement</div>
              <div className="font-semibold">{insights.avgInterest}</div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Trend Chart */}
        <div className="bg-white shadow rounded-xl p-6">
          <h3 className="font-semibold text-lg mb-4">
            {kw ? `Interest in "${kw}"` : "Trend Analysis"}
            {comparisonKw && ` vs "${comparisonKw}"`}
          </h3>
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="interest" 
                  stroke="#2563eb" 
                  strokeWidth={3}
                  name={kw}
                  dot={{ fill: '#2563eb', r: 4 }}
                />
                {comparisonData.length > 0 && (
                  <Line 
                    type="monotone" 
                    dataKey="interest" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name={comparisonKw}
                    dot={{ fill: '#10b981', r: 3 }}
                  />
                )}
                {insights && (
                  <ReferenceLine 
                    y={insights.avgInterest} 
                    stroke="#f59e0b" 
                    strokeDasharray="3 3"
                    label={`Avg: ${insights.avgInterest}`}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-400 flex items-center justify-center text-gray-500">
              Enter a keyword to analyze trends
            </div>
          )}
        </div>

        {/* Additional Metrics */}
        <div className="space-y-6">
          {/* Distribution Chart */}
          <div className="bg-white shadow rounded-xl p-6">
            <h3 className="font-semibold text-lg mb-4">Interest Distribution</h3>
            {data.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="interest" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-200 flex items-center justify-center text-gray-500">
                No data available
              </div>
            )}
          </div>

          {/* Spike Detection */}
          {insights && insights.spikeCount > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
              <h4 className="font-semibold text-orange-800 mb-2">🚨 Spike Detection</h4>
              <p className="text-sm text-orange-700">
                {insights.spikeCount} significant interest spike{insights.spikeCount > 1 ? 's' : ''} detected. 
                Consider investigating these periods for market opportunities.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}