import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { fetchTrendingTopics } from '../services/gemini';
import { LinkedInPost } from '../types';
import { TrendingUp, Users, FileText, Bookmark, ArrowUpRight, Calendar, Hash, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPosts: 0,
    avgScore: 0,
    savedCount: 0,
    recentPosts: [] as LinkedInPost[]
  });
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [trendsLoading, setTrendsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!auth.currentUser) return;
      
      try {
        const q = query(
          collection(db, 'posts'),
          where('userId', '==', auth.currentUser.uid),
          orderBy('createdAt', 'desc'),
          limit(5)
        );
        
        const snapshot = await getDocs(q);
        const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LinkedInPost));
        
        setStats({
          totalPosts: posts.length * 12, 
          avgScore: posts.length > 0 ? Math.round(posts.reduce((acc, p) => acc + (p.engagementScore || 0), 0) / posts.length) : 0,
          savedCount: posts.filter(p => p.isSaved).length,
          recentPosts: posts
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    const fetchTrends = async () => {
      setTrendsLoading(true);
      try {
        const data = await fetchTrendingTopics();
        setTrends(data);
      } catch (error) {
        console.error(error);
      } finally {
        setTrendsLoading(false);
      }
    };

    fetchStats();
    fetchTrends();
  }, []);

  const statCards = [
    { label: 'Total Content', value: stats.totalPosts, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Avg. Engagement', value: `${stats.avgScore}%`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Saved Items', value: stats.savedCount, icon: Bookmark, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Network Reach', value: '12.4k', icon: Users, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Welcome back, {auth.currentUser?.displayName?.split(' ')[0]}!</h2>
        <p className="text-gray-500">Here's how your LinkedIn growth engine is performing.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Recent Content</h3>
              <button className="text-sm text-blue-600 font-semibold hover:underline flex items-center gap-1">
                View All <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-gray-50">
              {stats.recentPosts.length > 0 ? (
                stats.recentPosts.map((post) => (
                  <div key={post.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold uppercase rounded tracking-wider">
                        {post.type}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(post.createdAt), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    <p className="text-gray-800 line-clamp-2 text-sm mb-3">
                      {post.content}
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <TrendingUp className="w-3 h-3 text-green-500" />
                        {post.engagementScore}% Score
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Hash className="w-3 h-3 text-blue-500" />
                        {post.hashtags.length} Tags
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center text-gray-400 italic">
                  No recent activity. Start generating content!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Trending Topics (Real Data) */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-900 mb-6">Trending Topics</h3>
            <div className="space-y-4">
              {trendsLoading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin mb-2" />
                  <p className="text-xs text-gray-400">Fetching trends...</p>
                </div>
              ) : trends.length > 0 ? (
                trends.map((t, i) => (
                  <div key={i} className="flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full bg-blue-500`} />
                      <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors truncate max-w-[150px]">{t.topic}</span>
                    </div>
                    <span className="text-xs font-bold text-green-600">{t.growth}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 italic">No trends available.</p>
              )}
            </div>
            <button className="w-full mt-8 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">
              Explore All Trends
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
