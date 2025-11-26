export type PhaseId = 'requirements' | 'design' | 'development' | 'testing' | 'deployment' | 'maintenance';

export type MethodologyType = 'Agile' | 'Waterfall' | 'Balanced';
export type ComplexityLevel = 'Very Simple' | 'Simple' | 'Medium' | 'Complex' | 'Very Complex';

export interface PromptItem {
  id: number;
  text: string;
  category: string;
}

export interface MetricItem {
  label: string;
  value: string;
  unit: string;
}

export interface CodeSnippet {
  language: string;
  code: string;
  description: string;
}

export interface PhaseData {
  title: string;
  icon: string;
  description: string;
  prompts: {
    agile: PromptItem[];
    waterfall: PromptItem[];
  };
  checklist: string[];
  template: string;
  examples: string;
  metrics: MetricItem[];
  codeSnippets: CodeSnippet[];
  quickPrompts: string[];
}

export interface AppConfig {
  projectType: string;
  methodologyScore: number; // 0-100
  complexityScore: number; // 1-5
}

export interface UserPreferences {
  favorites: number[];
  config: AppConfig;
}

// AI Response Types
export interface AIContentResponse {
  prompts: PromptItem[];
  checklist: string[];
  metrics: MetricItem[];
  template: string;
  codeSnippets: CodeSnippet[];
}

// Backlog & Story Types
export interface UserStory {
  id: string;
  title: string;
  asA: string;
  iWant: string;
  soThat: string;
  acceptanceCriteria: string[];
  priority: 'High' | 'Medium' | 'Low';
  storyPoints: number;
}

export type AppView = 'dashboard' | 'backlog';