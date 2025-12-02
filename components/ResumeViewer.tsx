import React, { useState } from 'react';
import { ResumeData, PortfolioItem } from '../types';
import { IconLock, IconUnlock, IconExternalLink, IconVideo, IconImage, IconMail, IconLinkedin, IconDownload } from './Icons';

interface ResumeViewerProps {
  data: ResumeData;
}

const getYoutubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const getVimeoId = (url: string) => {
    const regExp = /vimeo\.com\/(\d+)/;
    const match = url.match(regExp);
    return match ? match[1] : null;
}

const PortfolioCard: React.FC<{ item: PortfolioItem }> = ({ item }) => {
    const youtubeId = item.type === 'video' ? getYoutubeId(item.url) : null;
    const vimeoId = item.type === 'video' && !youtubeId ? getVimeoId(item.url) : null;

    return (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow break-inside-avoid">
            <div className="h-48 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                {item.type === 'image' ? (
                    <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                ) : item.type === 'video' ? (
                    youtubeId ? (
                        <iframe 
                            width="100%" 
                            height="100%" 
                            src={`https://www.youtube.com/embed/${youtubeId}`} 
                            title={item.title} 
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen
                        ></iframe>
                    ) : vimeoId ? (
                        <iframe 
                            src={`https://player.vimeo.com/video/${vimeoId}`} 
                            width="100%" 
                            height="100%" 
                            frameBorder="0" 
                            allow="autoplay; fullscreen; picture-in-picture" 
                            allowFullScreen
                            title={item.title}
                        ></iframe>
                    ) : (
                        <div className="flex flex-col items-center text-slate-400">
                             <IconVideo />
                             <span className="text-xs mt-2">Video Link</span>
                        </div>
                    )
                ) : (
                    <div className="flex flex-col items-center text-slate-400">
                        <IconExternalLink />
                        <span className="text-xs mt-2">External Link</span>
                    </div>
                )}
            </div>
            <div className="p-4">
                <h4 className="font-bold text-slate-800 mb-1 flex items-center gap-2">
                    {item.title}
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-emerald-500 print:hidden">
                        <IconExternalLink />
                    </a>
                </h4>
                {item.description && <p className="text-sm text-slate-600 line-clamp-2">{item.description}</p>}
            </div>
        </div>
    );
};

const ResumeViewer: React.FC<ResumeViewerProps> = ({ data }) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleUnlock = () => {
    if (data.accessCode && data.accessCode.trim() !== "") {
        if (passcodeInput.trim() === data.accessCode) {
            setIsUnlocked(true);
            setError(null);
        } else {
            setError("Incorrect Access Code");
        }
    } else {
        setIsUnlocked(true);
    }
  };
  
  const handlePrint = () => {
    window.print();
  };

  // Determine what title to show: custom teaser headline or professional title
  const displayTitle = !isUnlocked && data.teaserHeadline ? data.teaserHeadline : data.title;

  return (
    <div className="w-full max-w-4xl mx-auto bg-white text-slate-900 shadow-2xl rounded-xl overflow-hidden min-h-[80vh] relative transition-all duration-500 print:shadow-none print:min-h-0">
      {/* Header (Always Visible) */}
      <div className="bg-slate-900 text-white p-8 md:p-12 text-center relative overflow-hidden transition-all duration-500 print:text-black print:bg-white print:border-b-2 print:border-slate-900">
        <div className="relative z-10">
          {data.avatarUrl && (
            <img 
              src={data.avatarUrl} 
              alt="Profile" 
              className="w-32 h-32 rounded-full border-4 border-emerald-400 mx-auto mb-6 object-cover shadow-lg bg-slate-800 print:border-slate-900"
            />
          )}
          <h1 className="text-4xl md:text-5xl font-bold mb-3">{data.fullName}</h1>
          <p className={`text-xl font-medium tracking-wide uppercase transition-colors duration-300 ${!isUnlocked && data.teaserHeadline ? 'text-emerald-300 font-bold' : 'text-emerald-400'} print:text-slate-700`}>
            {displayTitle}
          </p>

          {/* Impact Highlights - The "Utility" added to the teaser */}
          {!isUnlocked && data.impactHighlights && data.impactHighlights.length > 0 && (
              <div className="flex flex-wrap justify-center gap-3 mt-8 animate-fade-in-up">
                  {data.impactHighlights.map((highlight, idx) => (
                      <span key={idx} className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-200 px-4 py-2 rounded-full text-sm font-bold shadow-sm backdrop-blur-sm">
                          {highlight}
                      </span>
                  ))}
              </div>
          )}
        </div>
        {/* Decorative BG pattern */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500 via-slate-900 to-slate-900 print:hidden"></div>
      </div>

      {/* Content Container */}
      <div className="relative">
        
        {/* Teaser / Summary Section (Visible Initially) */}
        <div className={`p-8 md:p-12 transition-all duration-500 ${isUnlocked ? 'opacity-100' : 'opacity-100'}`}>
           <h2 className="text-2xl font-bold mb-4 text-slate-800 border-b-2 border-emerald-400 inline-block pb-1 print:border-slate-900">Summary</h2>
           <p className="text-lg leading-relaxed text-slate-600 mb-8 whitespace-pre-wrap print:text-black">{data.summary}</p>
           
           {!isUnlocked && (
             <div className="flex flex-col items-center justify-center mt-12 mb-8 animate-pulse print:hidden">
                <p className="text-slate-500 italic mb-4">Want to see the skills that drive these results?</p>
             </div>
           )}
        </div>

        {/* Locked Content (Hidden or Blurred) */}
        <div className={`p-8 md:p-12 pt-0 transition-all duration-700 ease-in-out ${isUnlocked ? 'opacity-100 translate-y-0 filter-none' : 'blur-teaser opacity-40 select-none h-48 overflow-hidden'}`}>
            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <h3 className="text-xl font-bold mb-4 text-slate-800">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                        {data.skills.map(skill => (
                            <span key={skill} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm font-semibold print:border print:border-slate-200">{skill}</span>
                        ))}
                    </div>
                </div>
                <div className="md:col-span-2">
                    <h3 className="text-xl font-bold mb-4 text-slate-800">Experience</h3>
                    <div className="space-y-6">
                        {data.experience.map((exp, idx) => (
                            <div key={idx} className="border-l-4 border-emerald-400 pl-4 print:border-slate-800">
                                <h4 className="font-bold text-lg">{exp.role}</h4>
                                <p className="text-emerald-600 font-medium print:text-slate-600">{exp.company} | {exp.period}</p>
                                <p className="text-slate-600 mt-2 print:text-black">{exp.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Portfolio Section */}
            {data.portfolio && data.portfolio.length > 0 && (
                <div className="mt-12 pt-12 border-t border-slate-200 print:break-before-auto">
                    <h3 className="text-2xl font-bold mb-6 text-slate-800">Portfolio & Work</h3>
                    <div className="grid md:grid-cols-2 gap-6 print:grid-cols-1">
                        {data.portfolio.map(item => (
                            <PortfolioCard key={item.id} item={item} />
                        ))}
                    </div>
                </div>
            )}
            
            {/* Additional Contact Section only visible on unlock */}
            <div className="mt-12 p-8 bg-slate-50 rounded-xl border border-slate-200 text-center print:hidden">
                <h3 className="text-2xl font-bold mb-6 text-slate-800">Ready to unlock the next step?</h3>
                <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
                    <a 
                        href={`mailto:${data.email || ''}`}
                        className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-emerald-700 transition-colors shadow-md hover:shadow-lg"
                    >
                        <IconMail />
                        Email Me
                    </a>
                    {data.linkedinUrl && (
                        <a 
                            href={data.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 bg-[#0077b5] text-white px-8 py-3 rounded-lg font-bold hover:bg-[#006097] transition-colors shadow-md hover:shadow-lg"
                        >
                            <IconLinkedin />
                            LinkedIn
                        </a>
                    )}
                    <button 
                        onClick={handlePrint}
                        className="flex items-center justify-center gap-2 bg-slate-800 text-white px-8 py-3 rounded-lg font-bold hover:bg-slate-700 transition-colors shadow-md hover:shadow-lg"
                    >
                        <IconDownload />
                        Download PDF
                    </button>
                </div>
            </div>
            
            {/* Print-only contact info footer */}
            <div className="hidden print:block mt-12 pt-8 border-t border-slate-300 text-center">
                <div className="flex justify-center gap-8 text-sm text-slate-600">
                     {data.email && <div className="flex items-center gap-2"><IconMail /> {data.email}</div>}
                     {data.linkedinUrl && <div className="flex items-center gap-2"><IconLinkedin /> {data.linkedinUrl}</div>}
                </div>
            </div>
        </div>

        {/* The Unlock Overlay/Button */}
        {!isUnlocked && (
            <div className="absolute bottom-0 left-0 w-full h-2/3 bg-gradient-to-t from-white via-white/90 to-transparent flex items-end justify-center pb-20 z-20 print:hidden">
                <div className="flex flex-col items-center gap-4 w-full max-w-md px-6">
                    {data.accessCode && (
                        <div className="w-full bg-slate-100 p-4 rounded-xl shadow-lg border border-slate-200">
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-2 text-center">Protected Document</label>
                             <input 
                                type="password" 
                                placeholder="Enter Access Code" 
                                value={passcodeInput}
                                onChange={(e) => setPasscodeInput(e.target.value)}
                                className="w-full text-center text-lg p-2 rounded border border-slate-300 focus:border-emerald-500 outline-none mb-2"
                             />
                             {error && <p className="text-red-500 text-sm text-center font-semibold mb-2">{error}</p>}
                        </div>
                    )}

                    <button 
                        onClick={handleUnlock}
                        className="group relative flex items-center gap-3 bg-slate-900 hover:bg-emerald-600 text-white px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 ring-4 ring-white"
                    >
                        <IconLock />
                        <span>{data.accessCode ? "UNLOCK SECURE DOCUMENT" : "HIRE ME TO UNLOCK MY FULL POTENTIAL"}</span>
                        <div className="absolute -inset-1 rounded-full bg-emerald-400 opacity-20 group-hover:opacity-40 blur transition-opacity"></div>
                    </button>
                </div>
            </div>
        )}

        {isUnlocked && (
             <div className="absolute top-4 right-4 text-emerald-600 flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-full text-sm font-bold border border-emerald-200 print:hidden">
                <IconUnlock />
                <span>Unlocked</span>
             </div>
        )}
      </div>
    </div>
  );
};

export default ResumeViewer;