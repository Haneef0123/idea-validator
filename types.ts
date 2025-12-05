export enum AppStage {
  IDLE = 'IDLE',
  RESEARCHING = 'RESEARCHING',
  GENERATING_PRD = 'GENERATING_PRD',
  ANALYZING_TECH = 'ANALYZING_TECH',
  PLANNING = 'PLANNING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface GenerationData {
  idea: string;
  researchContext: string;
  prd: string;
  techAnalysis: string;
  implementationPlan: string;
}

export type CardVariant = 'purple' | 'beige' | 'orange' | 'default';

export interface SectionCardProps {
  title: string;
  subtitle: string;
  number: string;
  variant: CardVariant;
  isLoading: boolean;
  isActive: boolean;
  isCompleted: boolean;
  onClick: () => void;
  content?: string;
}
