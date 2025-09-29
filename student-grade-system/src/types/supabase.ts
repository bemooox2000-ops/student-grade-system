export interface Activity {
  id: string;
  type: 'grade_upload' | 'student_add' | 'group_create';
  description: string;
  group_id: string | null;
  created_at: string;
  status: 'completed' | 'in_progress';
  metadata: Record<string, any>;
  groups?: {
    name: string;
  };
}

export interface Database {
  public: {
    Tables: {
      activities: {
        Row: Activity;
        Insert: Omit<Activity, 'id' | 'created_at'>;
        Update: Partial<Omit<Activity, 'id' | 'created_at'>>;
      };
      // ... أضف بقية الجداول هنا
    };
  };
}