import React, { useState, useRef } from 'react';
import { AppView, ResumeData } from './types';
import ResumeViewer from './components/ResumeViewer';
import { ResumeBuilder } from './components/ResumeBuilder';
import ChatBot from './components/ChatBot';
import { IconLock, IconFileText, IconUpload } from './components/Icons';
import { fileToBase64, parseResumeFromPdf } from './services/geminiService';

// Mock Data for the Resume
const INITIAL_RESUME: ResumeData = {
  fullName: "Alex Rivera",
  title: "Senior Full-Stack Developer",
  email: "alex.rivera@example.com",
  linkedinUrl: "https://www.linkedin.com",
  teaserHeadline: "Architecting Scalable Systems that Drive Revenue",
  impactHighlights: ["10+ Years Experience", "Reduced Cloud Costs by 40%", "Scaled to 1M+ Users"],
  summary: "A results-driven engineer who scaled an e-commerce platform to 1M+ users and reduced cloud costs by 40%. Specialized in React, Node.js, and cloud architecture.",
  fullContent: "Full Content Placeholder",
  avatarUrl: "https://picsum.photos/200/200",
  skills: ["React", "TypeScript", "AWS", "Node.js", "System Design", "GraphQL"],
  experience: [
    {
      role: "Senior Software Engineer",
      company: "TechFlow Solutions",
      period: "2021 - Present",
      description: "Led the migration of legacy monolith to microservices. Improved deployment frequency by 300%. Mentored 4 junior developers."
    },
    {
      role: "Frontend Developer",
      company: "Creative Spark",
      period: "2018 - 2021",
      description: "Built responsive UIs for top-tier clients. Implemented a new design system reducing development time by 20%."
    }
  ],
  portfolio: []
};

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [resumeData, setResumeData] = useState<ResumeData>(INITIAL_RESUME);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePdfImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsParsing(true);
      try {
        const base64 = await fileToBase64(file);
        const extractedData = await parseResumeFromPdf(base64);
        
        setResumeData(prev => ({
          ...prev,
          ...extractedData,
          // Fallbacks for arrays to ensure UI doesn't break
          skills: extractedData.skills || [],
          experience: extractedData.experience || [],
          impactHighlights: extractedData.impactHighlights || [],
        }));
        
        // Jump straight to viewer to show the "Magic" of PDF -> Interactive
        setView(AppView.RESUME_VIEWER);
      } catch (error) {
        console.error("PDF Parsing failed:", error);
        alert("We couldn't parse that PDF. Please try a different file or check your internet connection.");
      } finally {
        setIsParsing(false);
        // Reset input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  // Clean, professional navigation
  const renderNav = () => (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView(AppView.HOME)}>
            <div className="bg-slate-900 text-emerald-400 p-2 rounded-lg group-hover:bg-slate-800 transition-colors">
                <IconLock /> 
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">Unlock<span className="text-emerald-500">Me</span></span>
          </div>
          <div className="flex gap-6 items-center">
             <button 
                onClick={() => setView(AppView.RESUME_BUILDER)}
                className={`text-sm font-semibold transition-colors ${view === AppView.RESUME_BUILDER ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-900'}`}
             >
                Builder
             </button>
             <button 
                onClick={() => setView(AppView.RESUME_VIEWER)}
                className={`text-sm font-semibold transition-colors ${view === AppView.RESUME_VIEWER ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-900'}`}
             >
                Preview
             </button>
             <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isParsing}
                className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center gap-2 disabled:opacity-70 disabled:cursor-wait"
             >
                {isParsing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <IconUpload /> Import Resume
                  </>
                )}
             </button>
          </div>
        </div>
      </div>
    </nav>
  );

  const renderContent = () => {
    switch (view) {
      case AppView.HOME:
        return (
          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-5rem)] px-4 bg-slate-50">
            <div className="w-full max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                <div className="text-left space-y-8">
                    <div className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 font-bold rounded-full text-sm mb-2">
                        The Interactive Resume Platform
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-tight">
                      Turn your <span className="text-slate-400 decoration-4 underline decoration-red-500 line-through">PDF</span><br/>
                      into a <span className="text-emerald-500">Story.</span>
                    </h1>
                    <p className="text-xl text-slate-600 max-w-lg leading-relaxed">
                      Don't just send a file. Send an experience. Tease your value, build curiosity, and let employers unlock your full potential.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isParsing}
                            className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-xl hover:shadow-emerald-500/30 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
                        >
                             {isParsing ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Analyzing PDF...
                                </>
                             ) : (
                                <>
                                    <IconFileText /> Import PDF Resume
                                </>
                             )}
                        </button>
                        <button 
                            onClick={() => setView(AppView.RESUME_VIEWER)}
                            className="bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-200 px-8 py-4 rounded-xl font-bold text-lg transition-all hover:border-slate-300 flex items-center justify-center gap-2"
                        >
                            View Demo
                        </button>
                    </div>
                    <div className="text-slate-400 text-sm">
                        No PDF? <button onClick={() => setView(AppView.RESUME_BUILDER)} className="underline hover:text-slate-600">Build manually</button>
                    </div>
                </div>
                <div className="relative hidden md:block">
                     {/* Abstract Visual Representation of the Resume */}
                     <div className="absolute inset-0 bg-gradient-to-tr from-emerald-200 to-indigo-200 rounded-2xl blur-3xl opacity-30 transform rotate-6"></div>
                     <div className="relative bg-white p-6 rounded-2xl shadow-2xl border border-slate-100 transform -rotate-3 transition-transform hover:rotate-0 duration-500">
                        <div className="flex items-center gap-4 mb-6 border-b border-slate-100 pb-4">
                            <div className="w-16 h-16 rounded-full bg-slate-200 overflow-hidden">
                                <img src="https://picsum.photos/200/200" alt="Avatar" className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <div className="h-6 w-48 bg-slate-800 rounded mb-2"></div>
                                <div className="h-4 w-32 bg-emerald-100 rounded"></div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="h-24 bg-slate-50 rounded-lg w-full border border-dashed border-slate-200 flex items-center justify-center text-slate-400">
                                <IconLock />
                            </div>
                            <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                            <div className="h-4 bg-slate-100 rounded w-5/6"></div>
                            <div className="h-4 bg-slate-100 rounded w-1/2"></div>
                        </div>
                        <div className="mt-8">
                             <button className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold text-sm">HIRE ME TO UNLOCK</button>
                        </div>
                     </div>
                </div>
            </div>
          </div>
        );
      case AppView.RESUME_BUILDER:
        return (
            <div className="min-h-screen bg-slate-50 py-12 px-4">
                <div className="max-w-4xl mx-auto mb-8 text-center md:text-left">
                    <h2 className="text-3xl font-bold text-slate-900">Resume Builder</h2>
                    <p className="text-slate-500">Craft your narrative and configure your teaser.</p>
                </div>
                <ResumeBuilder 
                    data={resumeData} 
                    onUpdate={setResumeData} 
                    onPreview={() => setView(AppView.RESUME_VIEWER)} 
                />
            </div>
        );
      case AppView.RESUME_VIEWER:
        return (
            <div className="min-h-screen bg-slate-100 py-12 px-4 flex flex-col items-center print:bg-white print:p-0">
                 <div className="mb-8 flex gap-4 print:hidden">
                     <button onClick={() => setView(AppView.RESUME_BUILDER)} className="bg-white px-4 py-2 rounded-full text-slate-600 text-sm font-semibold shadow-sm border border-slate-200 hover:text-emerald-600 transition-colors">
                        ← Back to Editor
                     </button>
                 </div>
                <ResumeViewer data={resumeData} />
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Hidden File Input for "Import Resume" actions */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handlePdfImport} 
        accept="application/pdf" 
        className="hidden" 
      />
      
      {renderNav()}
      <main>
        {renderContent()}
      </main>
      <ChatBot />
    </div>
  );
};

export default App;