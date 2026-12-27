export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      downloads: {
        Row: {
          created_at: string;
          day: string;
          ip_hash: string;
          release: string;
          variant_id: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day?: string;
          ip_hash: string;
          release: string;
          variant_id: number;
        };
        Update: {
          created_at?: string;
          day?: string;
          ip_hash?: string;
          release?: string;
          variant_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "downloads_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "ranking";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "downloads_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "variants";
            referencedColumns: ["id"];
          },
        ];
      };
      stats: {
        Row: {
          dislikes: number;
          downloads: number;
          likes: number;
          variant_id: number;
        };
        ComputedFields: never;
        Insert: {
          dislikes?: number;
          downloads?: number;
          likes?: number;
          variant_id: number;
        };
        Update: {
          dislikes?: number;
          downloads?: number;
          likes?: number;
          variant_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "stats_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: true;
            referencedRelation: "ranking";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stats_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: true;
            referencedRelation: "variants";
            referencedColumns: ["id"];
          },
        ];
      };
      variants: {
        Row: {
          colour: string | null;
          created_at: string;
          design: string;
          device: string;
          file: string;
          id: number;
          layout: string | null;
          orientation: string | null;
        };
        ComputedFields: never;
        Insert: {
          colour?: string | null;
          created_at?: string;
          design: string;
          device: string;
          file: string;
          id?: never;
          layout?: string | null;
          orientation?: string | null;
        };
        Update: {
          colour?: string | null;
          created_at?: string;
          design?: string;
          device?: string;
          file?: string;
          id?: never;
          layout?: string | null;
          orientation?: string | null;
        };
        Relationships: [];
      };
      votes: {
        Row: {
          created_at: string;
          ip_hash: string;
          release: string;
          updated_at: string;
          value: number;
          variant_id: number;
          voter: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          ip_hash: string;
          release: string;
          updated_at?: string;
          value: number;
          variant_id: number;
          voter: string;
        };
        Update: {
          created_at?: string;
          ip_hash?: string;
          release?: string;
          updated_at?: string;
          value?: number;
          variant_id?: number;
          voter?: string;
        };
        Relationships: [
          {
            foreignKeyName: "votes_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "ranking";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "votes_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "variants";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      ranking: {
        Row: {
          colour: string | null;
          design: string;
          device: string;
          dislikes: number;
          downloads: number;
          file: string;
          id: number;
          layout: string | null;
          likes: number;
          net: number | null;
          orientation: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      ranking_by_colour: {
        Row: {
          colour: string | null;
          device: string;
          dislikes: number | null;
          downloads: number | null;
          likes: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      ranking_by_design: {
        Row: {
          design: string;
          device: string;
          dislikes: number | null;
          downloads: number | null;
          likes: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      ranking_by_version: {
        Row: {
          colour: string | null;
          design: string;
          device: string;
          dislikes: number | null;
          downloads: number | null;
          layout: string | null;
          likes: number | null;
          orientation: string | null;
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
          p_colour?: string;
          p_design: string;
          p_device: string;
          p_file: string;
          p_ip_hash: string;
          p_layout?: string;
          p_orientation?: string;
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
        Args: {
          p_colour?: string;
          p_design: string;
          p_device: string;
          p_file: string;
          p_ip_hash: string;
          p_layout?: string;
          p_orientation?: string;
          p_release: string;
        };
        Returns: number;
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
