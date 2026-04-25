-- ============================================
-- Supabase Database Setup Script
-- Run this in: https://supabase.com/dashboard/project/YOUR_PROJECT/sql-editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create venues table
CREATE TABLE IF NOT EXISTS venues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Multi-language names
  name_ko TEXT NOT NULL,
  name_en TEXT,
  name_ja TEXT,
  name_zh TEXT,
  
  -- Category
  category TEXT NOT NULL CHECK (category IN ('exhibition', 'festival', 'park', 'museum', 'performance')),
  
  -- Multi-language descriptions
  description_ko TEXT,
  description_en TEXT,
  description_ja TEXT,
  description_zh TEXT,
  
  -- Location
  address TEXT,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  
  -- Media & Contact
  image_url TEXT,
  operating_hours TEXT,
  admission_fee TEXT,
  phone TEXT,
  website TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all reads (public read)
CREATE POLICY "Allow all reads" ON venues FOR SELECT USING (true);

-- Policy: Allow authenticated inserts (for admin)
CREATE POLICY "Allow authenticated insert" ON venues FOR INSERT TO authenticated WITH CHECK (true);

-- Policy: Allow authenticated updates (for admin)
CREATE POLICY "Allow authenticated update" ON venues FOR UPDATE TO authenticated USING (true);

-- Create index on category for filtering
CREATE INDEX IF NOT EXISTS venues_category_idx ON venues(category);

-- Create index on location for map queries
CREATE INDEX IF NOT EXISTS venues_location_idx ON venues(latitude, longitude);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_venues_updated_at
  BEFORE UPDATE ON venues
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Sample Data (insert a few venues)
-- ============================================

INSERT INTO venues (name_ko, name_en, category, description_ko, address, latitude, longitude, operating_hours, admission_fee, phone) VALUES
(
  '천안 아산스페이스',
  'Cheonan Arsspace',
  'exhibition',
  '천안시 문화의殿堂으로서 다양한 전시와 프로그램을 제공하는 복합 문화공간입니다.',
  '충청남도 천안시 동남구 번영로 100',
  36.8068,
  127.1520,
  '화요일-일요일 10:00-18:00 (월요일 휴관)',
  '무료',
  '041-560-1234'
),
(
  '독립纪念馆',
  'Independence Hall',
  'museum',
  '한국의 독립운등 역사를 보여주는 국가 독립纪念馆으로서 3·1운동과 대한민국 건국 정신을 기립니다.',
  '충청남도 천안시 동남구 독립기념관로 295',
  36.7979,
  127.1535,
  '화요일-일요일 09:00-18:00',
  '무료',
  '041-550-5001'
),
(
  '봉황동 수피리',
  'Bonghwang-dong Supi-ri',
  'park',
  '도심 속 생태 공원으로 계곡과 숲이 어우러진 자연 힐링 공간입니다.',
  '충청남도 천안시 서북구 봉황동',
  36.8290,
  127.1300,
  '무제한',
  '무료',
  NULL
),
(
  '천안 연춘한마당',
  'Cheonan Yeonchon Hanmadang',
  'festival',
  '매년 개최되는 전통 문화 축제로 한마당 놀이와 공연, 음식점이 펼쳐집니다.',
  '충청남도 천안시 centrally',
  36.8150,
  127.1580,
  '매년 5월',
  '무료',
  '041-500-1234'
);
