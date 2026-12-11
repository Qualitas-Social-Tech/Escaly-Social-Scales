export type Answer = 1 | 2 | 3 | 4;
export type Answers = Record<number, Answer>;

// Definir las dimensiones válidas
export const VALID_DIMENSIONS = [
  'Benestar Emocional',
  'Relacions Interpersonals',
  'Benestar Material',
  'Desenvolupament Personal',
  'Benestar Físic',
  'Autodeterminació',
  'Inclusió Social',
  'Drets',
  'Total',
] as const;

export type ValidDimension = (typeof VALID_DIMENSIONS)[number];

export type DimensionScores = Record<
  string,
  {
    direct_score?: number;
    standard_score?: number;
    percentile?: number;
    qol_index?: number;
  }
>;

// Define valid barem types (database values)
export const VALID_BAREM_TYPES = [
  'general', 
  'gent_gran', 
  'discapacitat_intellectual', 
  'altres_collectius'
] as const;

export type BaremType = (typeof VALID_BAREM_TYPES)[number];

// Map database values to translation keys
export const BAREM_TYPE_TO_TRANSLATION = {
  'general': 'assessment.results.barem.general',
  'gent_gran': 'assessment.results.barem.elderly',
  'discapacitat_intellectual': 'assessment.results.barem.intellectual',
  'altres_collectius': 'assessment.results.barem.others'
} as const;

// Map translation keys to database values
export const TRANSLATION_TO_BAREM_TYPE = {
  'assessment.results.barem.general': 'general',
  'assessment.results.barem.elderly': 'gent_gran',
  'assessment.results.barem.intellectual': 'discapacitat_intellectual',
  'assessment.results.barem.others': 'altres_collectius'
} as const;

// Subscription feature types
export type SubscriptionFeature =
  | 'max_beneficiaries'
  | 'max_scales'
  | 'export_pdf'
  | 'export_excel'
  | 'api_access'
  | 'tracking_graphics'
  | 'max_professionals'
  | 'audit_logs';

export interface SubscriptionFeatures {
  max_beneficiaries: number;
  max_scales: number;
  export_pdf: boolean;
  export_excel: boolean;
  api_access: boolean;
  tracking_graphics: boolean;
  max_professionals: number;
  audit_logs: boolean;
}
