import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { generateLinkedInContent, analyzeEngagement, generateHashtags, generateLinkedInImage } from '../services/gemini';
import { INDUSTRIES, TONES, LinkedInPost } from '../types';
import { Loader2, Send, Copy, Download, Sparkles, BarChart, Hash, Check, Bookmark, Image as ImageIcon, Wand2 } from 'lucide-react';
import Markdown from 'react-markdown';
import confetti from 'canvas-confetti';

const IMAGE_STYLES = [
  "Professional Corporate", "Minimalist Tech", "Vibrant Creative", 
  "Abstract Professional", "3D Illustration", "Photorealistic Office"
];

export default function ContentGenerator() {
  const [loading, setLoading] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  
  const [params, setParams] = useState({
    type: 'post' as 'post' | 'article' | 'hook' | 'carousel',
    industry: INDUSTRIES[0],
    topic: '',
    tone: TONES[0],
    targetAudience: '',
    highThinking: false,
    carouselSlides: 5,
    carouselHook: '',
    imageStyle: IMAGE_STYLES[0],
    imagePrompt: ''
  });

  const [result, setResult] = useState<{
    content: string;
    hashtags: string[];
    imageUrl?: string;
    analysis?: { score: number; tips: string[] };
  } | null>(null);

  const handleGenerate = async () => {
    if (!params.topic) return;
    setLoading(true);
    setResult(null);
    setSaved(false);
    
    try {
      const content = await generateLinkedInContent(params);
      const hashtags = await generateHashtags(content, params.industry);
      setResult({ content, hashtags });
      
      // Auto-analyze
      setAnalyzing(true);
      const analysis = await analyzeEngagement(content);
      setResult(prev => prev ? { ...prev, analysis } : null);
      setAnalyzing(false);
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    const prompt = params.imagePrompt || params.topic;
    if (!prompt) return;
    
    setGeneratingImage(true);
    try {
      const imageUrl = await generateLinkedInImage(prompt, params.imageStyle);
      setResult(prev => prev ? { ...prev, imageUrl } : { content: '', hashtags: [], imageUrl });
    } catch (error) {
      console.error(error);
    } finally {
      setGeneratingImage(false);
    }
  };

  const handleSave = async () => {
    if (!result || !auth.currentUser) return;
    
    try {
      await addDoc(collection(db, 'posts'), {
        userId: auth.currentUser.uid,
        content: result.content,
        hashtags: result.hashtags,
        type: params.type,
        industry: params.industry,
        engagementScore: result.analysis?.score || 0,
        tips: result.analysis?.tips || [],
        isSaved: true,
        createdAt: new Date().toISOString()
      });
      setSaved(true);
    } catch (error) {
      console.error(error);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Content Generator</h2>
        <p className="text-gray-500">Create viral LinkedIn content in seconds with AI.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Content Type</label>
              <select
                value={params.type}
                onChange={(e) => setParams({ ...params, type: e.target.value as any })}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              >
                <option value="post">Standard Post</option>
                <option value="article">Long-form Article</option>
                <option value="hook">Viral Hooks</option>
                <option value="carousel">Carousel Slides</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
              <select
                value={params.industry}
                onChange={(e) => setParams({ ...params, industry: e.target.value })}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              >
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tone of Voice</label>
              <select
                value={params.tone}
                onChange={(e) => setParams({ ...params, tone: e.target.value })}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              >
                {TONES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
              <input
                type="text"
                placeholder="e.g. CTOs at tech startups"
                value={params.targetAudience}
                onChange={(e) => setParams({ ...params, targetAudience: e.target.value })}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Topic / Key Points</label>
              <textarea
                rows={4}
                placeholder="What do you want to write about?"
                value={params.topic}
                onChange={(e) => setParams({ ...params, topic: e.target.value })}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
              />
            </div>

            {params.type === 'carousel' && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-xl border border-gray-100 animate-in fade-in slide-in-from-top-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Carousel Settings</h4>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Number of Slides</label>
                  <input
                    type="number"
                    min={3}
                    max={15}
                    value={params.carouselSlides}
                    onChange={(e) => setParams({ ...params, carouselSlides: parseInt(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Custom Hook (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 5 secrets to viral growth"
                    value={params.carouselHook}
                    onChange={(e) => setParams({ ...params, carouselHook: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <ImageIcon className="w-4 h-4 text-gray-400" />
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Visual Hook Generator</h4>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Image Style</label>
                <select
                  value={params.imageStyle}
                  onChange={(e) => setParams({ ...params, imageStyle: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                >
                  {IMAGE_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Image Description (Optional)</label>
                <input
                  type="text"
                  placeholder="Describe the visual..."
                  value={params.imagePrompt}
                  onChange={(e) => setParams({ ...params, imagePrompt: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                />
              </div>
              <button
                onClick={handleGenerateImage}
                disabled={generatingImage || (!params.topic && !params.imagePrompt)}
                className="w-full py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all disabled:opacity-50"
              >
                {generatingImage ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                Generate AI Visual
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50/50 rounded-xl border border-blue-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">High Thinking</span>
              </div>
              <button
                onClick={() => setParams({ ...params, highThinking: !params.highThinking })}
                className={`w-10 h-5 rounded-full transition-colors relative ${params.highThinking ? 'bg-blue-600' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-transform ${params.highThinking ? 'left-6' : 'left-1'}`} />
              </button>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !params.topic}
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-200"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              Generate Content
            </button>
          </div>
        </div>

        {/* Result Area */}
        <div className="lg:col-span-2 space-y-6">
          {result ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative">
                <div className="flex justify-between items-center mb-6">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold uppercase rounded-full tracking-wider">
                    Generated {params.type}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={copyToClipboard}
                      className="p-2 hover:bg-gray-50 rounded-lg transition-colors text-gray-500"
                      title="Copy to clipboard"
                    >
                      {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saved}
                      className={`p-2 rounded-lg transition-colors ${saved ? 'text-green-500 bg-green-50' : 'text-gray-500 hover:bg-gray-50'}`}
                      title="Save to library"
                    >
                      <Bookmark className="w-5 h-5" fill={saved ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>

                {result.imageUrl && (
                  <div className="mb-8 rounded-xl overflow-hidden border border-gray-100 shadow-sm group relative">
                    <img 
                      src={result.imageUrl} 
                      alt="Generated Visual" 
                      className="w-full aspect-video object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a 
                        href={result.imageUrl} 
                        download="linkedin-visual.png"
                        className="p-2 bg-white/90 backdrop-blur shadow-lg rounded-lg text-gray-700 hover:bg-white transition-all flex items-center gap-2 text-xs font-bold"
                      >
                        <Download className="w-4 h-4" />
                        Download Image
                      </a>
                    </div>
                  </div>
                )}

                <div className="prose prose-blue max-w-none text-gray-800 leading-relaxed">
                  <Markdown>{result.content}</Markdown>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-2 mb-3 text-gray-500 text-sm font-medium">
                    <Hash className="w-4 h-4" />
                    Recommended Hashtags
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.hashtags.map(tag => (
                      <span key={tag} className="px-3 py-1 bg-gray-50 text-gray-600 text-xs font-medium rounded-lg border border-gray-100">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Analysis Card */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-2xl shadow-xl text-white">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <BarChart className="w-6 h-6" />
                    <h3 className="text-xl font-bold">Engagement Analysis</h3>
                  </div>
                  {analyzing && <Loader2 className="w-5 h-5 animate-spin" />}
                </div>

                {result.analysis ? (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="md:col-span-1 flex flex-col items-center justify-center bg-white/10 rounded-2xl p-6">
                      <span className="text-4xl font-black">{result.analysis.score}</span>
                      <span className="text-xs uppercase tracking-widest opacity-70 mt-1">Score</span>
                    </div>
                    <div className="md:col-span-3 space-y-4">
                      <h4 className="font-semibold text-blue-100">AI Improvement Tips:</h4>
                      <ul className="space-y-2">
                        {result.analysis.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-300 mt-1.5 shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="h-24 flex items-center justify-center text-blue-200 italic">
                    Analyzing content performance...
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 text-center p-8">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to grow?</h3>
              <p className="text-gray-500 max-w-sm">
                Fill in the details on the left and let our AI engine generate your next viral LinkedIn post.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
