export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_market_insights: {
        Row: {
          confidence: number
          created_at: string
          entity_id: string
          generated_at: string
          id: string
          lead_temperature: string
          model_version: string
          next_best_action: string
          predicted_need: string
          prediction_score: number
          recommended_offer: string
          revenue_forecast: number
        }
        Insert: {
          confidence?: number
          created_at?: string
          entity_id: string
          generated_at?: string
          id?: string
          lead_temperature?: string
          model_version?: string
          next_best_action: string
          predicted_need: string
          prediction_score?: number
          recommended_offer: string
          revenue_forecast?: number
        }
        Update: {
          confidence?: number
          created_at?: string
          entity_id?: string
          generated_at?: string
          id?: string
          lead_temperature?: string
          model_version?: string
          next_best_action?: string
          predicted_need?: string
          prediction_score?: number
          recommended_offer?: string
          revenue_forecast?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_market_insights_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "customer_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_entities: {
        Row: {
          annual_revenue_potential: number
          business_line: string
          created_at: string
          current_services: string[]
          digital_maturity_score: number
          entity_name: string
          estimated_sites: number
          id: string
          key_pain_points: string[]
          parent_group: string
          region: string
          relationship_status: string
          source: string
          tier: string
          updated_at: string
        }
        Insert: {
          annual_revenue_potential?: number
          business_line: string
          created_at?: string
          current_services?: string[]
          digital_maturity_score?: number
          entity_name: string
          estimated_sites?: number
          id?: string
          key_pain_points?: string[]
          parent_group?: string
          region: string
          relationship_status?: string
          source?: string
          tier?: string
          updated_at?: string
        }
        Update: {
          annual_revenue_potential?: number
          business_line?: string
          created_at?: string
          current_services?: string[]
          digital_maturity_score?: number
          entity_name?: string
          estimated_sites?: number
          id?: string
          key_pain_points?: string[]
          parent_group?: string
          region?: string
          relationship_status?: string
          source?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      export_logs: {
        Row: {
          created_at: string
          export_type: string
          filters: Json
          id: string
          row_count: number
          user_id: string | null
        }
        Insert: {
          created_at?: string
          export_type: string
          filters?: Json
          id?: string
          row_count?: number
          user_id?: string | null
        }
        Update: {
          created_at?: string
          export_type?: string
          filters?: Json
          id?: string
          row_count?: number
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          title: string | null
          unit: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          title?: string | null
          unit?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          title?: string | null
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      survey_responses: {
        Row: {
          budget_readiness: number
          created_at: string
          created_by: string | null
          demand_score: number
          entity_id: string
          id: string
          interview_source: string | null
          needs: string[]
          notes: string | null
          pain_score: number
          respondent_role: string
          surveyed_at: string
          timeline_months: number
        }
        Insert: {
          budget_readiness?: number
          created_at?: string
          created_by?: string | null
          demand_score?: number
          entity_id: string
          id?: string
          interview_source?: string | null
          needs?: string[]
          notes?: string | null
          pain_score?: number
          respondent_role: string
          surveyed_at?: string
          timeline_months?: number
        }
        Update: {
          budget_readiness?: number
          created_at?: string
          created_by?: string | null
          demand_score?: number
          entity_id?: string
          id?: string
          interview_source?: string | null
          needs?: string[]
          notes?: string | null
          pain_score?: number
          respondent_role?: string
          surveyed_at?: string
          timeline_months?: number
        }
        Relationships: [
          {
            foreignKeyName: "survey_responses_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "customer_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "sales" | "analyst" | "viewer"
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
    Enums: {
      app_role: ["admin", "sales", "analyst", "viewer"],
    },
  },
} as const
