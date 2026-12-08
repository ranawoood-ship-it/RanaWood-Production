-- RanaWood PRODUCTION - Supabase PostgreSQL Schema & Row-Level Security
-- Run this in Supabase SQL Editor when deploying with Supabase PostgreSQL & Storage.

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  company_name TEXT NOT NULL DEFAULT 'RanaWood PRODUCTION',
  tagline TEXT NOT NULL DEFAULT 'Capturing Stories. Creating Experiences.',
  logo_url TEXT NOT NULL DEFAULT '/media/brand/logo.jpg',
  favicon_url TEXT NOT NULL DEFAULT '/media/brand/logo.jpg',
  phone TEXT NOT NULL DEFAULT '7070787574',
  email TEXT NOT NULL DEFAULT 'ranawoood@gmail.com',
  whatsapp_number TEXT NOT NULL DEFAULT '917070787574',
  founder_name TEXT NOT NULL DEFAULT 'Ashish Rana',
  founder_image_url TEXT NOT NULL DEFAULT '/media/brand/ashish-rana.jpg',
  founder_email TEXT NOT NULL DEFAULT 'ashishranaa07@gmail.com',
  founder_instagram TEXT NOT NULL DEFAULT '@ashish_withtvl',
  instagram_handle TEXT NOT NULL DEFAULT '@ranawoood',
  instagram_url TEXT NOT NULL DEFAULT 'https://www.instagram.com/ranawoood/',
  x_url TEXT NOT NULL DEFAULT 'https://x.com/dbashish071?s=11',
  facebook_url TEXT NOT NULL DEFAULT 'https://www.facebook.com/share/1Kawh9bdmr/?mibextid=wwXIfr',
  youtube_handle TEXT NOT NULL DEFAULT '@RanaWoodaProduction',
  youtube_url TEXT NOT NULL DEFAULT 'https://www.youtube.com/@RanaWoodaProduction',
  linkedin_url TEXT NOT NULL DEFAULT 'https://www.linkedin.com/company/ranawood-production/',
  hero_eyebrow TEXT NOT NULL DEFAULT 'INTERNATIONAL LUXURY PRODUCTION HOUSE',
  hero_title TEXT NOT NULL DEFAULT 'RanaWood PRODUCTION',
  hero_subtitle TEXT NOT NULL DEFAULT 'Capturing Stories. Creating Experiences.',
  pricing_heading TEXT NOT NULL DEFAULT 'FLEXIBLE PRICING – CUSTOM PACKAGES FOR EVERY PROJECT.',
  pricing_subtitle TEXT NOT NULL DEFAULT 'Every project is unique. Contact us for a customized package according to your requirements, event duration and creative vision.',
  promotional_offer TEXT NOT NULL DEFAULT 'Complimentary 4K Cinematic Teaser Reel on Full Wedding & Corporate Production Bookings.',
  custom_packages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  seo_title TEXT NOT NULL DEFAULT 'RanaWood PRODUCTION | Capturing Stories. Creating Experiences.',
  seo_description TEXT NOT NULL DEFAULT 'Luxury wedding photography, cinematography, product shoots, filmmaking, documentaries, podcast production, event coverage and social media management.',
  ga_measurement_id TEXT NOT NULL DEFAULT '',
  booking_recipient_email TEXT NOT NULL DEFAULT 'ranawoood@gmail.com',
  footer_tagline TEXT NOT NULL DEFAULT 'Made with Creativity. Driven by Passion. Powered by RanaWood.',
  copyright_text TEXT NOT NULL DEFAULT '© 2026 RanaWood PRODUCTION. All Rights Reserved.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portfolio_categories (
  id SERIAL PRIMARY KEY,
  section TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(section, slug)
);

CREATE TABLE IF NOT EXISTS portfolio_items (
  id SERIAL PRIMARY KEY,
  section TEXT NOT NULL,
  category TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'photo',
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  youtube_id TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  culture_tag TEXT NOT NULL DEFAULT '',
  is_placeholder BOOLEAN NOT NULL DEFAULT FALSE,
  source_label TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS social_clients (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  profile_url TEXT NOT NULL,
  logo_url TEXT NOT NULL DEFAULT '',
  platform TEXT NOT NULL DEFAULT 'Instagram',
  description TEXT NOT NULL DEFAULT '',
  services_tags TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  booking_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  email TEXT NOT NULL,
  service_type TEXT NOT NULL,
  event_date TEXT NOT NULL,
  event_location TEXT NOT NULL,
  event_description TEXT NOT NULL,
  estimated_budget TEXT NOT NULL DEFAULT '',
  additional_requirements TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  internal_notes TEXT NOT NULL DEFAULT '',
  ip_address TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS feedback (
  id SERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  service_category TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'EDITOR',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_logs (
  id SERIAL PRIMARY KEY,
  booking_code TEXT NOT NULL,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_text TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'local-outbox',
  status TEXT NOT NULL DEFAULT 'queued-local',
  error_message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for public content
CREATE POLICY "Public can read site settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Public can read categories" ON portfolio_categories FOR SELECT USING (true);
CREATE POLICY "Public can read portfolio items" ON portfolio_items FOR SELECT USING (true);
CREATE POLICY "Public can read social clients" ON social_clients FOR SELECT USING (true);
CREATE POLICY "Public can read approved feedback" ON feedback FOR SELECT USING (status = 'approved');
CREATE POLICY "Public can submit feedback" ON feedback FOR INSERT WITH CHECK (status = 'pending');
CREATE POLICY "Public can submit bookings" ON bookings FOR INSERT WITH CHECK (status = 'new');
