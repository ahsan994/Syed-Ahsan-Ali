import { useState, useEffect } from 'react';
import { fetchTrendingTopics } from '../services/gemini';
import { INDUSTRIES } from '../types';
import { TrendingUp, Loader2, Sparkles, ArrowUpRight, Info } from 'lucide-react';

export default function TrendingTopics() {
  const [loading, setLoading] = useState(true);
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [trends, setTrends] = useState<any[]>([]);

  const loadTrends = async (selectedIndustry: string) => {
    setLoading(true);
    try {
      const data = await fetchTrendingTopics(selectedIndustry);
      setTrends(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrends(industry);
  }, [industry]);

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Trending Topics</h2>
          <p className="text-gray-500">Discover what's hot on LinkedIn right now.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700">Industry:</label>
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
          >
            {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
          <p className="text-gray-500 animate-pulse">Analyzing LinkedIn trends...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trends.map((trend, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                  <TrendingUp className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                  {trend.growth}
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                {trend.topic}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                {trend.explanation}
              </p>
              <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Info className="w-3 h-3" />
                  AI-Powered Insight
                </div>
                <button className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
                  Create Content <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <Sparkles className="w-6 h-6" />
              Stay Ahead of the Curve
            </h3>
            <p className="text-blue-100">
              Our AI engine analyzes thousands of LinkedIn posts daily to identify emerging trends before they go mainstream. Use these insights to boost your reach and authority.
            </p>
          </div>
          <button className="px-8 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition-all shadow-lg">
            Get Daily Alerts
          </button>
        </div>
      </div>
    </div>
  );
}
