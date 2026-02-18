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
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          plan: "free" | "pro" | "business" | "enterprise";
          monthly_quota: number;
          used_quota: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["profiles"]["Row"],
          "created_at" | "updated_at"
        >;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          source_type: "upload" | "youtube" | "url";
          source_url: string | null;
          source_file_key: string | null;
          duration: number | null;
          status:
            | "pending"
            | "uploading"
            | "processing"
            | "completed"
            | "failed";
          target_duration: number;
          target_count: number;
          target_ratio: "16:9" | "9:16" | "1:1";
          add_subtitles: boolean;
          subtitle_style: Json | null;
          style_preset_id: string | null;
          transcript: string | null;
          error_message: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          source_type: "upload" | "youtube" | "url";
          source_url?: string | null;
          source_file_key?: string | null;
          duration?: number | null;
          status?: "pending" | "uploading" | "processing" | "completed" | "failed";
          target_duration: number;
          target_count: number;
          target_ratio: "16:9" | "9:16" | "1:1";
          add_subtitles?: boolean;
          subtitle_style?: Json | null;
          style_preset_id?: string | null;
          transcript?: string | null;
          error_message?: string | null;
          completed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: [];
      };
      clips: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          title: string;
          hook: string | null;
          start_time: number;
          end_time: number;
          duration: number;
          status: "pending" | "processing" | "completed" | "failed";
          output_url: string | null;
          thumbnail_url: string | null;
          file_size: number | null;
          score: number | null;
          hashtags: string[] | null;
          keywords: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          title: string;
          hook?: string | null;
          start_time: number;
          end_time: number;
          duration: number;
          status?: "pending" | "processing" | "completed" | "failed";
          output_url?: string | null;
          thumbnail_url?: string | null;
          file_size?: number | null;
          score?: number | null;
          hashtags?: string[] | null;
          keywords?: string[] | null;
        };
        Update: Partial<Database["public"]["Tables"]["clips"]["Insert"]>;
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan: "free" | "pro" | "business" | "enterprise";
          status: "active" | "canceled" | "past_due" | "trialing";
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          stripe_price_id: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          cancel_at_period_end: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan: "free" | "pro" | "business" | "enterprise";
          status: "active" | "canceled" | "past_due" | "trialing";
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          stripe_price_id?: string | null;
          current_period_start?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["subscriptions"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      check_user_quota: {
        Args: { p_user_id: string };
        Returns: { can_create: boolean; remaining: number }[];
      };
    };
    Enums: Record<string, never>;
  };
}
