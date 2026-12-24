-- First-sign-in onboarding answers. Existing rows keep a null until the student answers.
alter table learner_path add column if not exists heard_source text;
alter table learner_path add column if not exists study_purpose text;
