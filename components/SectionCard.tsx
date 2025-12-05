import React from 'react';
import { ArrowUpRight, ArrowRight, Loader, CheckCircle } from './Icons';
import { SectionCardProps, CardVariant } from '../types';

const getVariantClasses = (variant: CardVariant) => {
  switch (variant) {
    case 'purple':
      return 'bg-card-purple text-black';
    case 'beige':
      return 'bg-card-beige text-black';
    case 'orange':
      return 'bg-card-orange text-black';
    case 'green':
      return 'bg-card-green text-black';
    default:
      return 'bg-white text-black';
  }
};

const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  number,
  variant,
  isLoading,
  isActive,
  isCompleted,
  onClick
}) => {
  const baseClasses = "relative w-full rounded-[32px] p-6 mb-4 transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] cursor-pointer group hover:scale-[1.02] active:scale-[0.98]";
  const variantClasses = getVariantClasses(variant);
  const opacityClass = isActive || isCompleted ? 'opacity-100' : 'opacity-40 grayscale';

  return (
    <div 
      className={`${baseClasses} ${variantClasses} ${opacityClass}`}
      onClick={isActive || isCompleted ? onClick : undefined}
    >
      {/* Top Row: Icon/Badge and Number */}
      <div className="flex justify-between items-start mb-12">
        <div className="w-12 h-12 rounded-full border-2 border-black/10 flex items-center justify-center font-bold text-lg bg-black/5">
          {isLoading ? (
            <Loader className="w-6 h-6" />
          ) : isCompleted ? (
             <span className="font-bold">{title.charAt(0)}</span>
          ) : (
            <span className="font-bold text-black/40">?</span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
            {isCompleted && <div className="bg-black text-white px-3 py-1 rounded-full text-xs font-bold uppercase">Ready</div>}
            <ArrowUpRight className="w-8 h-8 opacity-80 group-hover:rotate-45 transition-transform" />
        </div>
      </div>

      {/* Bottom Row: Content */}
      <div className="flex justify-between items-end">
        <div>
          <div className="text-sm font-semibold uppercase tracking-wide opacity-60 mb-1">
            {subtitle}
          </div>
          <h3 className="text-3xl md:text-4xl font-extrabold leading-tight max-w-[80%]">
            {title}
          </h3>
        </div>
        <div className="text-6xl font-bold tracking-tighter opacity-90">
          {number}
        </div>
      </div>
    </div>
  );
};

export default SectionCard;