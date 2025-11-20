import { useState, useEffect } from "react";
import {
  fetchTrends,
  fetchReddit,
  analyzeSentiment,
  getInsights,
  getTrends
} from "../api";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function Dashboard() {
  const [kw, setKw] = useState("");
  const [msg, setMsg] = useState("");
  const [insights, setInsights] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [sentimentData, setSentimentData] = useState([]);

  async function runAll() {
    try {
      setMsg("Fetching trends…");
      await fetchTrends(kw);

      setMsg("Fetching Reddit data…");
      await fetchReddit(kw);

      setMsg("Analyzing sentiment…");
      await analyzeSentiment();

      // Load all data for dashboard
      const trendsRes = await getTrends(kw);
      setTrendData(trendsRes.data.trends || []);
      
      const insightsRes = await getInsights(kw);
      setInsights(insightsRes.data);
      setSentimentData(insightsRes.data.sentiment || []);

      setMsg("Dashboard updated successfully!");
    } catch (err) {
      console.error(err);
      setMsg("Error: " + err.message);
    }
  }

  // AI Insight Generator
  const generateInsight = () => {
    if (!insights || trendData.length === 0) return "Enter a keyword to see market insights";
    
    const latestTrend = trendData[trendData.length - 1];
    const totalSentiment = sentimentData.reduce((sum, s) => sum + s.count, 0);
    const positiveSentiment = sentimentData.find(s => s.sentiment === 'positive')?.count || 0;
    const positivePercentage = ((positiveSentiment / totalSentiment) * 100).toFixed(1);

    return `Interest in "${kw}" shows ${latestTrend.interest > 50 ? 'strong' : 'moderate'} engagement. 
    Market sentiment is ${positivePercentage}% positive. ${trendData.length > 1 ? 
    `Trend direction: ${trendData[trendData.length-1].interest > trendData[0].interest ? 'upward' : 'stable'}.` : ''}`;
  };

  return (
    <div className="space-y-6">
      {/* Pipeline Control */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex items-center gap-4 mb-4">
          <input
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            placeholder="Enter keyword (e.g., AI, Bitcoin, Tesla)"
            className="border border-gray-300 rounded-lg px-4 py-3 w-80 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={runAll}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg px-6 py-3 font-semibold hover:shadow-lg transition-all"
          >
            Run Market Analysis
          </button>
        </div>
        <div className="text-sm text-gray-600">{msg}</div>
      </div>

      {/* AI Insights Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 shadow-lg">
        <h2 className="text-xl font-bold text-gray-800 mb-3">📊 Market Intelligence Summary</h2>
        <p className="text-gray-700 leading-relaxed">{generateInsight()}</p>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trends Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold text-lg mb-4">Interest Over Time</h3>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="interest" 
                  stroke="#2563eb" 
                  strokeWidth={3}
                  dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              Run analysis to see trends
            </div>
          )}
        </div>

        {/* Sentiment Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold text-lg mb-4">Market Sentiment</h3>
          {sentimentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ sentiment, percent }) => `${sentiment} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              Run analysis to see sentiment
            </div>
          )}
        </div>
      </div>

      {/* API Features Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        <FeatureCard 
          title="📈 Trends Analysis" 
          description="Google Trends data with spike detection and trend forecasting"
          endpoints={["/fetch-trends", "/trends"]}
        />
        <FeatureCard 
          title="💬 Sentiment Analysis" 
          description="Reddit sentiment analysis with emotion breakdown and topic clustering"
          endpoints={["/fetch-reddit", "/analyze-sentiment"]}
        />
        <FeatureCard 
          title="🔮 Market Forecast" 
          description="AI-powered trend forecasting with confidence intervals"
          endpoints={["/forecast-trends"]}
        />
      </div>
    </div>
  );
}

function FeatureCard({ title, description, endpoints }) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <h3 className="font-semibold text-lg mb-3">{title}</h3>
      <p className="text-gray-600 text-sm mb-4">{description}</p>
      <div className="space-y-1">
        {endpoints.map((endpoint, idx) => (
          <code key={idx} className="block text-xs bg-gray-100 p-2 rounded">
            {endpoint}
          </code>
        ))}
      </div>
    </div>
  );
}