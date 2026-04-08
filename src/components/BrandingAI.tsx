import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { INDUSTRIES, TONES, UserProfile } from '../types';
import { User, Target, Volume2, Key, Save, Check, Loader2 } from 'lucide-react';

export default function BrandingAI() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    industry: INDUSTRIES[0],
    toneOfVoice: TONES[0],
    targetAudience: '',
    brandingKeywords: []
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!auth.currentUser) return;
      try {
        const docRef = doc(db, 'users', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'users', auth.currentUser.uid), {
        ...profile,
        uid: auth.currentUser.uid,
        email: auth.currentUser.email,
        displayName: auth.currentUser.displayName,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 animate-pulse space-y-8">
    <div className="h-12 w-64 bg-gray-200 rounded-lg" />
    <div className="h-96 bg-gray-100 rounded-2xl" />
  </div>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Personal Branding AI</h2>
        <p className="text-gray-500">Configure your AI engine to match your unique professional voice.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
        {/* Basic Info */}
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <User className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Core Identity</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Primary Industry</label>
              <select
                value={profile.industry}
                onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              >
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tone of Voice</label>
              <select
                value={profile.toneOfVoice}
                onChange={(e) => setProfile({ ...profile, toneOfVoice: e.target.value })}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              >
                {TONES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Audience */}
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Target Audience</h3>
          </div>
          <textarea
            rows={3}
            placeholder="Describe who you want to reach (e.g. Early-stage founders, HR managers in tech...)"
            value={profile.targetAudience}
            onChange={(e) => setProfile({ ...profile, targetAudience: e.target.value })}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
          />
        </div>

        {/* Keywords */}
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Key className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Branding Keywords</h3>
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {profile.brandingKeywords?.map((kw, i) => (
              <span key={i} className="px-3 py-1 bg-purple-50 text-purple-600 text-sm font-medium rounded-full flex items-center gap-2">
                {kw}
                <button 
                  onClick={() => setProfile({ ...profile, brandingKeywords: profile.brandingKeywords?.filter((_, idx) => idx !== i) })}
                  className="hover:text-purple-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            type="text"
            placeholder="Add a keyword (press Enter)"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.currentTarget.value) {
                setProfile({ ...profile, brandingKeywords: [...(profile.brandingKeywords || []), e.currentTarget.value] });
                e.currentTarget.value = '';
              }
            }}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>

        <div className="p-8 bg-gray-50/50 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : saved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
            {saved ? 'Settings Saved' : 'Save Branding Profile'}
          </button>
        </div>
      </div>
    </div>
  );
}
