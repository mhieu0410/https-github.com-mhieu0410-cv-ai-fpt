# CV AI FPT - Design System, UI/UX & Architecture Guidelines

These rules apply globally to this workspace for all development tasks (UI/UX, Business Logic, and Backend AI Engines).

## 1. Aesthetic Vibe: "Modern Editorial" & "High-Contrast Minimalism"
- **Theme:** Strictly Light Mode. Backgrounds should be pure white (`#FFFFFF`) or off-white (`#F9FAFB` / `zinc-50`). No dark mode.
- **Contrast:** High contrast between background and text. Text should be sharp black (`#171717` or `#000000`) or dark gray (`#3F3F46`) for secondary text.
- **Cleanliness:** Ample whitespace (padding and margins). Avoid clutter.

## 2. Typography: "Bold & Oversized"
- **Fonts:** Use `Geist` and `Geist Mono` (already configured).
- **Headings:** Headings (`h1`, `h2`) should use tracking-tight (negative letter-spacing), font-bold to font-extrabold, and be significantly larger than body text.
- **Body:** Body text should be clean, highly legible, and properly line-height spaced (leading-relaxed).

## 3. Colors: "FPT Signature Orange"
- **Accent Color:** FPT Orange (`#F26F21`).
- **Usage:** Use the accent color **sparingly** and intentionally. It should only be used for primary CTA buttons, active states, hover underlines, or small critical highlights. Do not overuse it to maintain the clean editorial look.

## 4. Motion Design: "Parallax & Smooth Interactions"
- **Wow Factor:** Use Parallax 3D tilt effects for major UI cards (Bento grids) on the Landing Page.
- **Micro-interactions:** Buttons should have subtle scale down (`active:scale-95`) and smooth color transitions.
- **Library:** Rely on `framer-motion` for complex animations and standard Tailwind `transition-all duration-300` for simple hover states.

## 5. UI Components (Bento Grids & Neo-Brutalism)
- Use Bento Box style cards and Neo-Brutalism elements (`border-4 border-black`, custom sharp shadows like `shadow-[4px_4px_0_0_#000]`) to display complex data (like CV stats, JD Match scores, AI Insider consoles).
- Cards should have bold borders, pure white or high-contrast backgrounds (yellow-300, green-50, red-50), and bold typography to stand out against the off-white app background.

## 6. Commercial Product Mindset & Holistic UX
- **User-Centric & Practical:** Design must prioritize actual user flows, logic, and practicality. A beautiful screen is meaningless if it is disjointed or introduces friction.
- **Cohesion Across the App:** The entire journey (from Landing Page -> Auth -> Dashboard -> CV Builder -> Checkout -> AI Insider Match) must feel like one unified premium product, not a collection of isolated screens.
- **High-Value Feel for Paying Customers:** The UI/UX must justify a paid subscription. This means zero jank, robust error handling, progressive disclosure of complex features, and intuitive navigation. We must think like a commercial product owner.

## 7. THE ULTIMATE AESTHETIC STANDARD (NO HALF-MEASURES)
- **Zero Compromise:** The internal App UI (Dashboard, Builder, Checkout, Auth, MatchForm) MUST possess the EXACT SAME level of visual fidelity, "Wow" factor, and high-end aesthetics as the Landing Page.
- **Beyond Generic SaaS:** Do not settle for "clean but boring" layouts. Every screen must employ high-end design techniques: complex asymmetrical bento grids, glassmorphism (`backdrop-blur`), sophisticated micro-animations (Framer Motion springs, stagger children), and dramatic typography scaling.
- **Self-Interrogation:** Before proposing any UI change, ask yourself: *"Does this look like a $1,000/month Enterprise product? Does it evoke emotion? Does it match the jaw-dropping quality of our Landing Page?"* If the answer is No, tear it down and start over. No superficial plans. No half-baked upgrades.

## 8. DEEP BUSINESS LOGIC & CREATIVE CONTENT STRATEGY
- **Proactive Creativity:** Do not just upgrade existing components structurally. Actively invent and propose necessary content, features, and user flows that *should* exist but currently do not. Think like a Product Strategist.
- **Understand & Guide the User:** Every form, especially Auth and Onboarding, must extract high-value information to understand the customer (e.g., pain points, experience level) and instantly use that data to guide them (e.g., personalized template suggestions, tailored UX writing). 
- **Beyond the Surface:** A premium product anticipates user needs. Don't just build a form; build a mini-consultation. Empathize with the user's career goals and shape the UI/UX logic around those goals.

## 9. THE COMPANY INSIDER STRATEGY & 3-TIER MICRO-PRICING (PHASE 7+ STANDARDS)
- **Unique Selling Point (USP):** Do NOT build generic AI CV tools. Our core USP is **Company-Specific Career Copilot ("AI Insider")**.
- **The Data Moat (`lib/companies-data.ts`):** Sức mạnh không nằm ở AI model (Gemini/OpenAI), mà nằm ở KHO DỮ LIỆU ĐỘC QUYỀN về văn hóa, quy trình phỏng vấn ngầm, và khẩu vị tuyển dụng thực tế của doanh nghiệp. We actively maintain 2 core data tiers:
  1. *FPT Ecosystem Core:* FPT Software, FPT IS, FPT Telecom, FPT Smart Cloud, FPT Digital, FPT Semiconductor, FPT Retail (Long Châu), Synnex FPT, FPT Education, FPT Online (VnExpress).
  2. *Top Tech Giants:* Viettel, VNG Corporation, Shopee Vietnam (Sea Group), MoMo (M_Service).
- **3-in-1 Output Structure (`lib/insider-ai.ts`):** Every CV/JD analysis delivers 3 actionable pillars across a 4-tab interface:
  1. *Tab 0 (Overview - Free):* JD Match score, matching/missing skills, general recommendations.
  2. *Tab 1 (CV Tailoring & Fluff Radar - Plus Paywall):* Force STAR method rewrite, eliminate AI generic fluff, calculate ATS vs Authenticity score.
  3. *Tab 2 (Insider Secrets - Plus Paywall):* Real interview stages, STCo/corporate culture, work style rules, and job nature.
  4. *Tab 3 (Contextual Interview Prep - Pro Paywall):* 5 technical/behavioral questions deeply framed in the target company's actual project context (e.g., Japanese outsourcing, high load CCU, mega sale) with insider answering tips.
- **3-Tier Micro-Pricing & Paywall Model (`lib/config.ts`):**
  - **Free (0đ):** Trial access to basic match score and skill gap analysis.
  - **Plus (2,000 VNĐ - 2K Growth Hack):** Unlocks Fluff Radar, STAR rewrites, ATS/Authenticity scores, and Insider Secrets. Breaks payment friction with the price of an iced tea.
  - **Pro (19,000 VNĐ - 19K):** Unlocks the full Contextual Interview Prep 5-question suite, custom cover letters, and tailored interview tips.

## 10. MICRO-ERGONOMICS & ATTENTION TO DETAIL (QoL STANDARDS)
A truly polished Enterprise product is defined by its attention to small ergonomics and convenience features:
- **Auto-Detection & Smart Sync:** Never make users manually switch context if the app can infer it. When a user interacts with an element (e.g., clicking a Recommended Job card from Viettel or VNG), auto-detect the company slug and automatically sync the Target Company Selector.
- **1-Click Clipboard Utilities:** Always provide 1-click copy/export helper buttons (`navigator.clipboard`) for valuable AI-generated copy (cover letters, STAR rewrites, interview Q&As, insider secrets) with visual feedback (`✓ Đã copy`) so users can easily practice offline.
- **Quick Filtering & Real-Time Search:** When displaying lists (e.g., recommended jobs), always include real-time keyword search bars and interactive filter pills (e.g., `Tất cả`, `🔥 FPT Ecosystem`, `⭐ Viettel/VNG/Shopee`, `🌐 Remote`) to reduce visual clutter and cognitive load.
- **Draft Persistence:** Always save user inputs (such as draft JDs in textareas or selected target companies) into `localStorage` so users never lose work upon page refresh or accidental navigation.
- **Backend Resilience & Fallbacks:** API routes must implement robust local fallbacks and timeout handling (`AbortSignal.timeout`) so paid users never encounter 502/504 external AI errors during high load.

## 11. MULTI-PLATFORM & MICROSERVICES STANDARDS (PHASE 8+ SPRING BOOT & FLUTTER)
When executing tasks in the decoupled backend (`cv-ai-fpt-api`) or mobile app (`cv-ai-fpt-app`), enforce these domain-specific engineering rules:
- **Backend Architecture (Spring Boot 3 / Java 17+):**
  - *Standardized API Responses:* All REST controllers must return wrapped responses (e.g., `ApiResponse<T>` with `success`, `data`, `error`, `timestamp`) to ensure predictable parsing for both Web and Mobile clients.
  - *Supabase JWT Integration:* Secure endpoints using Spring Security as an OAuth2 Resource Server validating Supabase JWT Bearer tokens. Never trust unauthenticated client payloads.
  - *CORS & OpenAPI:* Properly configure CORS for Web/Mobile origins and maintain live Swagger/OpenAPI documentation (`/swagger-ui.html`) for seamless API handoffs.
- **Mobile Architecture (Flutter / Dart):**
  - *Flutter Neo-Brutalism:* Translate our Web Neo-Brutalism aesthetic into Dart widgets: use `BoxDecoration(border: Border.all(color: Colors.black, width: 3), boxShadow: [BoxShadow(color: Colors.black, offset: Offset(4, 4), blurRadius: 0)])`, FPT Orange (`Color(0xFFF26F21)`), and sharp rectangular cards.
  - *State & Networking:* Use modern state management (Provider/Riverpod) and robust HTTP networking (Dio/http) with graceful loading spinners and offline fallback states.
  - *100% Feature Parity:* Mobile must seamlessly display the 3-in-1 Company Insider Hub (STAR Tailoring, Insider Secrets, Contextual Interview Prep) and support 1-tap VietQR micro-pricing.
