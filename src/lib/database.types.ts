export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      assessment_scores: {
        Row: {
          id: string;
          assessment_id: string;
          dimension: string;
          direct_score: number;
          standard_score: number;
          percentile: number;
          qol_index?: number;
          created_at?: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          dimension: string;
          direct_score: number;
          standard_score: number;
          percentile: number;
          qol_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          assessment_id?: string;
          dimension?: string;
          direct_score?: number;
          standard_score?: number;
          percentile?: number;
          qol_index?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'assessment_scores_assessment_id_fkey';
            columns: ['assessment_id'];
            referencedRelation: 'assessments';
            referencedColumns: ['id'];
          }
        ];
      };
      assessments: {
        Row: {
          id: string;
          beneficiary_id: string;
          scale_id: string;
          user_id: string;
          barem_type: string;
          answers: Json;
          completeness_percentage: number;
          highlighted_areas: Json;
          improvement_areas: Json;
          created_at: string;
          updated_at?: string;
          is_completed: boolean;
          organization_id?: string;
        };
        Insert: {
          id?: string;
          beneficiary_id: string;
          scale_id: string;
          user_id: string;
          barem_type: string;
          answers: Json;
          completeness_percentage: number;
          highlighted_areas?: Json;
          improvement_areas?: Json;
          created_at?: string;
          updated_at?: string;
          is_completed?: boolean;
          organization_id?: string;
        };
        Update: {
          id?: string;
          beneficiary_id?: string;
          scale_id?: string;
          user_id?: string;
          barem_type?: string;
          answers?: Json;
          completeness_percentage?: number;
          highlighted_areas?: Json;
          improvement_areas?: Json;
          created_at?: string;
          updated_at?: string;
          is_completed?: boolean;
          organization_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'assessments_beneficiary_id_fkey';
            columns: ['beneficiary_id'];
            referencedRelation: 'beneficiaries';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'assessments_scale_id_fkey';
            columns: ['scale_id'];
            referencedRelation: 'scales';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'assessments_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          }
        ];
      };
      beneficiaries: {
        Row: {
          id: string;
          name: string;
          created_at: string;
          language_spoken_at_home?: string | null;
          birth_date?: string | null;
          gender?: string | null;
          notes?: string | null;
          collective?: string | null;
          service?: string | null;
          custom_language?: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
          language_spoken_at_home?: string | null;
          birth_date?: string | null;
          gender?: string | null;
          notes?: string | null;
          collective?: string | null;
          service?: string | null;
          custom_language?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
          language_spoken_at_home?: string | null;
          birth_date?: string | null;
          gender?: string | null;
          notes?: string | null;
          collective?: string | null;
          service?: string | null;
          custom_language?: string | null;
        };
        Relationships: [];
      };
      quality_of_life_index: {
        Row: {
          id: string;
          total_score: number;
          icv_score: number;
          percentile: number;
        };
        Insert: {
          id?: string;
          total_score: number;
          icv_score: number;
          percentile: number;
        };
        Update: {
          id?: string;
          total_score?: number;
          icv_score?: number;
          percentile?: number;
        };
        Relationships: [];
      };
      scale_dimensions: {
        Row: {
          id: string;
          scale_id: string;
          code: string;
          name: string;
          description: string;
          order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          scale_id: string;
          code: string;
          name: string;
          description: string;
          order: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          scale_id?: string;
          code?: string;
          name?: string;
          description?: string;
          order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'scale_dimensions_scale_id_fkey';
            columns: ['scale_id'];
            referencedRelation: 'scales';
            referencedColumns: ['id'];
          }
        ];
      };
      scale_images: {
        Row: {
          id: string;
          scale_id: string;
          image_url: string;
          processed: boolean;
          answers: Json;
          created_at: string;
          assessment_id?: string;
        };
        Insert: {
          id?: string;
          scale_id: string;
          image_url: string;
          processed?: boolean;
          answers?: Json;
          created_at?: string;
          assessment_id?: string;
        };
        Update: {
          id?: string;
          scale_id?: string;
          image_url?: string;
          processed?: boolean;
          answers?: Json;
          created_at?: string;
          assessment_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'scale_images_scale_id_fkey';
            columns: ['scale_id'];
            referencedRelation: 'scales';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'scale_images_assessment_id_fkey';
            columns: ['assessment_id'];
            referencedRelation: 'assessments';
            referencedColumns: ['id'];
          }
        ];
      };
      scale_questions: {
        Row: {
          id: string;
          dimension_id: string;
          question_number: number;
          text: string;
          inverted: boolean;
          order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          dimension_id: string;
          question_number: number;
          text: string;
          inverted: boolean;
          order: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          dimension_id?: string;
          question_number?: number;
          text?: string;
          inverted?: boolean;
          order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'scale_questions_dimension_id_fkey';
            columns: ['dimension_id'];
            referencedRelation: 'scale_dimensions';
            referencedColumns: ['id'];
          }
        ];
      };
      scale_recordings: {
        Row: {
          id: string;
          scale_id: string;
          recording_url: string;
          transcription: string | null;
          answers: Json;
          created_at: string;
          assessment_id?: string;
        };
        Insert: {
          id?: string;
          scale_id: string;
          recording_url: string;
          transcription?: string | null;
          answers?: Json;
          created_at?: string;
          assessment_id?: string;
        };
        Update: {
          id?: string;
          scale_id?: string;
          recording_url?: string;
          transcription?: string | null;
          answers?: Json;
          created_at?: string;
          assessment_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'scale_recordings_scale_id_fkey';
            columns: ['scale_id'];
            referencedRelation: 'scales';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'scale_recordings_assessment_id_fkey';
            columns: ['assessment_id'];
            referencedRelation: 'assessments';
            referencedColumns: ['id'];
          }
        ];
      };
      scales: {
        Row: {
          id: string;
          code: string;
          name: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          description: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          name?: string;
          description?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
    CompositeTypes: {};
  };
}
