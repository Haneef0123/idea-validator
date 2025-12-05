import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { CardVariant } from '../types';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
  variant: CardVariant;
}

const getHeaderStyles = (variant: CardVariant) => {
    switch (variant) {
        case 'purple': return 'bg-card-purple text-black';
        case 'beige': return 'bg-card-beige text-black';
        case 'orange': return 'bg-card-orange text-black';
        case 'green': return 'bg-card-green text-black';
        default: return 'bg-white text-black';
    }
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, content, variant }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Small delay to allow render before animating in
      requestAnimationFrame(() => setIsVisible(true));
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        document.body.style.overflow = 'unset';
      }, 500); // Match transition duration
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // We keep the component mounted briefly during close animation to show the slide out
  if (!isOpen && !isVisible) return null;

  const headerStyle = getHeaderStyles(variant);

  return (
    <div 
      className={`fixed inset-0 z-[100] flex flex-col bg-[#F4F4F4] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      {/* Header Area */}
      <div className={`shrink-0 px-6 py-8 md:px-12 md:py-10 flex flex-col justify-between relative transition-colors duration-300 ${headerStyle} border-b border-black/5 shadow-sm`}>
        
        {/* Close Button */}
        <div className="absolute top-6 right-6 md:top-10 md:right-12 z-20">
             <button 
                onClick={onClose}
                className="group flex items-center gap-3 px-5 py-2.5 bg-black text-white rounded-full hover:bg-gray-800 hover:scale-105 active:scale-95 transition-all shadow-lg"
            >
                <span className="text-sm font-bold uppercase tracking-wide">Close</span>
                <div className="bg-white/20 rounded-full p-1 group-hover:rotate-90 transition-transform duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </div>
            </button>
        </div>

        {/* Title */}
        <div className="mt-8 max-w-4xl mx-auto w-full">
            <span className="block text-xs md:text-sm font-bold uppercase tracking-[0.2em] opacity-60 mb-2">
                Document View
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight max-w-3xl">
                {title}
            </h2>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto bg-[#F4F4F4]">
        <div className="max-w-3xl mx-auto px-6 py-16 md:py-24 animate-fade-in-up delay-300 opacity-0 fill-mode-forwards" style={{ animationDelay: '300ms' }}>
             <div className="prose prose-lg md:prose-xl max-w-none text-gray-800 [&>h1]:text-3xl [&>h1]:font-bold [&>h1]:mb-6 [&>h1]:mt-10 [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:mb-4 [&>h2]:mt-8 [&>h3]:text-xl [&>h3]:font-bold [&>h3]:mb-3 [&>h3]:mt-6 [&>p]:mb-4 [&>p]:leading-relaxed [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-4 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-4 [&>li]:mb-2 [&>strong]:text-black [&>strong]:font-bold [&>img]:rounded-2xl [&>img]:shadow-2xl [&>img]:border-4 [&>img]:border-white/50">
                 {/* urlTransform prop added to bypass default protocol security which blocks data: images */}
                 <ReactMarkdown urlTransform={(url) => url}>{content}</ReactMarkdown>
             </div>
             
             {/* Footer Action */}
             <div className="mt-20 pt-10 border-t-2 border-black/5 text-center">
                <button 
                    onClick={onClose}
                    className="inline-flex flex-col items-center gap-2 group opacity-50 hover:opacity-100 transition-opacity"
                >
                    <span className="text-sm font-bold uppercase tracking-widest">End of Document</span>
                    <div className="w-10 h-10 rounded-full border-2 border-black flex items-center justify-center group-hover:-translate-y-1 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </div>
                </button>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;