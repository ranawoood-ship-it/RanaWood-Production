import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import type {
  AdminUserPublic,
  Booking,
  BookingStatus,
  CustomPackage,
  DashboardStats,
  EmailLog,
  FeedbackItem,
  FeedbackStatus,
  PortfolioCategory,
  PortfolioItem,
  PortfolioSection,
  SiteSettings,
  SocialClient,
} from "./types";

declare global {
  var __ranawoodDb: DatabaseSync | undefined;
}

function resolveDbPath(): string {
  const configured = process.env.DATABASE_PATH || "./data/ranawood.db";
  const resolved = path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  return resolved;
}

export function getDb(): DatabaseSync {
  if (!global.__ranawoodDb) {
    const db = new DatabaseSync(resolveDbPath());
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    initSchema(db);
    seedDatabase(db);
    global.__ranawoodDb = db;
  }
  return global.__ranawoodDb;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      company_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      favicon_url TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      founder_name TEXT NOT NULL,
      founder_image_url TEXT NOT NULL,
      founder_email TEXT NOT NULL,
      founder_instagram TEXT NOT NULL,
      instagram_handle TEXT NOT NULL,
      instagram_url TEXT NOT NULL,
      x_url TEXT NOT NULL,
      facebook_url TEXT NOT NULL,
      youtube_handle TEXT NOT NULL,
      youtube_url TEXT NOT NULL,
      linkedin_url TEXT NOT NULL,
      hero_eyebrow TEXT NOT NULL,
      hero_title TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      pricing_heading TEXT NOT NULL,
      pricing_subtitle TEXT NOT NULL,
      promotional_offer TEXT NOT NULL,
      custom_packages_json TEXT NOT NULL,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      ga_measurement_id TEXT NOT NULL,
      booking_recipient_email TEXT NOT NULL,
      footer_tagline TEXT NOT NULL,
      copyright_text TEXT NOT NULL,
      google_oauth_connected INTEGER NOT NULL DEFAULT 0,
      google_profile_name TEXT NOT NULL DEFAULT '',
      google_profile_avatar TEXT NOT NULL DEFAULT '',
      google_profile_email TEXT NOT NULL DEFAULT '',
      google_access_token TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS portfolio_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section TEXT NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      UNIQUE(section, slug)
    );

    CREATE TABLE IF NOT EXISTS portfolio_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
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
      is_placeholder INTEGER NOT NULL DEFAULT 0,
      source_label TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS social_clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      handle TEXT NOT NULL,
      profile_url TEXT NOT NULL,
      logo_url TEXT NOT NULL DEFAULT '',
      platform TEXT NOT NULL DEFAULT 'Instagram',
      description TEXT NOT NULL DEFAULT '',
      services_tags TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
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
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      service_category TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'EDITOR',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT NOT NULL,
      recipient TEXT NOT NULL,
      subject TEXT NOT NULL,
      body_text TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'local-outbox',
      status TEXT NOT NULL DEFAULT 'queued-local',
      error_message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);
}

function seedDatabase(db: DatabaseSync) {
  const now = new Date().toISOString();

  const existingSettings = db
    .prepare("SELECT id FROM site_settings WHERE id = 1")
    .get();

  if (!existingSettings) {
    const defaultPackages: CustomPackage[] = [
      {
        id: "pkg-wedding",
        name: "Royal Wedding Signature",
        subtitle: "Multi-Day Cinematography & Editorial Stills",
        deliverables: [
          "Full Multi-Ceremony Coverage (Haldi, Mehendi, Sangeet, Wedding & Reception)",
          "4K Anamorphic Wedding Film + Cinematic Teaser",
          "Editorial Candid & Traditional Photography Team",
          "Fine-Art Heirloom Photobook & Private Cloud Gallery",
        ],
        highlight: "Tailored to ceremony scale & destinations",
      },
      {
        id: "pkg-brand",
        name: "Brand & Editorial Production",
        subtitle: "Fashion, Product & Social Media Retainers",
        deliverables: [
          "High-Fashion Lookbook & Studio Product Photography",
          "Commercial Brand Films, Reels & Color Grading",
          "Full-Stack Social Media Strategy & Campaign Direction",
          "Dedicated Creative Director & Post-Production Suite",
        ],
        highlight: "Flexible project or monthly retainers",
      },
      {
        id: "pkg-cinema",
        name: "Documentary, Podcast & Live Events",
        subtitle: "Broadcast-Grade Storytelling & Event Coverage",
        deliverables: [
          "Multi-Cam Documentary & Short Film Production",
          "Studio-Lit Multi-Angle Podcast Production",
          "Concerts, Corporate Summits, College & Cultural Fests",
          "Fast-Turnaround Highlight Reels & Press Deliverables",
        ],
        highlight: "Custom crew & equipment configuration",
      },
    ];

    db.prepare(`
      INSERT INTO site_settings (
        id, company_name, tagline, logo_url, favicon_url, phone, email, whatsapp_number,
        founder_name, founder_image_url, founder_email, founder_instagram,
        instagram_handle, instagram_url, x_url, facebook_url, youtube_handle, youtube_url, linkedin_url,
        hero_eyebrow, hero_title, hero_subtitle,
        pricing_heading, pricing_subtitle, promotional_offer, custom_packages_json,
        seo_title, seo_description, ga_measurement_id, booking_recipient_email,
        footer_tagline, copyright_text, updated_at
      ) VALUES (
        1, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?
      )
    `).run(
      "RanaWood PRODUCTION",
      "Capturing Stories. Creating Experiences.",
      "/media/brand/logo.jpg",
      "/media/brand/logo.jpg",
      "7070787574",
      "ranawoood@gmail.com",
      "917070787574",
      "Ashish Rana",
      "/media/brand/ashish-rana.jpg",
      "ashishranaa07@gmail.com",
      "@ashish_withtvl",
      "@ranawoood",
      "https://www.instagram.com/ranawoood/",
      "https://x.com/dbashish071?s=11",
      "https://www.facebook.com/share/1Kawh9bdmr/?mibextid=wwXIfr",
      "@RanaWoodaProduction",
      "https://www.youtube.com/@RanaWoodaProduction",
      "https://www.linkedin.com/company/ranawood-production/",
      "INTERNATIONAL LUXURY PRODUCTION HOUSE",
      "RanaWood PRODUCTION",
      "Capturing Stories. Creating Experiences.",
      "FLEXIBLE PRICING – CUSTOM PACKAGES FOR EVERY PROJECT.",
      "Every project is unique. Contact us for a customized package according to your requirements, event duration and creative vision.",
      "Complimentary 4K Cinematic Teaser Reel on Full Wedding & Brand Production Bookings.",
      JSON.stringify(defaultPackages),
      "RanaWood PRODUCTION | Capturing Stories. Creating Experiences.",
      "Luxury photography, cinematography, wedding films, product shoots, documentaries, podcast production, event coverage and social media management by RanaWood PRODUCTION.",
      "",
      "ranawoood@gmail.com",
      "Made with Creativity. Driven by Passion. Powered by RanaWood.",
      "© 2026 RanaWood PRODUCTION. All Rights Reserved.",
      now
    );
  }

  const adminCount = db
    .prepare("SELECT COUNT(*) as c FROM admin_users")
    .get() as { c: number };
  if (adminCount.c === 0) {
    const defaultUsername = process.env.ADMIN_USERNAME || "ashishrana";
    const defaultPassword = process.env.ADMIN_PASSWORD || "ranawood2026";
    db.prepare(
      "INSERT INTO admin_users (username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(
      defaultUsername,
      "ashishranaa07@gmail.com",
      hashPassword(defaultPassword),
      "SUPER_ADMIN",
      now
    );
    db.prepare(
      "INSERT INTO admin_users (username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(
      "editor",
      "ranawoood@gmail.com",
      hashPassword("ranawood-editor"),
      "EDITOR",
      now
    );
  }

  const catCount = db
    .prepare("SELECT COUNT(*) as c FROM portfolio_categories")
    .get() as { c: number };
  if (catCount.c === 0) {
    const categories: Array<[PortfolioSection, string, string, number]> = [
      ["product", "Editorial Couture", "editorial-couture", 1],
      ["product", "Ethnic Luxury", "ethnic-luxury", 2],
      ["product", "Silk & Resortwear", "silk-resortwear", 3],
      ["wedding", "Wedding Photography", "wedding-photography", 1],
      ["pre_wedding", "Pre-Wedding Photography", "pre-wedding-photography", 1],
      ["filmmaking", "Short Films", "short-films", 1],
      ["filmmaking", "Documentaries", "documentaries", 2],
      ["filmmaking", "Cinematography", "cinematography", 3],
      ["filmmaking", "Brand Films", "brand-films", 4],
      ["filmmaking", "Instagram Reels", "instagram-reels", 5],
      ["filmmaking", "Promotional Films", "promotional-films", 6],
      ["events", "Corporate Events", "corporate-events", 1],
      ["events", "College Events", "college-events", 2],
      ["events", "Cultural Programs", "cultural-programs", 3],
      ["events", "Birthday Parties", "birthday-parties", 4],
      ["events", "Engagement Ceremonies", "engagement-ceremonies", 5],
      ["events", "Award Ceremonies", "award-ceremonies", 6],
      ["events", "Concerts & Live Shows", "concerts-live-shows", 7],
      ["events", "Festivals", "festivals", 8],
      ["events", "Private Events", "private-events", 9],
      ["events", "Promotional Events", "promotional-events", 10],
    ];
    const insertCat = db.prepare(
      "INSERT INTO portfolio_categories (section, name, slug, sort_order, created_at) VALUES (?, ?, ?, ?, ?)"
    );
    for (const [sec, name, slug, order] of categories) {
      insertCat.run(sec, name, slug, order, now);
    }
  }

  const itemCount = db
    .prepare("SELECT COUNT(*) as c FROM portfolio_items")
    .get() as { c: number };
  if (itemCount.c === 0) {
    const insertItem = db.prepare(`
      INSERT INTO portfolio_items (
        section, category, media_type, title, description, image_url, video_url,
        youtube_id, instagram_url, culture_tag, is_placeholder, source_label,
        sort_order, featured, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // SECTION 1: PRODUCT SHOOT (10 real fashion photographs from Google Drive 1aoJjxmaVV1gyuXnCr4GOnYPfB1YtXGOC)
    const productPhotos = [
      {
        title: "Kutumb Luxury Collective — Heritage Archway Crimson Look",
        category: "Editorial Couture",
        image: "/media/product/IMG_5264.png",
        desc: "Full-length editorial fashion campaign shot amidst sandstone arches with brass accents and warm royal lighting.",
      },
      {
        title: "Crimson Zari & Brass Urli Courtyard Portrait",
        category: "Editorial Couture",
        image: "/media/product/product-02.jpg",
        desc: "Luxury ethnic silhouette framed within palatial marble courtyard and floral marigold pillars.",
      },
      {
        title: "Carved Timber Doorway — Embroidered Scarlet Ensemble",
        category: "Ethnic Luxury",
        image: "/media/product/product-03.jpg",
        desc: "Warm chandelier ambient glow paired with intricate hand-beaded scarlet kurta set.",
      },
      {
        title: "Palace Corridor — Architectural Silk Drape",
        category: "Ethnic Luxury",
        image: "/media/product/product-04.jpg",
        desc: "Editorial side-gaze composition contrasting handcrafted wood paneling with crimson embroidery.",
      },
      {
        title: "Magenta Flowing Cape — Jharokha Backlit Movement",
        category: "Silk & Resortwear",
        image: "/media/product/product-06.jpg",
        desc: "Fluid silk drape captured mid-turn under golden hour palace courtyard light.",
      },
      {
        title: "Royal Fuchsia Organza — Sandstone Courtyard Stride",
        category: "Silk & Resortwear",
        image: "/media/product/product-07.jpg",
        desc: "Dynamic motion editorial highlighting lightweight couture drape and delicate silver neckline detailing.",
      },
      {
        title: "Carved Diwan Lounge — Fuchsia Couture Moment",
        category: "Editorial Couture",
        image: "/media/product/product-08.jpg",
        desc: "Intimate luxury seating study surrounded by Persian rugs, brass planters, and jaali lattice.",
      },
      {
        title: "Grand Archway Silhouette — Magenta Festive Set",
        category: "Silk & Resortwear",
        image: "/media/product/product-09.jpg",
        desc: "Symmetric heritage framing with hanging Moroccan lanterns and sunlit courtyard fountain.",
      },
      {
        title: "Emerald Paisley Heritage — Courtyard Ensemble",
        category: "Ethnic Luxury",
        image: "/media/product/product-10.jpg",
        desc: "Rich jewel-toned emerald kurta paired with matching potli bag in grand colonnade.",
      },
      {
        title: "Emerald & Aubergine Contrast — Sandstone Pillar Edit",
        category: "Ethnic Luxury",
        image: "/media/product/product-11.jpg",
        desc: "Detailed textile framing celebrating artisanal print borders and carved stone textures.",
      },
    ];
    productPhotos.forEach((p, idx) => {
      insertItem.run(
        "product",
        p.category,
        "photo",
        p.title,
        p.desc,
        p.image,
        "",
        "",
        "",
        "",
        0,
        "Google Drive Verified Import",
        idx + 1,
        idx < 4 ? 1 : 0,
        now
      );
    });

    // SECTION 2: WEDDING PHOTOGRAPHY (10 labelled demonstration showcase cards across Hindu, Muslim, Sikh, Christian weddings)
    const weddingShowcases = [
      {
        title: "Royal Rajasthani Hindu Wedding — Mandap & Sacred Vows",
        culture: "Hindu Wedding",
        image: "/media/weddings/hindu-1.jpg",
        desc: "Cinematic bridal entry, floral varmala, and sacred agni pheras captured with timeless warmth.",
      },
      {
        title: "Bridal Solah Shringar & Heritage Jewellery Detail",
        culture: "Hindu Wedding",
        image: "/media/weddings/hindu-2.jpg",
        desc: "Intimate getting-ready portrait celebrating handwoven zari lehenga, kundan heritage pieces, and soft natural window light.",
      },
      {
        title: "Festive Haldi & Mehendi Celebration",
        culture: "Hindu Wedding",
        image: "/media/weddings/hindu-3.jpg",
        desc: "Vibrant marigold petals, candid family laughter, and golden-hour henna storytelling.",
      },
      {
        title: "Grand Palace Bridal Procession & Royal Palki",
        culture: "Hindu Wedding",
        image: "/media/weddings/indian-grand.jpg",
        desc: "Wide anamorphic framing of heritage fort architecture illuminated for evening pheras.",
      },
      {
        title: "Nikah Ceremony — Ivory & Gold Elegance",
        culture: "Muslim Wedding",
        image: "/media/weddings/muslim-1.jpg",
        desc: "Graceful Qubool Hai moments, delicate veil silhouettes, and serene floral stage artistry.",
      },
      {
        title: "Walima & Evening Reception Portraiture",
        culture: "Muslim Wedding",
        image: "/media/weddings/muslim-2.jpg",
        desc: "Dramatic candlelit couple portraiture crafted in refined editorial black-and-gold tones.",
      },
      {
        title: "Anand Karaj — Morning Gurudwara Serenity",
        culture: "Sikh Wedding",
        image: "/media/weddings/sikh-1.jpg",
        desc: "Sacred Lavan rituals, pastel royal attire, and soulful emotional expressions of both families.",
      },
      {
        title: "Baraat & Punjabi Sangeet Night Energy",
        culture: "Sikh Wedding",
        image: "/media/weddings/sikh-2.jpg",
        desc: "High-energy dhol beats, kalire traditions, and joyful celebration under warm tungsten lights.",
      },
      {
        title: "Cathedral Aisle & White Gown Vows",
        culture: "Christian Wedding",
        image: "/media/weddings/christian-1.jpg",
        desc: "Classic aisle walk, emotional ring exchange, and timeless monochrome-ready architectural lighting.",
      },
      {
        title: "Twilight Champagne Toast & First Dance",
        culture: "Christian Wedding",
        image: "/media/weddings/christian-2.jpg",
        desc: "Golden sparkler exit and romantic first dance framed in cinematic widescreen clarity.",
      },
    ];
    weddingShowcases.forEach((w, idx) => {
      insertItem.run(
        "wedding",
        "Wedding Photography",
        "photo",
        w.title,
        w.desc,
        w.image,
        "",
        "",
        "",
        w.culture,
        1,
        "Licensed Demonstration Showcase • Replaceable in Admin",
        idx + 1,
        idx < 4 ? 1 : 0,
        now
      );
    });

    // SECTION 2B: PRE-WEDDING PHOTOGRAPHY (labelled demonstration showcase until private Google Drive folder 1NsHbo0NlTkbE7pqOXzjvTUygOL_wo1ue is authorized)
    const preWeddingShowcases = [
      {
        title: "Heritage Courtyard Sunrise — Couple Editorial",
        image: "/media/weddings/prewedding-1.jpg",
        desc: "Demonstration showcase card. Connect or unlock the Pre-Wedding Google Drive folder in Admin to import RanaWood's original shoots.",
      },
      {
        title: "Golden Hour Promenade — Timeless Silhouettes",
        image: "/media/weddings/prewedding-2.jpg",
        desc: "Demonstration showcase card showcasing warm filmic color grading and natural candid motion.",
      },
      {
        title: "Intimate Architectural Frame — Pre-Wedding Film Still",
        image: "/media/weddings/prewedding-3.jpg",
        desc: "Demonstration showcase card illustrating destination pre-wedding storytelling.",
      },
      {
        title: "Twilight Horizon — Destination Love Story",
        image: "/media/weddings/prewedding-4.jpg",
        desc: "Demonstration showcase card ready to be replaced with your authorized Google Drive collection.",
      },
    ];
    preWeddingShowcases.forEach((pw, idx) => {
      insertItem.run(
        "pre_wedding",
        "Pre-Wedding Photography",
        "photo",
        pw.title,
        pw.desc,
        pw.image,
        "",
        "",
        "",
        "Pre-Wedding Showcase",
        1,
        "Demonstration Showcase • Private Drive Folder Pending Auth",
        idx + 1,
        idx === 0 ? 1 : 0,
        now
      );
    });

    // SECTION 4: FILMMAKING & DOCUMENTARY (6 YouTube Videos + 3 Instagram Reels)
    const youtubeItems = [
      {
        id: "0uCEBI-rQQA",
        category: "Documentaries",
        title: "Inside the Camp of the World's Largest Uniformed Youth Organisation | NCC Documentary",
        desc: "An immersive documentary chronicling discipline, camaraderie, and leadership inside the NCC camp.",
      },
      {
        id: "w-cScBORJnw",
        category: "Cinematography",
        title: "EBSB DELHI 2025 — Cultural & Youth Showcase Film",
        desc: "High-energy documentary coverage blending cultural performances, candid portraits, and cinematic pacing.",
      },
      {
        id: "jJuMkkhnsg0",
        category: "Documentaries",
        title: "Voices of Valour: Insights from LT Gen D.P. Pandey",
        desc: "Long-form broadcast interview & leadership documentary filmed with multi-camera studio precision.",
      },
      {
        id: "l9r3q8FbQaQ",
        category: "Short Films",
        title: "Why SSB Coaching is BAD — Maj Gen Satbir Singh, SM (Retd.) | Sankalp NCC",
        desc: "Focused narrative feature delivering candid mentorship and authentic visual storytelling.",
      },
      {
        id: "Nb8UukTUfb8",
        category: "Brand Films",
        title: "Overview of Ram Lal Anand College | University of Delhi | Media Production Centre",
        desc: "Institutional brand film showcasing campus architecture, media labs, and academic heritage.",
      },
      {
        id: "EoVRq5Fh8is",
        category: "Promotional Films",
        title: "Skill Development Certificate Course — Tarang 90.0 | RLAC | DU",
        desc: "Crisp promotional film crafted for digital outreach, student engagement, and brand impact.",
      },
    ];
    youtubeItems.forEach((yt, idx) => {
      insertItem.run(
        "filmmaking",
        yt.category,
        "youtube",
        yt.title,
        yt.desc,
        `https://i.ytimg.com/vi/${yt.id}/hqdefault.jpg`,
        `https://www.youtube.com/embed/${yt.id}?autoplay=1&rel=0`,
        yt.id,
        "",
        "",
        0,
        "YouTube Verified Feature",
        idx + 1,
        1,
        now
      );
    });

    const reelItems = [
      {
        title: "RanaWood Signature Reel I — Visual Rhythm & Direction",
        url: "https://www.instagram.com/reel/Dbvcy0hCza7/?bqrl=Mm1wbWQ5MTVnc253",
        desc: "Vertical short-form cinematography crafted for high-retention Instagram Reels storytelling.",
        thumb: "/media/product/IMG_5264.png",
      },
      {
        title: "RanaWood Signature Reel II — Behind The Lens & Motion",
        url: "https://www.instagram.com/reel/DcL6px0t-uw/?hvrq=cnUzaTBsbTAwbmpm",
        desc: "Dynamic vertical edit featuring sound-synced cuts, dramatic lighting, and color grading.",
        thumb: "/media/events/event1-08.jpg",
      },
      {
        title: "RanaWood Signature Reel III — Storytellers in Frame",
        url: "https://www.instagram.com/reel/DdOgyocqT18/?fqnt=emRzOWVsdGM1OXRs",
        desc: "Editorial brand storytelling optimized for mobile-first vertical audiences.",
        thumb: "/media/events/event2-01.jpg",
      },
    ];
    reelItems.forEach((r, idx) => {
      insertItem.run(
        "filmmaking",
        "Instagram Reels",
        "instagram_reel",
        r.title,
        r.desc,
        r.thumb,
        "",
        "",
        r.url,
        "",
        0,
        "Instagram Official Reel",
        idx + 10,
        1,
        now
      );
    });

    // SECTION 5: EVENT COVERAGE (Real photographs imported from public Google Drive Folders 1 & 2)
    const eventPhotos = [
      {
        title: "Naam Chalne Lag Gaya — Stage Storytelling & Live Spotlight",
        category: "Concerts & Live Shows",
        image: "/media/events/event1-04.jpg",
        desc: "Live stage poetry & storytelling performance captured under intimate emerald curtain lighting.",
        source: "Google Drive Folder 1 (Live Show)",
      },
      {
        title: "Tanoj Dadhich Live — Close-Up Artist Expression",
        category: "Cultural Programs",
        image: "/media/events/event1-08.jpg",
        desc: "Crisp telephoto portrait capturing raw emotion and vocal presence on stage.",
        source: "Google Drive Folder 1 (Live Show)",
      },
      {
        title: "Acoustic Stage & Audience Silhouette Framing",
        category: "Concerts & Live Shows",
        image: "/media/events/event1-09.jpg",
        desc: "Atmospheric stage composition balancing artist spotlight and engaged front-row listeners.",
        source: "Google Drive Folder 1 (Live Show)",
      },
      {
        title: "Venue Welcome & Event Showcase Installation",
        category: "Promotional Events",
        image: "/media/events/event1-02.jpg",
        desc: "Pre-show ambient framing featuring curated event branding and audience anticipation.",
        source: "Google Drive Folder 1 (Live Show)",
      },
      {
        title: "Awara Storyteller — Full House Interactive Session",
        category: "College Events",
        image: "/media/events/event2-01.jpg",
        desc: "Wide architectural event coverage inside bamboo-canopy lounge during creative community gathering.",
        source: "Google Drive Folder 2 (Event Highlights)",
      },
      {
        title: "Guest Keynote & Speaker Conversation",
        category: "Corporate Events",
        image: "/media/events/event2-02.jpg",
        desc: "Natural warm lighting capturing host dialogue and audience attention across the room.",
        source: "Google Drive Folder 2 (Event Highlights)",
      },
      {
        title: "Candid Audience Engagement & Networking Moments",
        category: "Private Events",
        image: "/media/events/event2-03.jpg",
        desc: "Authentic unscripted reactions and lively conversations documented unobtrusively.",
        source: "Google Drive Folder 2 (Event Highlights)",
      },
      {
        title: "Closing Crew & Performers Celebration Portrait",
        category: "Festivals",
        image: "/media/events/event2-04.jpg",
        desc: "Full collective group celebration portrait celebrating a successful cultural showcase.",
        source: "Google Drive Folder 2 (Event Highlights)",
      },
      {
        title: "Milestone Celebration & Evening Gatherings",
        category: "Birthday Parties",
        image: "/media/events/event2-05.jpg",
        desc: "Warm editorial event photography celebrating milestones, friendships, and joy.",
        source: "Google Drive Folder 2 (Event Highlights)",
      },
      {
        title: "Honouring Creators & Stage Recognition",
        category: "Award Ceremonies",
        image: "/media/events/event2-06.jpg",
        desc: "Capturing proud applause, keynote honours, and signature celebration memories.",
        source: "Google Drive Folder 2 (Event Highlights)",
      },
    ];
    eventPhotos.forEach((ev, idx) => {
      insertItem.run(
        "events",
        ev.category,
        "photo",
        ev.title,
        ev.desc,
        ev.image,
        "",
        "",
        "",
        "",
        0,
        ev.source,
        idx + 1,
        idx < 4 ? 1 : 0,
        now
      );
    });
  }

  const socialCount = db
    .prepare("SELECT COUNT(*) as c FROM social_clients")
    .get() as { c: number };
  if (socialCount.c === 0) {
    const clients = [
      {
        name: "RLAC Splendour",
        handle: "@rlacsplendour",
        url: "https://www.instagram.com/rlacsplendour?fqnt=OW1qMnNmc3U4dm51",
        logo: "",
        desc: "Flagship annual cultural festival digital presence, high-velocity reel production, artist announcement creatives, and live festival story coverage.",
        tags: "Reel Production,Event Coverage,Creative Direction",
      },
      {
        name: "BJMC RLAC",
        handle: "@bjmc.rlac",
        url: "https://www.instagram.com/bjmc.rlac?cnvx=bDlvMG9rbGp4d3dj",
        logo: "",
        desc: "Media & journalism department visual branding, editorial carousels, seminar trailers, and student engagement campaigns.",
        tags: "Social Media Branding,Content Strategy,Graphic Design",
      },
      {
        name: "Sankalp NCC",
        handle: "@sankalp.ncc",
        url: "https://www.instagram.com/sankalp.ncc?lqvp=cWNieG5tNm5qdGFz",
        logo: "",
        desc: "Documentary trailers, patriotic storytelling reels, high-impact podcast clips, and sustained audience growth management.",
        tags: "Documentary Reels,Account Growth,Campaign Management",
      },
      {
        name: "RLA NCC",
        handle: "@rla_ncc",
        url: "https://www.instagram.com/rla_ncc?avpt=MTZ5MnltZmUzZWY3eg==",
        logo: "",
        desc: "Parade & camp coverage reels, disciplined visual identity design, and community engagement strategy.",
        tags: "Account Management,Content Creation,Visual Identity",
      },
      {
        name: "Swaranant Foundation",
        handle: "@swaranantfoundation",
        url: "https://www.instagram.com/swaranantfoundation?dmpr=MTE0MGlienhkYW02eQ==",
        logo: "",
        desc: "Purpose-driven social impact storytelling, cultural showcase highlights, donor campaign reels, and full-cycle social management.",
        tags: "Impact Storytelling,Campaign Management,Reel Production",
      },
    ];
    const insertSocial = db.prepare(`
      INSERT INTO social_clients (name, handle, profile_url, logo_url, platform, description, services_tags, sort_order, created_at)
      VALUES (?, ?, ?, ?, 'Instagram', ?, ?, ?, ?)
    `);
    clients.forEach((c, idx) => {
      insertSocial.run(c.name, c.handle, c.url, c.logo, c.desc, c.tags, idx + 1, now);
    });
  }
}

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM site_settings WHERE id = 1")
    .get() as Record<string, unknown>;
  let packages: CustomPackage[] = [];
  try {
    packages = JSON.parse(String(row.custom_packages_json || "[]"));
  } catch {
    packages = [];
  }
  return {
    id: Number(row.id),
    company_name: String(row.company_name),
    tagline: String(row.tagline),
    logo_url: String(row.logo_url),
    favicon_url: String(row.favicon_url),
    phone: String(row.phone),
    email: String(row.email),
    whatsapp_number: String(row.whatsapp_number),
    founder_name: String(row.founder_name),
    founder_image_url: String(row.founder_image_url),
    founder_email: String(row.founder_email),
    founder_instagram: String(row.founder_instagram),
    instagram_handle: String(row.instagram_handle),
    instagram_url: String(row.instagram_url),
    x_url: String(row.x_url),
    facebook_url: String(row.facebook_url),
    youtube_handle: String(row.youtube_handle),
    youtube_url: String(row.youtube_url),
    linkedin_url: String(row.linkedin_url),
    hero_eyebrow: String(row.hero_eyebrow),
    hero_title: String(row.hero_title),
    hero_subtitle: String(row.hero_subtitle),
    pricing_heading: String(row.pricing_heading),
    pricing_subtitle: String(row.pricing_subtitle),
    promotional_offer: String(row.promotional_offer),
    custom_packages: packages,
    seo_title: String(row.seo_title),
    seo_description: String(row.seo_description),
    ga_measurement_id: String(row.ga_measurement_id),
    booking_recipient_email: String(row.booking_recipient_email),
    footer_tagline: String(row.footer_tagline),
    copyright_text: String(row.copyright_text),
    google_oauth_connected: Boolean(row.google_oauth_connected),
    google_profile_name: String(row.google_profile_name || ""),
    google_profile_avatar: String(row.google_profile_avatar || ""),
    google_profile_email: String(row.google_profile_email || ""),
    updated_at: String(row.updated_at),
  };
}

export function updateSiteSettings(patch: Partial<SiteSettings> & { google_access_token?: string }) {
  const db = getDb();
  const current = getSiteSettings();
  const now = new Date().toISOString();

  const merged = {
    company_name: patch.company_name ?? current.company_name,
    tagline: patch.tagline ?? current.tagline,
    logo_url: patch.logo_url ?? current.logo_url,
    favicon_url: patch.favicon_url ?? current.favicon_url,
    phone: patch.phone ?? current.phone,
    email: patch.email ?? current.email,
    whatsapp_number: patch.whatsapp_number ?? current.whatsapp_number,
    founder_name: patch.founder_name ?? current.founder_name,
    founder_image_url: patch.founder_image_url ?? current.founder_image_url,
    founder_email: patch.founder_email ?? current.founder_email,
    founder_instagram: patch.founder_instagram ?? current.founder_instagram,
    instagram_handle: patch.instagram_handle ?? current.instagram_handle,
    instagram_url: patch.instagram_url ?? current.instagram_url,
    x_url: patch.x_url ?? current.x_url,
    facebook_url: patch.facebook_url ?? current.facebook_url,
    youtube_handle: patch.youtube_handle ?? current.youtube_handle,
    youtube_url: patch.youtube_url ?? current.youtube_url,
    linkedin_url: patch.linkedin_url ?? current.linkedin_url,
    hero_eyebrow: patch.hero_eyebrow ?? current.hero_eyebrow,
    hero_title: patch.hero_title ?? current.hero_title,
    hero_subtitle: patch.hero_subtitle ?? current.hero_subtitle,
    pricing_heading: patch.pricing_heading ?? current.pricing_heading,
    pricing_subtitle: patch.pricing_subtitle ?? current.pricing_subtitle,
    promotional_offer: patch.promotional_offer ?? current.promotional_offer,
    custom_packages_json: JSON.stringify(patch.custom_packages ?? current.custom_packages),
    seo_title: patch.seo_title ?? current.seo_title,
    seo_description: patch.seo_description ?? current.seo_description,
    ga_measurement_id: patch.ga_measurement_id ?? current.ga_measurement_id,
    booking_recipient_email: patch.booking_recipient_email ?? current.booking_recipient_email,
    footer_tagline: patch.footer_tagline ?? current.footer_tagline,
    copyright_text: patch.copyright_text ?? current.copyright_text,
    google_oauth_connected:
      patch.google_oauth_connected !== undefined
        ? patch.google_oauth_connected
          ? 1
          : 0
        : current.google_oauth_connected
          ? 1
          : 0,
    google_profile_name: patch.google_profile_name ?? current.google_profile_name,
    google_profile_avatar: patch.google_profile_avatar ?? current.google_profile_avatar,
    google_profile_email: patch.google_profile_email ?? current.google_profile_email,
  };

  db.prepare(`
    UPDATE site_settings SET
      company_name = ?, tagline = ?, logo_url = ?, favicon_url = ?,
      phone = ?, email = ?, whatsapp_number = ?,
      founder_name = ?, founder_image_url = ?, founder_email = ?, founder_instagram = ?,
      instagram_handle = ?, instagram_url = ?, x_url = ?, facebook_url = ?,
      youtube_handle = ?, youtube_url = ?, linkedin_url = ?,
      hero_eyebrow = ?, hero_title = ?, hero_subtitle = ?,
      pricing_heading = ?, pricing_subtitle = ?, promotional_offer = ?, custom_packages_json = ?,
      seo_title = ?, seo_description = ?, ga_measurement_id = ?, booking_recipient_email = ?,
      footer_tagline = ?, copyright_text = ?,
      google_oauth_connected = ?, google_profile_name = ?, google_profile_avatar = ?, google_profile_email = ?,
      updated_at = ?
    WHERE id = 1
  `).run(
    merged.company_name,
    merged.tagline,
    merged.logo_url,
    merged.favicon_url,
    merged.phone,
    merged.email,
    merged.whatsapp_number,
    merged.founder_name,
    merged.founder_image_url,
    merged.founder_email,
    merged.founder_instagram,
    merged.instagram_handle,
    merged.instagram_url,
    merged.x_url,
    merged.facebook_url,
    merged.youtube_handle,
    merged.youtube_url,
    merged.linkedin_url,
    merged.hero_eyebrow,
    merged.hero_title,
    merged.hero_subtitle,
    merged.pricing_heading,
    merged.pricing_subtitle,
    merged.promotional_offer,
    merged.custom_packages_json,
    merged.seo_title,
    merged.seo_description,
    merged.ga_measurement_id,
    merged.booking_recipient_email,
    merged.footer_tagline,
    merged.copyright_text,
    merged.google_oauth_connected,
    merged.google_profile_name,
    merged.google_profile_avatar,
    merged.google_profile_email,
    now
  );

  if (patch.google_access_token !== undefined) {
    db.prepare("UPDATE site_settings SET google_access_token = ? WHERE id = 1").run(
      patch.google_access_token
    );
  }

  return getSiteSettings();
}

export function getGoogleAccessToken(): string {
  const db = getDb();
  const row = db
    .prepare("SELECT google_access_token FROM site_settings WHERE id = 1")
    .get() as { google_access_token?: string } | undefined;
  return row?.google_access_token || "";
}

export function listPortfolioCategories(section?: PortfolioSection): PortfolioCategory[] {
  const db = getDb();
  const rows = section
    ? (db
        .prepare("SELECT * FROM portfolio_categories WHERE section = ? ORDER BY sort_order ASC, id ASC")
        .all(section) as Record<string, unknown>[])
    : (db
        .prepare("SELECT * FROM portfolio_categories ORDER BY section ASC, sort_order ASC, id ASC")
        .all() as Record<string, unknown>[]);
  return rows.map((r) => ({
    id: Number(r.id),
    section: String(r.section) as PortfolioSection,
    name: String(r.name),
    slug: String(r.slug),
    sort_order: Number(r.sort_order),
    created_at: String(r.created_at),
  }));
}

export function listPortfolioItems(section?: PortfolioSection): PortfolioItem[] {
  const db = getDb();
  const rows = section
    ? (db
        .prepare("SELECT * FROM portfolio_items WHERE section = ? ORDER BY sort_order ASC, id ASC")
        .all(section) as Record<string, unknown>[])
    : (db
        .prepare("SELECT * FROM portfolio_items ORDER BY section ASC, sort_order ASC, id ASC")
        .all() as Record<string, unknown>[]);
  return rows.map((r) => ({
    id: Number(r.id),
    section: String(r.section) as PortfolioSection,
    category: String(r.category),
    media_type: String(r.media_type) as PortfolioItem["media_type"],
    title: String(r.title),
    description: String(r.description),
    image_url: String(r.image_url),
    video_url: String(r.video_url),
    youtube_id: String(r.youtube_id),
    instagram_url: String(r.instagram_url),
    culture_tag: String(r.culture_tag),
    is_placeholder: Boolean(r.is_placeholder),
    source_label: String(r.source_label),
    sort_order: Number(r.sort_order),
    featured: Boolean(r.featured),
    created_at: String(r.created_at),
  }));
}

export function listSocialClients(): SocialClient[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM social_clients ORDER BY sort_order ASC, id ASC")
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    handle: String(r.handle),
    profile_url: String(r.profile_url),
    logo_url: String(r.logo_url),
    platform: String(r.platform),
    description: String(r.description),
    services_tags: String(r.services_tags),
    sort_order: Number(r.sort_order),
    created_at: String(r.created_at),
  }));
}

export function listBookings(search = "", serviceFilter = ""): Booking[] {
  const db = getDb();
  let query = "SELECT * FROM bookings WHERE 1=1";
  const params: string[] = [];
  if (search.trim()) {
    query += " AND (LOWER(full_name) LIKE ? OR LOWER(booking_code) LIKE ? OR LOWER(email) LIKE ?)";
    const term = `%${search.trim().toLowerCase()}%`;
    params.push(term, term, term);
  }
  if (serviceFilter.trim()) {
    query += " AND service_type = ?";
    params.push(serviceFilter.trim());
  }
  query += " ORDER BY id DESC";
  const rows = db.prepare(query).all(...params) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    booking_code: String(r.booking_code),
    full_name: String(r.full_name),
    mobile_number: String(r.mobile_number),
    email: String(r.email),
    service_type: String(r.service_type),
    event_date: String(r.event_date),
    event_location: String(r.event_location),
    event_description: String(r.event_description),
    estimated_budget: String(r.estimated_budget),
    additional_requirements: String(r.additional_requirements),
    status: String(r.status) as BookingStatus,
    internal_notes: String(r.internal_notes),
    ip_address: String(r.ip_address),
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  }));
}

export function createBooking(input: {
  full_name: string;
  mobile_number: string;
  email: string;
  service_type: string;
  event_date: string;
  event_location: string;
  event_description: string;
  estimated_budget: string;
  additional_requirements: string;
  ip_address: string;
}): Booking {
  const db = getDb();
  const now = new Date().toISOString();
  const codeSuffix = Math.floor(1000 + Math.random() * 9000);
  const bookingCode = `RW-2026-${codeSuffix}${Date.now().toString().slice(-2)}`;
  const res = db
    .prepare(`
      INSERT INTO bookings (
        booking_code, full_name, mobile_number, email, service_type,
        event_date, event_location, event_description, estimated_budget,
        additional_requirements, status, internal_notes, ip_address,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '', ?, ?, ?)
    `)
    .run(
      bookingCode,
      input.full_name,
      input.mobile_number,
      input.email,
      input.service_type,
      input.event_date,
      input.event_location,
      input.event_description,
      input.estimated_budget,
      input.additional_requirements,
      input.ip_address,
      now,
      now
    );

  const row = db
    .prepare("SELECT * FROM bookings WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as Record<string, unknown>;
  return {
    id: Number(row.id),
    booking_code: String(row.booking_code),
    full_name: String(row.full_name),
    mobile_number: String(row.mobile_number),
    email: String(row.email),
    service_type: String(row.service_type),
    event_date: String(row.event_date),
    event_location: String(row.event_location),
    event_description: String(row.event_description),
    estimated_budget: String(row.estimated_budget),
    additional_requirements: String(row.additional_requirements),
    status: String(row.status) as BookingStatus,
    internal_notes: String(row.internal_notes),
    ip_address: String(row.ip_address),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function listFeedback(onlyApproved = false): FeedbackItem[] {
  const db = getDb();
  const rows = onlyApproved
    ? (db
        .prepare("SELECT * FROM feedback WHERE status = 'approved' ORDER BY featured DESC, id DESC")
        .all() as Record<string, unknown>[])
    : (db
        .prepare("SELECT * FROM feedback ORDER BY id DESC")
        .all() as Record<string, unknown>[]);
  return rows.map((r) => ({
    id: Number(r.id),
    customer_name: String(r.customer_name),
    rating: Number(r.rating),
    service_category: String(r.service_category),
    message: String(r.message),
    status: String(r.status) as FeedbackStatus,
    featured: Boolean(r.featured),
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  }));
}

export function listEmailLogs(limit = 30): EmailLog[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM email_logs ORDER BY id DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    booking_code: String(r.booking_code),
    recipient: String(r.recipient),
    subject: String(r.subject),
    body_text: String(r.body_text),
    provider: String(r.provider),
    status: String(r.status),
    error_message: String(r.error_message),
    created_at: String(r.created_at),
  }));
}

export function getDashboardStats(): DashboardStats {
  const db = getDb();
  const totalBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings").get() as { c: number }).c;
  const newBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'new'").get() as { c: number }).c;
  const pendingBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'pending'").get() as { c: number }).c;
  const confirmedBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'confirmed'").get() as { c: number }).c;
  const totalFeedback = (db.prepare("SELECT COUNT(*) as c FROM feedback").get() as { c: number }).c;
  const approvedFeedback = (db.prepare("SELECT COUNT(*) as c FROM feedback WHERE status = 'approved'").get() as { c: number }).c;
  const totalPortfolioImages = (db.prepare("SELECT COUNT(*) as c FROM portfolio_items WHERE media_type = 'photo'").get() as { c: number }).c;
  const totalPortfolioVideos = (db.prepare("SELECT COUNT(*) as c FROM portfolio_items WHERE media_type != 'photo'").get() as { c: number }).c;

  return {
    totalBookings,
    newBookings,
    pendingBookings,
    confirmedBookings,
    totalFeedback,
    approvedFeedback,
    totalPortfolioImages,
    totalPortfolioVideos,
  };
}

export function findAdminByLogin(identifier: string): (AdminUserPublic & { password_hash: string }) | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM admin_users WHERE LOWER(username) = ? OR LOWER(email) = ?")
    .get(identifier.trim().toLowerCase(), identifier.trim().toLowerCase()) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    username: String(row.username),
    email: String(row.email),
    role: String(row.role) as AdminUserPublic["role"],
    password_hash: String(row.password_hash),
  };
}
