/*
  # W.Walker Video Sharing Platform

  1. New Tables
    - `videos`
      - `id` (uuid, primary key) - Unique identifier for each video
      - `user_id` (uuid, references auth.users) - Owner of the video
      - `short_code` (text, unique) - Short unique code for URL (e.g., 5AWDAWw)
      - `file_path` (text) - Storage path to the video file
      - `file_name` (text) - Original filename
      - `file_size` (bigint) - File size in bytes
      - `mime_type` (text) - Video MIME type
      - `created_at` (timestamptz) - Upload timestamp

  2. Security
    - Enable RLS on `videos` table
    - Add policy for authenticated users to insert their own videos
    - Add policy for authenticated users to view their own videos
    - Add policy for anyone to view videos (for sharing)
    - Add policy for video owners to delete their videos

  3. Storage
    - Create storage bucket for videos with public access for viewing
*/

-- Create videos table
CREATE TABLE IF NOT EXISTS videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  short_code text UNIQUE NOT NULL,
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_size bigint NOT NULL,
  mime_type text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can upload their own videos"
  ON videos FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own videos"
  ON videos FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view videos by short code"
  ON videos FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Users can delete their own videos"
  ON videos FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create index for fast short code lookup
CREATE INDEX IF NOT EXISTS idx_videos_short_code ON videos(short_code);
CREATE INDEX IF NOT EXISTS idx_videos_user_id ON videos(user_id);

-- Create storage bucket for videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Authenticated users can upload videos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'videos');

CREATE POLICY "Anyone can view videos"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'videos');

CREATE POLICY "Users can delete their own videos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'videos' AND auth.uid()::text = (storage.foldername(name))[1]);