export type PortfolioSection =
  | "product"
  | "wedding"
  | "pre_wedding"
  | "filmmaking"
  | "events";

export type MediaType = "photo" | "video" | "youtube" | "instagram_reel";

export type BookingStatus = "new" | "pending" | "confirmed" | "rejected";

export type FeedbackStatus = "pending" | "approved" | "rejected";

export type AdminRole = "SUPER_ADMIN" | "EDITOR";

export interface CustomPackage {
  id: string;
  name: string;
  subtitle: string;
  deliverables: string[];
  highlight: string;
}

export interface SiteSettings {
  id: number;
  company_name: string;
  tagline: string;
  logo_url: string;
  favicon_url: string;
  phone: string;
  email: string;
  whatsapp_number: string;
  founder_name: string;
  founder_image_url: string;
  founder_email: string;
  founder_instagram: string;
  instagram_handle: string;
  instagram_url: string;
  x_url: string;
  facebook_url: string;
  youtube_handle: string;
  youtube_url: string;
  linkedin_url: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  pricing_heading: string;
  pricing_subtitle: string;
  promotional_offer: string;
  custom_packages: CustomPackage[];
  seo_title: string;
  seo_description: string;
  ga_measurement_id: string;
  booking_recipient_email: string;
  footer_tagline: string;
  copyright_text: string;
  google_oauth_connected: boolean;
  google_profile_name: string;
  google_profile_avatar: string;
  google_profile_email: string;
  updated_at: string;
}

export interface PortfolioCategory {
  id: number;
  section: PortfolioSection;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
}

export interface PortfolioItem {
  id: number;
  section: PortfolioSection;
  category: string;
  media_type: MediaType;
  title: string;
  description: string;
  image_url: string;
  video_url: string;
  youtube_id: string;
  instagram_url: string;
  culture_tag: string;
  is_placeholder: boolean;
  source_label: string;
  sort_order: number;
  featured: boolean;
  created_at: string;
}

export interface SocialClient {
  id: number;
  name: string;
  handle: string;
  profile_url: string;
  logo_url: string;
  platform: string;
  description: string;
  services_tags: string;
  sort_order: number;
  created_at: string;
}

export interface Booking {
  id: number;
  booking_code: string;
  full_name: string;
  mobile_number: string;
  email: string;
  service_type: string;
  event_date: string;
  event_location: string;
  event_description: string;
  estimated_budget: string;
  additional_requirements: string;
  status: BookingStatus;
  internal_notes: string;
  ip_address: string;
  created_at: string;
  updated_at: string;
}

export interface FeedbackItem {
  id: number;
  customer_name: string;
  rating: number;
  service_category: string;
  message: string;
  status: FeedbackStatus;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmailLog {
  id: number;
  booking_code: string;
  recipient: string;
  subject: string;
  body_text: string;
  provider: string;
  status: string;
  error_message: string;
  created_at: string;
}

export interface AdminUserPublic {
  id: number;
  username: string;
  email: string;
  role: AdminRole;
}

export interface DashboardStats {
  totalBookings: number;
  newBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalFeedback: number;
  approvedFeedback: number;
  totalPortfolioImages: number;
  totalPortfolioVideos: number;
}
