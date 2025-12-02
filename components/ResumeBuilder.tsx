import React, { useState } from 'react';
import { ResumeData, PortfolioItem } from '../types';
import { fileToBase64, parseResumeFromPdf } from '../services/geminiService';
import { IconUpload, IconPlus, IconTrash, IconImage, IconVideo, IconLink, IconFileText, IconSparkles, IconBriefcase, IconLock } from './Icons';

interface ResumeBuilderProps {
  data: ResumeData;
  onUpdate: (data: ResumeData) => void;
  onPreview: () => void;
}

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({ data, onUpdate, onPreview }) => {
  const [activeTab, setActiveTab] = useState<'teaser' | 'experience' | 'portfolio' | 'settings'>('teaser');
  const [isParsing, setIsParsing] = useState(false);
  const [parsingError, setParsingError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onUpdate({ ...data, [name]: value });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        onUpdate({ ...data, avatarUrl: base64 });
      } catch (err) {
        console.error("Failed to upload photo", err);
      }
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsParsing(true);
      setParsingError(null);
      try {
        const base64 = await fileToBase64(file);
        const extractedData = await parseResumeFromPdf(base64);
        
        onUpdate({
          ...data,
          fullName: extractedData.fullName || data.fullName,
          title: extractedData.title || data.title,
          email: extractedData.email || data.email,
          linkedinUrl: extractedData.linkedinUrl || data.linkedinUrl,
          teaserHeadline: extractedData.teaserHeadline || data.teaserHeadline,
          summary: extractedData.summary || data.summary,
          skills: extractedData.skills || data.skills,
          experience: extractedData.experience || data.experience,
          impactHighlights: extractedData.impactHighlights || data.impactHighlights,
        });
      } catch (err) {
        console.error("Failed to parse PDF", err);
        setParsingError("Failed to parse the PDF. Please try again or check the file.");
      } finally {
        setIsParsing(false);
      }
    }
  };

  const addExperienceItem = () => {
    const newItem = {
      role: '',
      company: '',
      period: '',
      description: ''
    };
    onUpdate({
      ...data,
      experience: [newItem, ...(data.experience || [])]
    });
  };

  const updateExperienceItem = (index: number, field: string, value: string) => {
    const updatedExperience = [...(data.experience || [])];
    updatedExperience[index] = { ...updatedExperience[index], [field]: value };
    onUpdate({ ...data, experience: updatedExperience });
  };

  const removeExperienceItem = (index: number) => {
    const updatedExperience = (data.experience || []).filter((_, i) => i !== index);
    onUpdate({ ...data, experience: updatedExperience });
  };

  const addPortfolioItem = () => {
    const newItem: PortfolioItem = {
      id: Date.now().toString(),
      type: 'link',
      title: '', // Initialize empty to show placeholder
      url: '',
      description: ''
    };
    onUpdate({
      ...data,
      portfolio: [...(data.portfolio || []), newItem]
    });
  };

  const updatePortfolioItem = (id: string, field: keyof PortfolioItem, value: string) => {
    const updatedPortfolio = (data.portfolio || []).map(item => 
      item.id === id ? { ...item, [field]: value } : item
    );
    onUpdate({ ...data, portfolio: updatedPortfolio });
  };

  const removePortfolioItem = (id: string) => {
    const updatedPortfolio = (data.portfolio || []).filter(item => item.id !== id);
    onUpdate({ ...data, portfolio: updatedPortfolio });
  };

  const handleSaveAndPreview = () => {
    // Validate Experience
    const experience = data.experience || [];
    const hasInvalidExperience = experience.some(exp => 
      !exp.role?.trim() || !exp.company?.trim() || !exp.period?.trim()
    );

    if (hasInvalidExperience) {
        setValidationError("Role, Company, and Period are required for all experience entries.");
        setActiveTab('experience');
        return;
    }

    setValidationError(null);
    onPreview();
  };

  return (
    <div className="max-w-4xl mx-auto bg-slate-800 rounded-xl shadow-2xl border border-slate-700 overflow-hidden">
      
      {/* Import Section */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 border-b border-slate-700">
        <div className="flex items-center justify-between">
          <div>
             <h3 className="text-lg font-bold text-white flex items-center gap-2">
               <IconSparkles /> AI Auto-Fill
             </h3>
             <p className="text-slate-400 text-sm">Upload your existing PDF resume to auto-populate fields.</p>
          </div>
          <label className={`
             flex items-center gap-2 px-4 py-2 rounded-lg font-bold cursor-pointer transition-all
             ${isParsing 
               ? 'bg-slate-700 text-slate-400 cursor-wait' 
               : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg hover:shadow-indigo-500/20'}
          `}>
             {isParsing ? (
               <>
                 <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                 Analyzing PDF...
               </>
             ) : (
               <>
                 <IconFileText />
                 Import PDF
               </>
             )}
             <input 
               type="file" 
               accept="application/pdf" 
               className="hidden" 
               disabled={isParsing}
               onChange={handlePdfUpload}
             />
          </label>
        </div>
        {parsingError && (
          <div className="mt-3 text-red-400 text-sm bg-red-400/10 p-2 rounded border border-red-400/20">
            {parsingError}
          </div>
        )}
      </div>

      <div className="flex border-b border-slate-700 overflow-x-auto">
        <button
          className={`flex-1 min-w-[100px] py-4 text-center font-bold text-lg transition-colors ${activeTab === 'teaser' ? 'bg-slate-700 text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-400 hover:text-white'}`}
          onClick={() => setActiveTab('teaser')}
        >
          Teaser
        </button>
        <button
          className={`flex-1 min-w-[100px] py-4 text-center font-bold text-lg transition-colors ${activeTab === 'experience' ? 'bg-slate-700 text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-400 hover:text-white'}`}
          onClick={() => setActiveTab('experience')}
        >
          Experience
        </button>
        <button
          className={`flex-1 min-w-[100px] py-4 text-center font-bold text-lg transition-colors ${activeTab === 'portfolio' ? 'bg-slate-700 text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-400 hover:text-white'}`}
          onClick={() => setActiveTab('portfolio')}
        >
          Portfolio
        </button>
        <button
          className={`flex-1 min-w-[100px] py-4 text-center font-bold text-lg transition-colors ${activeTab === 'settings' ? 'bg-slate-700 text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-400 hover:text-white'}`}
          onClick={() => setActiveTab('settings')}
        >
          Privacy & Highlights
        </button>
      </div>

      <div className="p-8">
        {activeTab === 'teaser' && (
          <div className="space-y-6">
            <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700/50">
              <h3 className="text-xl font-bold text-white mb-4">Profile Photo</h3>
              <div className="flex items-center gap-6">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-slate-600 bg-slate-800 flex-shrink-0">
                  {data.avatarUrl ? (
                    <img src={data.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500">
                      <IconImage />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <label className="cursor-pointer bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg inline-flex items-center gap-2 transition-colors">
                    <IconUpload />
                    <span>Upload Photo</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </label>
                  <p className="text-sm text-slate-500 mt-2">Recommended: Square JPG or PNG, max 2MB.</p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={data.fullName}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Professional Title</label>
                <input
                  type="text"
                  name="title"
                  value={data.title}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 outline-none"
                />
              </div>
            </div>

            <div className="bg-slate-900/30 p-4 rounded-lg border border-slate-700/30">
              <label className="block text-sm font-bold text-emerald-400 mb-4 flex items-center gap-2">
                  <IconLink /> Contact Info for Unlock
              </label>
              <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase text-slate-400 mb-1">Email Address</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        value={data.email || ''}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-slate-400 mb-1">LinkedIn URL</label>
                    <input
                        type="text"
                        name="linkedinUrl"
                        placeholder="https://linkedin.com/in/..."
                        value={data.linkedinUrl || ''}
                        onChange={handleInputChange}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 outline-none"
                    />
                  </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-emerald-400 mb-2 font-bold">Teaser Headline (Hook)</label>
              <input
                type="text"
                name="teaserHeadline"
                placeholder="e.g., Award-winning Designer ready to scale your brand"
                value={data.teaserHeadline || ''}
                onChange={handleInputChange}
                className="w-full bg-slate-900 border border-emerald-500/50 rounded-lg p-3 text-white focus:border-emerald-500 outline-none shadow-[0_0_10px_rgba(16,185,129,0.1)]"
              />
              <p className="text-xs text-slate-500 mt-1">This appears on the locked teaser page. Make it catchy!</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Teaser Summary</label>
              <textarea
                name="summary"
                rows={4}
                value={data.summary}
                onChange={handleInputChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 outline-none"
              />
            </div>
            
            <div className="pt-6 border-t border-slate-700/50">
                 <h3 className="text-lg font-bold text-white mb-4">Skills</h3>
                 <textarea
                    value={data.skills.join(', ')}
                    onChange={(e) => onUpdate({...data, skills: e.target.value.split(',').map(s => s.trim()).filter(s => s)})}
                    placeholder="React, Node.js, Design, Communication..."
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 outline-none"
                 />
                 <p className="text-xs text-slate-500 mt-1">Comma separated list</p>
            </div>
          </div>
        )}

        {activeTab === 'experience' && (
          <div className="space-y-6">
            <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700/50 mb-6">
                <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2"><IconBriefcase /> Work Experience</h3>
                <p className="text-slate-400 text-sm mb-4">
                  Add your relevant work history. Role, Company, and Period are required fields.
                </p>
                <button 
                    onClick={addExperienceItem}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition-colors"
                >
                    <IconPlus /> Add Role
                </button>
            </div>

            {validationError && (
                 <div className="mb-4 text-red-400 text-sm bg-red-400/10 p-3 rounded border border-red-400/20 font-semibold text-center">
                    {validationError}
                 </div>
            )}

            <div className="space-y-4">
               {(data.experience || []).map((exp, index) => (
                   <div key={index} className="bg-slate-700/50 border border-slate-600 rounded-xl p-4 relative transition-all hover:border-slate-500">
                        <button onClick={() => removeExperienceItem(index)} className="absolute top-4 right-4 text-red-400 hover:text-red-300 p-1">
                            <IconTrash />
                        </button>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="md:col-span-1">
                                <label className="block text-xs uppercase text-slate-400 mb-1">Role *</label>
                                <input 
                                    type="text" 
                                    value={exp.role} 
                                    onChange={(e) => updateExperienceItem(index, 'role', e.target.value)}
                                    className={`w-full bg-slate-900 border ${!exp.role.trim() && validationError ? 'border-red-500' : 'border-slate-700'} rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none`}
                                    placeholder="e.g. Senior Product Manager"
                                />
                            </div>
                            <div className="md:col-span-1">
                                <label className="block text-xs uppercase text-slate-400 mb-1">Company *</label>
                                <input 
                                    type="text" 
                                    value={exp.company} 
                                    onChange={(e) => updateExperienceItem(index, 'company', e.target.value)}
                                    className={`w-full bg-slate-900 border ${!exp.company.trim() && validationError ? 'border-red-500' : 'border-slate-700'} rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none`}
                                    placeholder="e.g. Acme Corp"
                                />
                            </div>
                            <div className="md:col-span-1">
                                <label className="block text-xs uppercase text-slate-400 mb-1">Period *</label>
                                <input 
                                    type="text" 
                                    value={exp.period} 
                                    onChange={(e) => updateExperienceItem(index, 'period', e.target.value)}
                                    className={`w-full bg-slate-900 border ${!exp.period.trim() && validationError ? 'border-red-500' : 'border-slate-700'} rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none`}
                                    placeholder="e.g. Jan 2020 - Present"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs uppercase text-slate-400 mb-1">Description</label>
                                <textarea 
                                    value={exp.description} 
                                    onChange={(e) => updateExperienceItem(index, 'description', e.target.value)}
                                    rows={3}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                                    placeholder="Briefly describe your responsibilities and achievements..."
                                />
                            </div>
                        </div>
                   </div>
               ))}
               {(data.experience || []).length === 0 && (
                 <div className="text-center py-8 text-slate-500 italic">No experience added yet.</div>
               )}
            </div>
          </div>
        )}

        {activeTab === 'portfolio' && (
          <div className="space-y-6">
             <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700/50 mb-6">
                <h3 className="text-xl font-bold text-white mb-2">Embedded Content</h3>
                <p className="text-slate-400 text-sm mb-4">
                  Add external links, images, or videos (YouTube/Vimeo) to your resume. 
                  These will be displayed in a grid when the resume is unlocked.
                </p>
                <button 
                    onClick={addPortfolioItem}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition-colors"
                >
                    <IconPlus /> Add Content
                </button>
             </div>

             <div className="space-y-4">
                {(data.portfolio || []).map((item, index) => (
                    <div key={item.id} className="bg-slate-700/50 border border-slate-600 rounded-xl p-4 transition-all hover:border-slate-500">
                        <div className="flex justify-between items-start mb-4">
                            <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-xs uppercase font-bold tracking-wider flex items-center gap-1">
                                {item.type === 'video' ? <IconVideo /> : item.type === 'image' ? <IconImage /> : <IconLink />}
                                {item.type}
                            </span>
                            <button onClick={() => removePortfolioItem(item.id)} className="text-red-400 hover:text-red-300 p-1">
                                <IconTrash />
                            </button>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase text-slate-400 mb-1">Title</label>
                                <input 
                                    type="text" 
                                    value={item.title}
                                    onChange={(e) => updatePortfolioItem(item.id, 'title', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                                    placeholder="Project Name"
                                />
                            </div>
                             <div>
                                <label className="block text-xs uppercase text-slate-400 mb-1">Type</label>
                                <select 
                                    value={item.type}
                                    onChange={(e) => updatePortfolioItem(item.id, 'type', e.target.value as any)}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                                >
                                    <option value="link">External Link</option>
                                    <option value="image">Image URL</option>
                                    <option value="video">Video URL (YouTube/Vimeo)</option>
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs uppercase text-slate-400 mb-1">URL / Source</label>
                                <input 
                                    type="text" 
                                    value={item.url}
                                    onChange={(e) => updatePortfolioItem(item.id, 'url', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                                    placeholder={item.type === 'video' ? "https://youtube.com/watch?v=..." : "https://example.com/project"}
                                />
                            </div>
                             <div className="md:col-span-2">
                                <label className="block text-xs uppercase text-slate-400 mb-1">Description (Optional)</label>
                                <input 
                                    type="text" 
                                    value={item.description || ''}
                                    onChange={(e) => updatePortfolioItem(item.id, 'description', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                                    placeholder="Brief description of work..."
                                />
                            </div>
                        </div>
                    </div>
                ))}
                {(data.portfolio || []).length === 0 && (
                    <div className="text-center py-8 text-slate-500 italic">
                        No embedded content yet. Click "Add Content" to start.
                    </div>
                )}
             </div>
        )}

        {activeTab === 'settings' && (
            <div className="space-y-6">
                 {/* Impact Highlights Configuration */}
                 <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700/50">
                    <h3 className="text-xl font-bold text-white mb-2">Impact Highlights</h3>
                    <p className="text-slate-400 text-sm mb-4">
                        These are short, punchy statistics or facts (e.g., "10 Years Exp", "$5M Revenue", "Ex-Google") that appear 
                        <strong className="text-emerald-400"> BEFORE</strong> the resume is unlocked. This proves your value immediately.
                    </p>
                    
                    <textarea
                        value={(data.impactHighlights || []).join(', ')}
                        onChange={(e) => onUpdate({ ...data, impactHighlights: e.target.value.split(',').map(s => s.trim()).filter(s => s) })}
                        placeholder="10 Years Experience, MBA Graduate, Managed 50 Person Team..."
                        rows={3}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:border-emerald-500 outline-none"
                    />
                    <p className="text-xs text-slate-500 mt-1">Separate with commas. Aim for 3-4 key highlights.</p>
                 </div>

                 {/* Privacy Settings */}
                 <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700/50">
                    <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                        <IconLock /> Privacy Settings
                    </h3>
                    <p className="text-slate-400 text-sm mb-4">
                        Turn this resume into a secure document. Users will need a passcode to unlock it.
                    </p>

                    <div className="flex items-center gap-4 mb-4">
                        <label className="text-sm font-medium text-slate-300">Access Code (Optional)</label>
                        <input
                            type="text"
                            placeholder="e.g. 1234 or HIREME"
                            value={data.accessCode || ''}
                            onChange={(e) => onUpdate({ ...data, accessCode: e.target.value })}
                            className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:border-emerald-500 outline-none w-48"
                        />
                    </div>
                    <p className="text-xs text-slate-500">Leave empty to allow anyone to unlock with a click. Set a code to restrict access.</p>
                 </div>
            </div>
        )}
      </div>

      <div className="p-6 bg-slate-900 border-t border-slate-700 flex justify-end">
        <button 
            onClick={handleSaveAndPreview}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-lg font-bold shadow-lg transition-transform hover:scale-105"
        >
            Save & Preview
        </button>
      </div>
    </div>
  );
};