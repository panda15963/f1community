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
          nickname: string;
          avatar_url: string | null;
          favorite_team_id: string | null;
          role: "user" | "admin";
          plan: "free" | "pro" | "vip";
          plan_billing_cycle: "monthly" | "yearly";
          plan_updated_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          nickname: string;
          avatar_url?: string | null;
          favorite_team_id?: string | null;
          role?: "user" | "admin";
          plan?: "free" | "pro" | "vip";
          plan_billing_cycle?: "monthly" | "yearly";
          plan_updated_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string;
          nickname?: string;
          avatar_url?: string | null;
          favorite_team_id?: string | null;
          role?: "user" | "admin";
          plan?: "free" | "pro" | "vip";
          plan_billing_cycle?: "monthly" | "yearly";
          plan_updated_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      teams: {
        Row: {
          id: string;
          name: string;
          full_name: string;
          base: string;
          team_principal: string;
          power_unit: string;
          color_hex: string;
          points: number;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          full_name: string;
          base: string;
          team_principal: string;
          power_unit: string;
          color_hex: string;
          points?: number;
          updated_at?: string;
        };
        Update: {
          name?: string;
          full_name?: string;
          base?: string;
          team_principal?: string;
          power_unit?: string;
          color_hex?: string;
          points?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      drivers: {
        Row: {
          id: string;
          number: number;
          code: string;
          name: string;
          nationality: string;
          team_id: string;
          team_name: string;
          points: number;
          image_url: string | null;
          updated_at: string;
        };
        Insert: {
          id: string;
          number: number;
          code: string;
          name: string;
          nationality: string;
          team_id: string;
          team_name: string;
          points?: number;
          image_url?: string | null;
          updated_at?: string;
        };
        Update: {
          number?: number;
          code?: string;
          name?: string;
          nationality?: string;
          team_id?: string;
          team_name?: string;
          points?: number;
          image_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      circuits: {
        Row: {
          id: string;
          name: string;
          country: string;
          city: string;
          length_km: number;
          laps: number;
          lap_record: string | null;
          latitude: number | null;
          longitude: number | null;
        };
        Insert: {
          id: string;
          name: string;
          country: string;
          city: string;
          length_km: number;
          laps: number;
          lap_record?: string | null;
          latitude?: number | null;
          longitude?: number | null;
        };
        Update: {
          name?: string;
          country?: string;
          city?: string;
          length_km?: number;
          laps?: number;
          lap_record?: string | null;
          latitude?: number | null;
          longitude?: number | null;
        };
        Relationships: [];
      };
      races: {
        Row: {
          id: string;
          season: number;
          round: number;
          name: string;
          circuit_id: string;
          circuit_name: string;
          country: string;
          race_date: string;
          status: "upcoming" | "live" | "completed";
        };
        Insert: {
          id: string;
          season: number;
          round: number;
          name: string;
          circuit_id: string;
          circuit_name: string;
          country: string;
          race_date: string;
          status?: "upcoming" | "live" | "completed";
        };
        Update: {
          season?: number;
          round?: number;
          name?: string;
          circuit_id?: string;
          circuit_name?: string;
          country?: string;
          race_date?: string;
          status?: "upcoming" | "live" | "completed";
        };
        Relationships: [];
      };
      posts: {
        Row: {
          id: string;
          title: string;
          content: string;
          category: "general" | "race" | "news" | "tech";
          author_id: string | null;
          author_name: string;
          author_team_id: string | null;
          image_url: string | null;
          is_pinned: boolean;
          view_count: number;
          like_count: number;
          comment_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          content: string;
          category?: "general" | "race" | "news" | "tech";
          author_id?: string | null;
          author_name: string;
          author_team_id?: string | null;
          image_url?: string | null;
          is_pinned?: boolean;
          view_count?: number;
          like_count?: number;
          comment_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          content?: string;
          category?: "general" | "race" | "news" | "tech";
          author_team_id?: string | null;
          image_url?: string | null;
          is_pinned?: boolean;
          view_count?: number;
          like_count?: number;
          comment_count?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          parent_id: string | null;
          author_id: string | null;
          author_name: string;
          author_team_id: string | null;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          parent_id?: string | null;
          author_id?: string | null;
          author_name: string;
          author_team_id?: string | null;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      post_likes: {
        Row: {
          post_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          post_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          post_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          id: string;
          user_id: string | null;
          endpoint: string;
          p256dh: string;
          auth: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          endpoint: string;
          p256dh: string;
          auth: string;
          created_at?: string;
        };
        Update: {
          user_id?: string | null;
          p256dh?: string;
          auth?: string;
        };
        Relationships: [];
      };
      race_predictions: {
        Row: {
          id: string;
          race_id: string;
          user_id: string;
          user_nickname: string;
          favorite_team_id: string | null;
          pole_driver_id: string;
          p1_driver_id: string;
          p2_driver_id: string;
          p3_driver_id: string;
          fastest_lap_driver_id: string;
          points_awarded: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          race_id: string;
          user_id: string;
          user_nickname: string;
          favorite_team_id?: string | null;
          pole_driver_id: string;
          p1_driver_id: string;
          p2_driver_id: string;
          p3_driver_id: string;
          fastest_lap_driver_id: string;
          points_awarded?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_nickname?: string;
          favorite_team_id?: string | null;
          pole_driver_id?: string;
          p1_driver_id?: string;
          p2_driver_id?: string;
          p3_driver_id?: string;
          fastest_lap_driver_id?: string;
          points_awarded?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      live_chat_messages: {
        Row: {
          id: string;
          room_id: string;
          author_id: string | null;
          author_name: string;
          author_team_id: string | null;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_id?: string;
          author_id?: string | null;
          author_name: string;
          author_team_id?: string | null;
          content: string;
          created_at?: string;
        };
        Update: {
          content?: string;
        };
        Relationships: [];
      };
      payment_orders: {
        Row: {
          id: string;
          order_id: string;
          user_id: string;
          user_email: string;
          user_nickname: string;
          plan: "pro" | "vip";
          billing_cycle: "monthly" | "yearly";
          order_name: string;
          amount: number;
          currency: string;
          status: "READY" | "DONE" | "CANCELED" | "FAILED";
          payment_key: string | null;
          method: string | null;
          receipt_url: string | null;
          cancel_reason: string | null;
          approved_at: string | null;
          canceled_at: string | null;
          expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          user_id: string;
          user_email: string;
          user_nickname: string;
          plan: "pro" | "vip";
          billing_cycle: "monthly" | "yearly";
          order_name: string;
          amount: number;
          currency?: string;
          status?: "READY" | "DONE" | "CANCELED" | "FAILED";
          payment_key?: string | null;
          method?: string | null;
          receipt_url?: string | null;
          cancel_reason?: string | null;
          approved_at?: string | null;
          canceled_at?: string | null;
          expires_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: "READY" | "DONE" | "CANCELED" | "FAILED";
          payment_key?: string | null;
          method?: string | null;
          receipt_url?: string | null;
          cancel_reason?: string | null;
          approved_at?: string | null;
          canceled_at?: string | null;
          expires_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          category: "payment" | "member" | "moderation" | "f1_data" | "security";
          level: "info" | "warn" | "error";
          action: string;
          actor_id: string | null;
          actor_email: string | null;
          target_id: string | null;
          summary: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          category: "payment" | "member" | "moderation" | "f1_data" | "security";
          level?: "info" | "warn" | "error";
          action: string;
          actor_id?: string | null;
          actor_email?: string | null;
          target_id?: string | null;
          summary: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      dotd_votes: {
        Row: {
          race_id: string;
          user_id: string;
          driver_id: string;
          updated_at: string;
        };
        Insert: {
          race_id: string;
          user_id: string;
          driver_id: string;
          updated_at?: string;
        };
        Update: {
          driver_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      post_bookmarks: {
        Row: {
          user_id: string;
          post_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          post_id: string;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: "comment" | "reply" | "mention" | "dm" | "like" | "system";
          actor_name: string;
          title: string;
          link: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type?: "comment" | "reply" | "mention" | "dm" | "like" | "system";
          actor_name: string;
          title: string;
          link?: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [];
      };
      direct_messages: {
        Row: {
          id: string;
          sender_id: string;
          recipient_id: string;
          sender_name: string;
          sender_team_id: string | null;
          recipient_name: string;
          recipient_team_id: string | null;
          content: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          recipient_id: string;
          sender_name: string;
          sender_team_id?: string | null;
          recipient_name: string;
          recipient_team_id?: string | null;
          content: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [];
      };
      community_polls: {
        Row: {
          id: string;
          question_ko: string;
          question_en: string;
          options: Json;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          question_ko: string;
          question_en: string;
          options: Json;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          question_ko?: string;
          question_en?: string;
          options?: Json;
          is_active?: boolean;
        };
        Relationships: [];
      };
      community_poll_votes: {
        Row: {
          poll_id: string;
          user_id: string;
          option_id: string;
          updated_at: string;
        };
        Insert: {
          poll_id: string;
          user_id: string;
          option_id: string;
          updated_at?: string;
        };
        Update: {
          option_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      content_reports: {
        Row: {
          id: string;
          reporter_id: string;
          reporter_email: string;
          target_type: "post" | "comment";
          target_id: string;
          target_preview: string;
          reason:
            | "spam"
            | "abuse"
            | "harassment"
            | "spoiler"
            | "misinfo"
            | "other";
          details: string;
          status: "open" | "resolved" | "dismissed";
          created_at: string;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          reporter_email?: string;
          target_type: "post" | "comment";
          target_id: string;
          target_preview?: string;
          reason:
            | "spam"
            | "abuse"
            | "harassment"
            | "spoiler"
            | "misinfo"
            | "other";
          details?: string;
          status?: "open" | "resolved" | "dismissed";
          created_at?: string;
          resolved_at?: string | null;
        };
        Update: {
          status?: "open" | "resolved" | "dismissed";
          resolved_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_post_view: {
        Args: { target_post_id: string };
        Returns: undefined;
      };
      is_nickname_available: {
        Args: { candidate: string };
        Returns: boolean;
      };
      get_public_profile: {
        Args: { target_user_id: string };
        Returns: {
          id: string;
          nickname: string;
          avatar_url: string | null;
          favorite_team_id: string | null;
          role: string;
          plan: string;
          created_at: string;
          post_count: number;
          comment_count: number;
        }[];
      };
      search_public_profiles: {
        Args: { query_text?: string };
        Returns: {
          id: string;
          nickname: string;
          avatar_url: string | null;
          favorite_team_id: string | null;
          plan: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
