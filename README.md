# Lycia Labs

Lycia Labs, premium kozmetik ürünleri için tasarlanmış **kurumsal + e-ticaret odaklı** bir web uygulamasıdır.  
Proje; modern frontend mimarisi, Supabase tabanlı backend ve minimal, Akdeniz esintili bir UI yaklaşımıyla geliştirilmiştir.

Bu proje **ödeme entegrasyonu olmayan**, client-side sepet mantığına sahip bir showcase / case-study çalışmasıdır.

---

## 🚀 Tech Stack

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **Tailwind CSS**
- **Supabase**
    - Postgres (Database)
    - Auth (Email / Password)
    - Storage
    - Row Level Security (RLS)
- **Zustand** (Client-side cart state)
- **Deployment:** Vercel

---

## 📄 Pages

| Route | Description |
|------|------------|
| `/` | Corporate home page (hero, brand story, featured preview) |
| `/shop` | Product listing with category filter |
| `/shop/[slug]` | Product detail + add to cart |
| `/cart` | Client-side cart + total |
| `/about` | Brand values |
| `/contact` | Contact page (UI only) |
| `/admin` | Protected admin panel (CRUD) |

---

## 🖼 Assets (Fixed – Do Not Change)

```txt
/public/brand/hero.png
/public/brand/showcase.png
/public/products/serum.png
/public/products/cream.png
All images are rendered using Next/Image

No external images or placeholders are used

⚠️ Constraints
❌ No payment integration

🛒 Cart is fully client-side (Zustand + localStorage)

🔐 Admin access via Supabase Auth + admin_users table

🎨 Premium, minimal, Mediterranean design language

🌐 Deployment target: Vercel

🛠 Local Development
1️⃣ Install dependencies
bash
Kodu kopyala
npm install
2️⃣ Environment variables
Create a .env.local file:

env
Kodu kopyala
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
3️⃣ Run development server
bash
Kodu kopyala
npm run dev
Open in browser:

arduino
Kodu kopyala
http://localhost:3000
🗄 Supabase Setup
Database Tables
products
sql
Kodu kopyala
id uuid primary key default gen_random_uuid()
slug text unique not null
name text not null
description text not null
price numeric(10,2) not null
category text not null
image_urls text[] not null
is_featured boolean not null default false
created_at timestamptz not null default now()
admin_users
sql
Kodu kopyala
email text primary key
Default Admin User
sql
Kodu kopyala
insert into admin_users (email) values ('admin@lycia.com');
🔐 Row Level Security (RLS)
products

Public: SELECT

Admin: INSERT, UPDATE, DELETE

admin_users

Access restricted to admins only

🗂 Storage
Bucket name: product-images

Public read access

Write access limited to admins

👤 Admin Panel
Login route: /account/sign-in

Admin email: admin@lycia.com

Non-admin users cannot access /admin

Admin capabilities:

Create products

Update products

Delete products

Upload product images

🌍 SEO
Global metadata via app/layout.tsx

app/robots.ts

app/sitemap.ts

Sitemap available at /sitemap.xml

Robots file available at /robots.txt

🚀 Deployment (Vercel)
Push project to GitHub

Create a new project on Vercel

Select the repository

Add Environment Variables:

NEXT_PUBLIC_SUPABASE_URL

NEXT_PUBLIC_SUPABASE_ANON_KEY

NEXT_PUBLIC_SITE_URL=https://<your-vercel-domain>

Deploy

📝 Submission Paragraph (TR)
Bu projede amacım, modern frontend teknolojileri ve Supabase altyapısını kullanarak premium bir kozmetik markası için ölçeklenebilir ve temiz bir e-ticaret deneyimi tasarlamaktı. Next.js App Router mimarisini kullanarak sayfa yapısını net ve sürdürülebilir şekilde kurguladım. Backend tarafında Supabase ile authentication, veri yönetimi ve güvenlik politikalarını uyguladım. Admin paneli ile role-based erişim ve ürün yönetimi sağladım. Ödeme entegrasyonu yerine client-side sepet mantığına odaklanarak state yönetimini Zustand ile çözdüm. UI tasarımında minimal, ferah ve Akdeniz esintili bir yaklaşım benimsedim. Proje boyunca tip güvenliği, performans ve SEO konularına özellikle dikkat ettim. Sonuç olarak hem teknik hem de görsel açıdan güçlü, gerçek dünya senaryosuna yakın bir case çalışması ortaya koydum.