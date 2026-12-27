export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      downloads: {
        Row: {
          created_at: string;
          day: string;
          file: string;
          ip_hash: string;
          release: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day?: string;
          file: string;
          ip_hash: string;
          release: string;
        };
        Update: {
          created_at?: string;
          day?: string;
          file?: string;
          ip_hash?: string;
          release?: string;
        };
        Relationships: [];
      };
      stats: {
        Row: {
          dislikes: number;
          downloads: number;
          file: string;
          likes: number;
        };
        ComputedFields: never;
        Insert: {
          dislikes?: number;
          downloads?: number;
          file: string;
          likes?: number;
        };
        Update: {
          dislikes?: number;
          downloads?: number;
          file?: string;
          likes?: number;
        };
        Relationships: [];
      };
      votes: {
        Row: {
          created_at: string;
          file: string;
          ip_hash: string;
          release: string;
          updated_at: string;
          value: number;
          voter: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          file: string;
          ip_hash: string;
          release: string;
          updated_at?: string;
          value: number;
          voter: string;
        };
        Update: {
          created_at?: string;
          file?: string;
          ip_hash?: string;
          release?: string;
          updated_at?: string;
          value?: number;
          voter?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      ranking: {
        Row: {
          dislikes: number;
          downloads: number;
          file: string;
          likes: number;
          net: number | null;
        };
        ComputedFields: never;
        Insert: {
          dislikes?: number | null;
          downloads?: number | null;
          file?: string | null;
          likes?: number | null;
          net?: never;
        };
        Update: {
          dislikes?: number | null;
          downloads?: number | null;
          file?: string | null;
          likes?: number | null;
          net?: never;
        };
        Relationships: [];
      };
      ranking_by_version: {
        Row: {
          dislikes: number | null;
          downloads: number | null;
          file: string | null;
          likes: number | null;
          release: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      all_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      cast_vote: {
        Args: {
          p_file: string;
          p_ip_hash: string;
          p_release: string;
          p_value: number;
          p_voter: string;
        };
        Returns: {
          accepted: boolean;
          likes: number;
          vote: number;
        }[];
      };
      record_download: {
        Args: { p_file: string; p_ip_hash: string; p_release: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
