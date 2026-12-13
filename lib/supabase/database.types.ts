// Written by hand to match supabase/migrations. Once the project is linked, replace this file
// with the output of the Supabase CLI:
//   npx supabase gen types typescript --project-id <project-id>
export type Database = {
  public: {
    Tables: {
      progress_activity_days: {
        Row: {
          day: string;
          user_id: string;
        };
        Insert: {
          day: string;
          user_id?: string;
        };
        Update: {
          day?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      progress_completions: {
        Row: {
          completed_at: string;
          item_id: string;
          kind: string;
          user_id: string;
        };
        Insert: {
          completed_at: string;
          item_id: string;
          kind: string;
          user_id?: string;
        };
        Update: {
          completed_at?: string;
          item_id?: string;
          kind?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
