export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      assessment_scores: {
        Row: {
          assessment_id: string
          created_at: string | null
          dimension: string
          direct_score: number
          id: string
          percentile: number
          qol_index: number | null
          standard_score: number
        }
        Insert: {
          assessment_id: string
          created_at?: string | null
          dimension: string
          direct_score: number
          id?: string
          percentile: number
          qol_index?: number | null
          standard_score: number
        }
        Update: {
          assessment_id?: string
          created_at?: string | null
          dimension?: string
          direct_score?: number
          id?: string
          percentile?: number
          qol_index?: number | null
          standard_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "assessment_scores_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      assessments: {
        Row: {
          answers: Json | null
          assessment_date: string | null
          barem_type: string
          beneficiary_id: string
          completeness_percentage: number | null
          created_at: string | null
          highlighted_areas: Json | null
          id: string
          improvement_areas: Json | null
          is_completed: boolean | null
          notes: string | null
          organization_id: string | null
          scale_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          answers?: Json | null
          assessment_date?: string | null
          barem_type: string
          beneficiary_id: string
          completeness_percentage?: number | null
          created_at?: string | null
          highlighted_areas?: Json | null
          id?: string
          improvement_areas?: Json | null
          is_completed?: boolean | null
          notes?: string | null
          organization_id?: string | null
          scale_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          answers?: Json | null
          assessment_date?: string | null
          barem_type?: string
          beneficiary_id?: string
          completeness_percentage?: number | null
          created_at?: string | null
          highlighted_areas?: Json | null
          id?: string
          improvement_areas?: Json | null
          is_completed?: boolean | null
          notes?: string | null
          organization_id?: string | null
          scale_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessments_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_scale_id_fkey"
            columns: ["scale_id"]
            isOneToOne: false
            referencedRelation: "scales"
            referencedColumns: ["id"]
          },
        ]
      }
      barem_altres_collectius: {
        Row: {
          created_at: string | null
          dimension: string
          direct_score: number
          id: string
          percentile: number
          standard_score: number
        }
        Insert: {
          created_at?: string | null
          dimension: string
          direct_score: number
          id?: string
          percentile: number
          standard_score: number
        }
        Update: {
          created_at?: string | null
          dimension?: string
          direct_score?: number
          id?: string
          percentile?: number
          standard_score?: number
        }
        Relationships: []
      }
      barem_discapacitat_intellectual: {
        Row: {
          created_at: string | null
          dimension: string
          direct_score: number
          id: string
          percentile: number
          standard_score: number
        }
        Insert: {
          created_at?: string | null
          dimension: string
          direct_score: number
          id?: string
          percentile: number
          standard_score: number
        }
        Update: {
          created_at?: string | null
          dimension?: string
          direct_score?: number
          id?: string
          percentile?: number
          standard_score?: number
        }
        Relationships: []
      }
      barem_general: {
        Row: {
          created_at: string | null
          dimension: string
          direct_score: number
          id: string
          percentile: number
          standard_score: number
        }
        Insert: {
          created_at?: string | null
          dimension: string
          direct_score: number
          id?: string
          percentile: number
          standard_score: number
        }
        Update: {
          created_at?: string | null
          dimension?: string
          direct_score?: number
          id?: string
          percentile?: number
          standard_score?: number
        }
        Relationships: []
      }
      barem_gent_gran: {
        Row: {
          created_at: string | null
          dimension: string
          direct_score: number
          id: string
          percentile: number
          standard_score: number
        }
        Insert: {
          created_at?: string | null
          dimension: string
          direct_score: number
          id?: string
          percentile: number
          standard_score: number
        }
        Update: {
          created_at?: string | null
          dimension?: string
          direct_score?: number
          id?: string
          percentile?: number
          standard_score?: number
        }
        Relationships: []
      }
      beneficiaries: {
        Row: {
          additional_information: string | null
          birth_date: string | null
          city: string | null
          collective: string | null
          created_at: string | null
          custom_language: string | null
          gender: string | null
          id: string
          language_spoken_at_home: string | null
          name: string
          notes: string | null
          organization_id: string | null
          service: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          additional_information?: string | null
          birth_date?: string | null
          city?: string | null
          collective?: string | null
          created_at?: string | null
          custom_language?: string | null
          gender?: string | null
          id?: string
          language_spoken_at_home?: string | null
          name: string
          notes?: string | null
          organization_id?: string | null
          service?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          additional_information?: string | null
          birth_date?: string | null
          city?: string | null
          collective?: string | null
          created_at?: string | null
          custom_language?: string | null
          gender?: string | null
          id?: string
          language_spoken_at_home?: string | null
          name?: string
          notes?: string | null
          organization_id?: string | null
          service?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "beneficiaries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_audit_logs: {
        Row: {
          action_details: Json
          action_type: string
          created_at: string | null
          id: string
          organization_id: string
          user_id: string
        }
        Insert: {
          action_details: Json
          action_type: string
          created_at?: string | null
          id?: string
          organization_id: string
          user_id: string
        }
        Update: {
          action_details?: Json
          action_type?: string
          created_at?: string | null
          id?: string
          organization_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_invitations: {
        Row: {
          accepted_at: string | null
          email: string
          id: string
          invited_at: string | null
          invited_by: string | null
          language: string | null
          organization_id: string
          status: string | null
          token: string
        }
        Insert: {
          accepted_at?: string | null
          email: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          language?: string | null
          organization_id: string
          status?: string | null
          token: string
        }
        Update: {
          accepted_at?: string | null
          email?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          language?: string | null
          organization_id?: string
          status?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string | null
          id: string
          invited_at: string | null
          invited_by: string | null
          joined_at: string | null
          organization_id: string
          role: string | null
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          joined_at?: string | null
          organization_id: string
          role?: string | null
          status: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          joined_at?: string | null
          organization_id?: string
          role?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string | null
          created_at: string | null
          email: string | null
          id: string
          logo: string | null
          name: string
          phone: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          logo?: string | null
          name: string
          phone?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          logo?: string | null
          name?: string
          phone?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      plans: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          interval: string
          name: string
          price: number
          status: string | null
          stripe_price_id: string
          stripe_product_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          interval: string
          name: string
          price: number
          status?: string | null
          stripe_price_id: string
          stripe_product_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          interval?: string
          name?: string
          price?: number
          status?: string | null
          stripe_price_id?: string
          stripe_product_id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      quality_of_life_index: {
        Row: {
          created_at: string | null
          icv_score: number
          id: string
          percentile: number
          total_score: number
        }
        Insert: {
          created_at?: string | null
          icv_score: number
          id?: string
          percentile: number
          total_score: number
        }
        Update: {
          created_at?: string | null
          icv_score?: number
          id?: string
          percentile?: number
          total_score?: number
        }
        Relationships: []
      }
      scale_dimensions: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          id: string
          name: string
          order: number
          scale_id: string
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          order: number
          scale_id: string
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          order?: number
          scale_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scale_dimensions_scale_id_fkey"
            columns: ["scale_id"]
            isOneToOne: false
            referencedRelation: "scales"
            referencedColumns: ["id"]
          },
        ]
      }
      scale_images: {
        Row: {
          answers: Json | null
          assessment_id: string | null
          created_at: string | null
          id: string
          image_url: string
          processed: boolean | null
          scale_id: string
        }
        Insert: {
          answers?: Json | null
          assessment_id?: string | null
          created_at?: string | null
          id?: string
          image_url: string
          processed?: boolean | null
          scale_id: string
        }
        Update: {
          answers?: Json | null
          assessment_id?: string | null
          created_at?: string | null
          id?: string
          image_url?: string
          processed?: boolean | null
          scale_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scale_images_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scale_images_scale_id_fkey"
            columns: ["scale_id"]
            isOneToOne: false
            referencedRelation: "scales"
            referencedColumns: ["id"]
          },
        ]
      }
      scale_questions: {
        Row: {
          created_at: string | null
          dimension_id: string
          id: string
          inverted: boolean | null
          order: number
          question_number: number
          text: string
        }
        Insert: {
          created_at?: string | null
          dimension_id: string
          id?: string
          inverted?: boolean | null
          order: number
          question_number: number
          text: string
        }
        Update: {
          created_at?: string | null
          dimension_id?: string
          id?: string
          inverted?: boolean | null
          order?: number
          question_number?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "scale_questions_dimension_id_fkey"
            columns: ["dimension_id"]
            isOneToOne: false
            referencedRelation: "scale_dimensions"
            referencedColumns: ["id"]
          },
        ]
      }
      scale_recordings: {
        Row: {
          answers: Json | null
          assessment_id: string | null
          created_at: string | null
          id: string
          recording_url: string
          scale_id: string
          transcription: string | null
        }
        Insert: {
          answers?: Json | null
          assessment_id?: string | null
          created_at?: string | null
          id?: string
          recording_url: string
          scale_id: string
          transcription?: string | null
        }
        Update: {
          answers?: Json | null
          assessment_id?: string | null
          created_at?: string | null
          id?: string
          recording_url?: string
          scale_id?: string
          transcription?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scale_recordings_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scale_recordings_scale_id_fkey"
            columns: ["scale_id"]
            isOneToOne: false
            referencedRelation: "scales"
            referencedColumns: ["id"]
          },
        ]
      }
      scales: {
        Row: {
          code: string
          created_at: string | null
          description: string | null
          id: string
          name: string
        }
        Insert: {
          code: string
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      subscription_features: {
        Row: {
          created_at: string | null
          feature: string
          feature_limit: number
          id: string
          plan_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          feature: string
          feature_limit: number
          id?: string
          plan_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          feature?: string
          feature_limit?: number
          id?: string
          plan_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscription_features_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string | null
          current_period_end: string
          current_period_start: string
          id: string
          past_due_since: string | null
          plan_id: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end: string
          current_period_start: string
          id?: string
          past_due_since?: string | null
          plan_id: string
          status: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string
          current_period_start?: string
          id?: string
          past_due_since?: string | null
          plan_id?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          address: string | null
          agency: string | null
          created_at: string | null
          email: string | null
          id: string
          last_login: string | null
          name: string | null
          organization_id: string | null
          phone: string | null
          role: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          address?: string | null
          agency?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          last_login?: string | null
          name?: string | null
          organization_id?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          address?: string | null
          agency?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          last_login?: string | null
          name?: string | null
          organization_id?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
