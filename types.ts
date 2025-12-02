export enum AppView {
  HOME = 'HOME',
  RESUME_BUILDER = 'RESUME_BUILDER',
  RESUME_VIEWER = 'RESUME_VIEWER',
  CHAT = 'CHAT'
}

export enum ImageMode {
  GENERATE = 'GENERATE',
  EDIT = 'EDIT'
}

export enum ImageSize {
  SIZE_1K = '1K',
  SIZE_2K = '2K',
  SIZE_4K = '4K'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface PortfolioItem {
  id: string;
  type: 'link' | 'image' | 'video';
  title: string;
  url: string;
  description?: string;
}

export interface ResumeData {
  fullName: string;
  title: string;
  email?: string;
  linkedinUrl?: string;
  teaserHeadline?: string; // Customizable teaser headline
  summary: string; // The "Teaser" content
  
  // New: High-level metrics visible BEFORE unlock (e.g. "10 Years Exp", "30% Growth")
  impactHighlights?: string[]; 
  
  // New: Privacy Control
  accessCode?: string; // If set, requires this code to unlock

  fullContent: string; // The "Locked" content
  skills: string[];
  experience: {
    role: string;
    company: string;
    period: string;
    description: string;
  }[];
  avatarUrl?: string;
  portfolio?: PortfolioItem[]; // Embedded content
}