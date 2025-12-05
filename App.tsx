import React, { useState, useRef, useEffect } from 'react';
import SectionCard from './components/SectionCard';
import Modal from './components/Modal';
import { ArrowRight } from './components/Icons';
import { AppStage, GenerationData, CardVariant } from './types';
import { generateResearch, generatePRD, generateTechAnalysis, generatePlan, generateDesign } from './services/geminiService';

function App() {
  const [stage, setStage] = useState<AppStage>(AppStage.IDLE);
  const [inputIdea, setInputIdea] = useState('');
  const [data, setData] = useState<GenerationData>({
    idea: '',
    researchContext: '',
    prd: '',
    techAnalysis: '',
    implementationPlan: '',
    designs: ''
  });
  
  const [modalState, setModalState] = useState<{ isOpen: boolean; title: string; content: string; variant: CardVariant }>({
    isOpen: false,
    title: '',
    content: '',
    variant: 'default'
  });

  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Scroll detection for sticky header
  useEffect(() => {
    const handleScroll = () => {
      // Show sticky header after scrolling past the main header area (approx 120px)
      setShowStickyHeader(window.scrollY > 120);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [inputIdea]);

  const handleStart = async () => {
    if (!inputIdea.trim()) return;

    setStage(AppStage.RESEARCHING);
    setData(prev => ({ ...prev, idea: inputIdea }));

    try {
      // Step 1: Research
      const research = await generateResearch(inputIdea);
      setData(prev => ({ ...prev, researchContext: research }));
      
      // Step 2: PRD
      setStage(AppStage.GENERATING_PRD);
      const prd = await generatePRD(inputIdea, research);
      setData(prev => ({ ...prev, prd }));

      // Step 3: Tech
      setStage(AppStage.ANALYZING_TECH);
      const tech = await generateTechAnalysis(prd);
      setData(prev => ({ ...prev, techAnalysis: tech }));

      // Step 4: Plan
      setStage(AppStage.PLANNING);
      const plan = await generatePlan(tech);
      setData(prev => ({ ...prev, implementationPlan: plan }));

      // Step 5: Designs
      setStage(AppStage.GENERATING_DESIGNS);
      const designs = await generateDesign(inputIdea);
      setData(prev => ({ ...prev, designs }));

      setStage(AppStage.COMPLETE);

    } catch (error) {
      console.error(error);
      setStage(AppStage.ERROR);
      alert("Something went wrong with the AI generation. Please check your API Key and try again.");
    }
  };

  const openModal = (title: string, content: string, variant: CardVariant) => {
    setModalState({ isOpen: true, title, content, variant });
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4] font-sans selection:bg-card-purple selection:text-black">
      
      {/* Sticky Context Bar (Lift & Fade Animation) */}
      <div 
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] bg-[#F4F4F4]/90 backdrop-blur-md border-b border-black/5 shadow-sm px-6 py-4 flex justify-between items-center
          ${showStickyHeader ? 'translate-y-0 opacity-100 pointer-events-auto' : '-translate-y-3 opacity-0 pointer-events-none'}
        `}
      >
        <div className="flex items-center gap-4 overflow-hidden">
             <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-xs shrink-0">VF</div>
             <div className="flex flex-col min-w-0 pr-4">
                 <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">Current Project</span>
                 <span className="font-bold text-lg truncate leading-tight block w-full">
                    {inputIdea || "Untitled Idea"}
                 </span>
             </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
            <div className={`w-2.5 h-2.5 rounded-full ${stage === AppStage.IDLE || stage === AppStage.COMPLETE ? 'bg-green-500' : 'bg-yellow-400 animate-pulse'}`}></div>
            <span className="text-xs font-bold uppercase hidden md:block">
                {stage === AppStage.IDLE ? 'Ready' : stage === AppStage.COMPLETE ? 'Done' : 'Processing'}
            </span>
        </div>
      </div>

      {/* Main Standard Header (Scrolls away) */}
      <header className="p-8 md:p-12 pb-4 flex justify-between items-start">
        <div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter leading-none mb-2">
            Visionary<br/>Forge
          </h1>
          <div className="flex items-center gap-3 h-8">
             <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm shrink-0">VF</div>
             <p className="text-sm font-semibold opacity-50 uppercase tracking-widest whitespace-nowrap">AI Product Architect</p>
          </div>
        </div>
        
        <div className="hidden md:block text-right">
             <div className="text-sm font-bold opacity-40 uppercase">Status</div>
             <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${stage === AppStage.IDLE || stage === AppStage.COMPLETE ? 'bg-green-500' : 'bg-yellow-400 animate-pulse'}`}></div>
                <span className="font-bold">{stage === AppStage.IDLE ? 'Ready' : stage === AppStage.COMPLETE ? 'Done' : 'Processing'}</span>
             </div>
        </div>
      </header>

      <main className="max-w-md md:max-w-lg lg:max-w-xl mx-auto px-6 pb-20 pt-4">
        
        {/* Input Section - Only editable when IDLE */}
        <div className={`mb-12 transition-all duration-500 ${stage !== AppStage.IDLE ? 'opacity-80 pointer-events-none' : 'opacity-100'}`}>
          <label className="block text-sm font-bold uppercase tracking-wide opacity-40 mb-4">
            00 / The Idea
          </label>
          <div className="relative group">
            <textarea
              ref={textareaRef}
              value={inputIdea}
              onChange={(e) => setInputIdea(e.target.value)}
              placeholder="Describe your dream app..."
              rows={1}
              className="w-full bg-transparent text-4xl md:text-5xl font-extrabold border-b-4 border-black/10 focus:border-black outline-none py-4 pr-20 placeholder:text-black/10 resize-none overflow-hidden transition-colors"
              disabled={stage !== AppStage.IDLE}
            />
            {stage === AppStage.IDLE && inputIdea.trim().length > 0 && (
                <button 
                    onClick={handleStart}
                    className="absolute right-0 bottom-4 bg-black text-white w-14 h-14 rounded-full flex items-center justify-center hover:scale-110 active:scale-90 transition-transform shadow-xl z-10"
                >
                    <ArrowRight className="w-6 h-6" />
                </button>
            )}
          </div>
        </div>

        {/* Status / Output Cards */}
        <div className="flex flex-col gap-2">
            
            {/* 1. PRD Card */}
            <SectionCard 
                title="Product Vision"
                subtitle="The Strategy"
                number="01"
                variant="purple"
                isLoading={stage === AppStage.RESEARCHING || stage === AppStage.GENERATING_PRD}
                isActive={stage !== AppStage.IDLE}
                isCompleted={!!data.prd}
                onClick={() => openModal("Product Requirements Document", data.prd, "purple")}
            />

            {/* 2. Tech Analysis Card */}
            <SectionCard 
                title="Tech Analysis"
                subtitle="The Architecture"
                number="02"
                variant="beige"
                isLoading={stage === AppStage.ANALYZING_TECH}
                isActive={!!data.prd}
                isCompleted={!!data.techAnalysis}
                onClick={() => openModal("Technical Analysis", data.techAnalysis, "beige")}
            />

            {/* 3. Implementation Plan Card */}
            <SectionCard 
                title="Execution Plan"
                subtitle="The Roadmap"
                number="03"
                variant="orange"
                isLoading={stage === AppStage.PLANNING}
                isActive={!!data.techAnalysis}
                isCompleted={!!data.implementationPlan}
                onClick={() => openModal("Implementation Plan", data.implementationPlan, "orange")}
            />

            {/* 4. Visual Design Card */}
             <SectionCard 
                title="Visual Design"
                subtitle="The Look"
                number="04"
                variant="green"
                isLoading={stage === AppStage.GENERATING_DESIGNS}
                isActive={!!data.implementationPlan}
                isCompleted={!!data.designs}
                onClick={() => openModal("Visual Design", data.designs, "green")}
            />

        </div>

        {stage === AppStage.COMPLETE && (
            <div className="mt-12 text-center animate-fade-in">
                <p className="text-gray-500 font-medium mb-4">Project generation complete.</p>
                <button 
                    onClick={() => {
                        setStage(AppStage.IDLE);
                        setInputIdea('');
                        setData({ idea: '', researchContext: '', prd: '', techAnalysis: '', implementationPlan: '', designs: '' });
                    }}
                    className="text-black underline font-bold hover:text-card-orange transition-colors"
                >
                    Start New Project
                </button>
            </div>
        )}

      </main>

      {/* Detail Modal (Full Screen Sheet) */}
      <Modal 
        isOpen={modalState.isOpen} 
        onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))} 
        title={modalState.title} 
        content={modalState.content}
        variant={modalState.variant}
      />
    </div>
  );
}

export default App;