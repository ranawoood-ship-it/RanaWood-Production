# RanaWood PRODUCTION — Full-Stack Luxury Production House Platform

**Tagline:** *Capturing Stories. Creating Experiences.*  
**Owner / Founder:** Ashish Rana (`@ashish_withtvl`)  
**Studio Contact:** `7070787574` | `ranawoood@gmail.com`

## Architecture & Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend & Database:** Next.js API Routes + built-in SQLite (`node:sqlite` at `data/ranawood.db`) + full Supabase PostgreSQL schema (`supabase/schema.sql`)
- **Authentication:** `scrypt` salted password hashing + HMAC-SHA256 HTTP-only signed session cookies + RBAC (`SUPER_ADMIN`, `EDITOR`)
- **Email Dispatch:** Resend API (`RESEND_API_KEY`) or Nodemailer SMTP (`SMTP_*`) with automatic local `.eml` outbox archiving (`data/outbox/`) & DB logging (`email_logs`)
- **Media & Google Drive:** Local upload storage (`public/media/uploads/`) + public/authorized Google Drive folder importer + Google OAuth 2.0 profile sync

## Quick Start
1. Double-click `start-website.bat`, or run:
   ```powershell
   $env:PATH = "C:\Users\Ashis\.gemini\antigravity\scratch\.toolchain\nodejs;$env:PATH"
   npm.cmd run build
   npm.cmd run start
   ```
2. Open `http://localhost:3000`
3. Admin Dashboard: `http://localhost:3000/admin` (login at `/admin/login`)
   - Default Super Admin username: `ashishrana`
   - Default password: `ranawood2026` *(update immediately in Admin -> Settings & Backup)*
