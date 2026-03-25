export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          school: string | null;
          grade: string | null;
          eco_points: number;
          level: number;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          school?: string | null;
          grade?: string | null;
          eco_points?: number;
          level?: number;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          school?: string | null;
          grade?: string | null;
          eco_points?: number;
          level?: number;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      lessons: {
        Row: {
          id: string;
          title: string;
          description: string;
          content: string;
          category: string;
          difficulty: string;
          points_reward: number;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          content: string;
          category: string;
          difficulty?: string;
          points_reward?: number;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          content?: string;
          category?: string;
          difficulty?: string;
          points_reward?: number;
          order_index?: number;
          created_at?: string;
        };
      };
      quizzes: {
        Row: {
          id: string;
          lesson_id: string;
          question: string;
          correct_answer: string;
          options: string[];
          points: number;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          question: string;
          correct_answer: string;
          options: string[];
          points?: number;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          question?: string;
          correct_answer?: string;
          options?: string[];
          points?: number;
          order_index?: number;
          created_at?: string;
        };
      };
      badges: {
        Row: {
          id: string;
          name: string;
          description: string;
          icon: string;
          requirement_type: string;
          requirement_value: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description: string;
          icon: string;
          requirement_type: string;
          requirement_value: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          icon?: string;
          requirement_type?: string;
          requirement_value?: number;
          created_at?: string;
        };
      };
      challenges: {
        Row: {
          id: string;
          title: string;
          description: string;
          category: string;
          points_reward: number;
          difficulty: string;
          icon: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          category: string;
          points_reward?: number;
          difficulty?: string;
          icon: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          category?: string;
          points_reward?: number;
          difficulty?: string;
          icon?: string;
          created_at?: string;
        };
      };
      user_progress: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          quiz_score: number;
          completed: boolean;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          quiz_score?: number;
          completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          quiz_score?: number;
          completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
        };
      };
      user_badges: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          earned_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          badge_id: string;
          earned_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          badge_id?: string;
          earned_at?: string;
        };
      };
      user_challenges: {
        Row: {
          id: string;
          user_id: string;
          challenge_id: string;
          completed: boolean;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          challenge_id: string;
          completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          challenge_id?: string;
          completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
        };
      };
    };
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Lesson = Database['public']['Tables']['lessons']['Row'];
export type Quiz = Database['public']['Tables']['quizzes']['Row'];
export type Badge = Database['public']['Tables']['badges']['Row'];
export type Challenge = Database['public']['Tables']['challenges']['Row'];
export type UserProgress = Database['public']['Tables']['user_progress']['Row'];
export type UserBadge = Database['public']['Tables']['user_badges']['Row'];
export type UserChallenge = Database['public']['Tables']['user_challenges']['Row'];
