/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { auth, googleProvider, signInWithPopup, onAuthStateChanged, User } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ContentGenerator from './components/ContentGenerator';
import SavedPosts from './components/SavedPosts';
import BrandingAI from './components/BrandingAI';
import TrendingTopics from './components/TrendingTopics';
import { Sparkles, Loader2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex flex-col lg:flex-row">
        {/* Left Side: Branding & Features */}
        <div className="lg:w-1/2 bg-blue-600 p-12 flex flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/20 rounded-full -ml-48 -mb-48 blur-3xl" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-xl">
                <Sparkles className="text-blue-600 w-7 h-7" />
              </div>
              <h1 className="text-2xl font-black tracking-tight">GrowthEngine</h1>
            </div>
            
            <div className="space-y-8 max-w-lg">
              <h2 className="text-5xl font-extrabold leading-tight">
                Dominate LinkedIn with <span className="text-blue-200">AI-Powered</span> Content.
              </h2>
              <p className="text-xl text-blue-100 leading-relaxed">
                The ultimate platform for professionals to generate viral posts, articles, and carousels that actually convert.
              </p>
              
              <div className="space-y-6 pt-8">
                {[
                  { title: "Viral Hook Engine", desc: "Stop the scroll with AI-optimized hooks." },
                  { title: "Engagement Analytics", desc: "Predict performance before you hit post." },
                  { title: "Personal Branding AI", desc: "Your unique voice, amplified by Gemini." }
                ].map((feature, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-blue-400/30 flex items-center justify-center shrink-0 mt-1">
                      <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{feature.title}</h4>
                      <p className="text-blue-100/80">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="relative z-10 pt-12">
            <p className="text-sm text-blue-200">Trusted by 10,000+ creators worldwide.</p>
          </div>
        </div>

        {/* Right Side: Signup Form */}
        <div className="lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
          <div className="max-w-md w-full">
            <div className="text-center mb-10">
              <h3 className="text-3xl font-bold text-gray-900 mb-2">Create your account</h3>
              <p className="text-gray-500">Start your 14-day free trial. No credit card required.</p>
            </div>
            
            <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 border border-gray-100">
              <button
                onClick={handleLogin}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white border-2 border-gray-100 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 hover:border-blue-200 transition-all shadow-sm mb-6"
              >
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                Sign up with Google
              </button>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-400 uppercase tracking-widest text-[10px] font-bold">Or continue with email</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email Address</label>
                  <input 
                    type="email" 
                    placeholder="name@company.com"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <button className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 mt-4">
                  Create Account
                </button>
              </div>
            </div>
            
            <p className="mt-8 text-center text-sm text-gray-400">
              Already have an account? <button onClick={handleLogin} className="text-blue-600 font-bold hover:underline">Log in</button>
            </p>
            <p className="mt-4 text-center text-xs text-gray-400 px-8">
              By signing up, you agree to our <a href="#" className="underline">Terms of Service</a> and <a href="#" className="underline">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'generator': return <ContentGenerator />;
      case 'saved': return <SavedPosts />;
      case 'branding': return <BrandingAI />;
      case 'trends': return <TrendingTopics />;
      case 'analytics': return <Dashboard />; // Reuse dashboard for now
      default: return <Dashboard />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </ErrorBoundary>
  );
}
