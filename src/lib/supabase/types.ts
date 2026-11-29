export type ProfileRow = {
  id: string;
  display_name: string;
  role: "member" | "coordinator" | "admin";
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          display_name: string;
          role?: "member" | "coordinator" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

/**
 * Minimal safe DTO passed to Client Components (never includes secret tokens, passwords, or raw metadata).
 */
export interface AuthenticatedAccount {
  userId: string;
  email: string;
  displayName: string;
  createdAt: string;
  updatedAt: string;
}
