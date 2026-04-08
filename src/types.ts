export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  industry?: string;
  targetAudience?: string;
  toneOfVoice?: string;
  brandingKeywords?: string[];
  createdAt: string;
}

export interface LinkedInPost {
  id?: string;
  userId: string;
  content: string;
  type: 'post' | 'article' | 'hook' | 'carousel';
  industry: string;
  hashtags: string[];
  engagementScore?: number;
  tips?: string[];
  isSaved: boolean;
  createdAt: string;
}

export const INDUSTRIES = [
  "Technology", "Software Engineering", "Marketing", "Finance", "Healthcare",
  "Education", "Real Estate", "E-commerce", "Artificial Intelligence", "SaaS",
  "Consulting", "Human Resources", "Design", "Sales", "Entrepreneurship",
  "Data Science", "Cybersecurity", "Blockchain", "Venture Capital", "Legal"
];

export const TONES = [
  "Professional", "Conversational", "Thought Leader", "Provocative", 
  "Inspirational", "Educational", "Humorous", "Data-Driven"
];
