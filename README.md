# Kisan Saathi — Digital Farming Companion (किसान साथी)

Kisan Saathi is a digital farming companion designed for Indian farmers, particularly small and marginal landholders. It bridges the gap between modern agricultural technology and on-the-ground farmer adoption by offering clear, trustworthy, and actionable guidance without technical jargon or prohibitive costs.

---

## 1. Product Capabilities

- **AI Farming Assistant (`/assistant`)**:
  - Conversational interface supporting text and voice input (Web Speech API).
  - Bilingual support in simple English and हिन्दी.
  - Returns structured agronomic assessments: problem interpretation, possible causes, field checks, immediate steps, cultural/preventive measures, uncertainty ratings, and extension sources.
  - Graceful fallback: runs with an integrated agronomic knowledge engine when cloud AI API keys are not yet configured.

- **Crop Health & Symptom Scanner (`/scan`)**:
  - Image capture and upload (supports JPG, PNG, WebP up to 5MB).
  - Crop symptom identification based on field patterns and ICAR diagnostic guidelines.
  - Clear distinction between preliminary digital assessments and certified laboratory tests, advising consultation with local Krishi Vigyan Kendras (KVK).

- **Weather & Agricultural Advisory (`/weather`)**:
  - Live forecast integration via Open-Meteo (requires no external API key).
  - Location search covering major Indian agricultural states and districts or device GPS.
  - Agricultural advisory rules: translates rain probability, temperature extremes, humidity, and wind velocity into farm decisions (irrigation scheduling, foliar spray feasibility, fungal risk alerts, heat/frost protection).

- **New Farming Technology & Equipment Discovery (`/technology`)**:
  - Filterable by budget, crop, farm size, category, and ownership model.
  - Covers soil moisture sensors, solar pumping (PM-KUSUM), smart drip automation, Kisan drones, laser land levelers, and mini weeders.
  - Explains how tools work in simple language, indicative Indian market prices, maintenance needs, low-cost alternatives, and government subsidies.

- **Farm Economics & Decision Support (`/economics`)**:
  - Transparent return-on-investment (ROI) and break-even calculator.
  - Evaluates equipment capital cost against operational savings in water, diesel, fertilizer, and labour.
  - Provides seasonal and yearly payback periods, 3-year and 5-year cumulative net benefits, and transparent methodology disclosures.

- **Farmer Learning Centre (`/learn`)**:
  - Modular bilingual guides on AI/IoT in farming, soil moisture, pest prevention (IPM), weather-aware farming, Custom Hiring Centres (CHC), and safe agrochemical handling.
  - Built-in text-to-speech audio narration for accessible listening in Hindi and English.

- **Farmer Profile & My Records (`/profile`, `/history`)**:
  - Stores farm size, preferred language, state/district/village, soil type, crops, and irrigation methods.
  - Saves past AI consultations, crop scans, weather advisories, and economic calculations with full offline support and delete capabilities.

---

## 2. Technology Stack & Architecture

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS (Earthy agricultural theme, large touch targets, accessible contrast)
- **Backend**: Next.js Server Components, API route handlers, and service layers
- **Database**: Supabase PostgreSQL with Row Level Security (RLS) policies
- **Authentication**: Supabase Auth (Email / Password) with local state fallback
- **Storage**: Supabase Storage bucket (`crop-images`) with authenticated user policies
- **Validation**: Zod schema validation on all inputs and API endpoints
- **Testing**: Vitest test runner (23 unit and integration tests)

---

## 3. Getting Started & Local Development

### Prerequisites
- Node.js v20+ (Node v24 recommended)
- npm v10+

### Installation

1. Clone or open the repository:
   ```bash
   cd "Project 14 (KisanSathi)"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   *(Note: The application is fully functional in local/demonstration mode out of the box even without external API credentials. Weather forecast utilizes Open-Meteo's free public endpoint).*

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 4. Database Setup (Supabase)

To link with a live Supabase instance:

1. Create a new project in [Supabase](https://supabase.com/).
2. In the Supabase SQL Editor, run the migration file located at:
   `supabase/migrations/20261017000000_initial_kisan_saathi.sql`
3. This creates all tables (`profiles`, `conversations`, `messages`, `crop_scans`, `weather_advisories`, `saved_technologies`, `economic_calculations`) and enables Row Level Security (RLS) policies.
4. Copy your project URL and Anon key into `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

---

## 5. Verification & Testing

- **Run Unit & Integration Tests**:
  ```bash
  npm test
  ```
  Executes 23 tests across 5 test suites verifying the farm economics engine, agricultural weather advisories, Zod schemas, geographic district resolution, and assistant response formatting.

- **Run Linting**:
  ```bash
  npm run lint
  ```

- **Run Production Build**:
  ```bash
  npm run build
  ```

---

## 6. Deployment (Vercel)

The application is structured for zero-configuration deployment on Vercel:

1. Push your repository to GitHub, GitLab, or Bitbucket.
2. Import the project into the [Vercel Dashboard](https://vercel.com/).
3. Add the environment variables from `.env.example` in your Vercel Project Settings.
4. Click **Deploy**. Vercel will automatically build the Next.js App Router application.

---

## 7. Agricultural Extension & Safety Notice

Kisan Saathi is designed as an educational and operational companion. It does not replace field visits by certified agricultural extension professionals. All chemical dosages and diagnostic conclusions should be verified with local State Agricultural University extension cells or Krishi Vigyan Kendra (KVK) scientists before procurement.
