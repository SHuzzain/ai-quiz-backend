-- Kid Learns AI / Adaptive AI – PostgreSQL schema (replaces Supabase auth.users with public.users)
-- Run once: psql -f sql/schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar_url TEXT,
  grade INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'student')),
  UNIQUE (user_id, role)
);

CREATE TABLE public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  uploaded_by UUID NOT NULL REFERENCES public.users(id),
  updated_at TIMESTAMPTZ DEFAULT now(),
  files JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE public.tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  scheduled_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  duration INTEGER NOT NULL DEFAULT 30,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID NOT NULL REFERENCES public.users(id),
  status TEXT NOT NULL DEFAULT 'draft',
  question_count INTEGER NOT NULL DEFAULT 0,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ DEFAULT now(),
  total_mark INTEGER DEFAULT 0,
  number_of_questions INTEGER,
  conditions JSONB
);

CREATE TABLE public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.tests(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  hints TEXT[] NOT NULL DEFAULT '{}',
  micro_learning TEXT NOT NULL DEFAULT '',
  "order" INTEGER NOT NULL DEFAULT 0,
  max_attempts_before_study INTEGER DEFAULT 4,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  mark INTEGER,
  difficulty SMALLINT,
  difficulty_reason TEXT,
  concept TEXT,
  topic TEXT,
  working TEXT
);

CREATE TABLE public.test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.tests(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'in_progress',
  score NUMERIC,
  total_questions INTEGER NOT NULL DEFAULT 0,
  correct_answers INTEGER NOT NULL DEFAULT 0,
  hints_used INTEGER NOT NULL DEFAULT 0,
  time_taken_seconds INTEGER,
  basic_score NUMERIC,
  ai_score NUMERIC,
  ai_score_breakdown JSONB,
  learning_engagement_rate NUMERIC,
  average_time_per_question NUMERIC,
  first_attempt_success_rate NUMERIC,
  hint_dependency_rate NUMERIC,
  persistence_score NUMERIC,
  confidence_indicator NUMERIC,
  forced_study_breaks INTEGER DEFAULT 0,
  mastery_achieved BOOLEAN DEFAULT FALSE,
  questions_requiring_study INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  total_mark INTEGER DEFAULT 0,
  selected_question_ids UUID[] DEFAULT '{}',
  attempted_question_ids UUID[] DEFAULT '{}',
  remaining_question_ids UUID[] DEFAULT '{}',
  current_difficulty INTEGER,
  questions_attempted_count INTEGER DEFAULT 0,
  current_question_id UUID
);

CREATE TABLE public.question_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.test_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  student_answer TEXT,
  is_correct BOOLEAN NOT NULL DEFAULT false,
  hints_used INTEGER NOT NULL DEFAULT 0,
  micro_learning_viewed BOOLEAN NOT NULL DEFAULT false,
  answered_at TIMESTAMPTZ DEFAULT now(),
  attempts_count INTEGER DEFAULT 1,
  time_taken_seconds INTEGER,
  time_before_first_attempt INTEGER,
  hint_sequence INTEGER[],
  time_spent_on_hints INTEGER,
  micro_learning_viewed_before BOOLEAN DEFAULT false,
  micro_learning_time_spent INTEGER,
  answered_on_first_attempt BOOLEAN DEFAULT false,
  used_no_hints BOOLEAN DEFAULT true,
  showed_persistence BOOLEAN DEFAULT false,
  study_material_downloaded BOOLEAN DEFAULT false,
  downloaded_at TIMESTAMPTZ,
  retries_after_study INTEGER DEFAULT 0,
  must_study_before_retry BOOLEAN DEFAULT false,
  generated_hints TEXT[],
  micro_learning_content TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  ai_feedback TEXT,
  ai_score INTEGER,
  attempt_history JSONB DEFAULT '[]'::jsonb,
  mark INTEGER DEFAULT 0,
  difficulty SMALLINT,
  UNIQUE (attempt_id, question_id)
);

CREATE TABLE public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.performance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  test_id UUID REFERENCES public.tests(id) ON DELETE CASCADE,
  average_basic_score NUMERIC DEFAULT 0,
  average_ai_score NUMERIC DEFAULT 0,
  total_attempts INTEGER DEFAULT 0,
  improvement_rate NUMERIC DEFAULT 0,
  consistency_score NUMERIC DEFAULT 0,
  average_hint_usage NUMERIC DEFAULT 0,
  average_learning_engagement NUMERIC DEFAULT 0,
  average_time_efficiency NUMERIC DEFAULT 0,
  strong_topics TEXT[],
  weak_topics TEXT[],
  calculated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.question_bank (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  configurations JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  topic TEXT,
  concept TEXT,
  difficulty_reason TEXT
);

CREATE TABLE public.question_bank_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  test_ids UUID[] NOT NULL DEFAULT '{}',
  question_text TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  working TEXT,
  topic TEXT NOT NULL,
  concept_tested TEXT NOT NULL,
  marks INTEGER NOT NULL DEFAULT 1,
  difficulty INTEGER NOT NULL CHECK (difficulty >= 1 AND difficulty <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  max_attempts_before_study INTEGER DEFAULT 0
);

CREATE INDEX idx_question_bank_items_lesson_id ON public.question_bank_items(lesson_id);
CREATE INDEX idx_question_bank_items_topic ON public.question_bank_items(topic);
CREATE INDEX idx_test_attempts_student ON public.test_attempts(student_id);
CREATE INDEX idx_test_attempts_test ON public.test_attempts(test_id);
CREATE INDEX idx_questions_test ON public.questions(test_id);
