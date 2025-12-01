export interface AnalysisSettings {
    projectType: string;
    targetAudience: string;
    analysisDepth: string;
    dimensions: Record<string, boolean>;
}

export interface OptimizationSuggestion {
  title: string;
  solution: string;
  effect: string;
  difficulty: '低' | '中' | '高';
}

export interface DimensionAnalysis {
  dimension: string;
  score: number;
  is_applicable: boolean;
  problems_found: string[];
  optimization_suggestions: OptimizationSuggestion[];
}

export interface OverallEvaluation {
  overall_score: number;
  summary: string;
}

export interface AnalysisReport {
  overall_evaluation: OverallEvaluation;
  detailed_analysis: DimensionAnalysis[];
}