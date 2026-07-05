"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { MagneticButton } from "./magnetic-button";
import { ParallaxCard } from "./parallax-card";
import { CONFIG } from "@/lib/config";

const fmtK = (v: number) => `${Math.round(v / 1000)}K`;

interface Tier {
  name: string;
  price: string;
  sub: string;
  features: string[];
  cardClass: string;
  checkStroke: string;
  buttonClass: string;
  highlight?: boolean;
}

const TIERS: Tier[] = [
  {
    name: "Gói Free",
    price: "0đ",
    sub: "Mãi mãi miễn phí",
    cardClass: "bg-zinc-100",
    checkStroke: "var(--fpt-orange)",
    buttonClass: "bg-white text-black",
    features: [
      `Tạo tối đa ${CONFIG.freeCvLimit} bản CV`,
      "2 mẫu cơ bản · PDF có watermark",
      "Trợ lý soạn thảo + chấm điểm ATS",
      "Gợi ý việc + điểm khớp AI",
    ],
  },
  {
    name: "Gói Plus",
    price: `${fmtK(CONFIG.plusPrice)}`,
    sub: "/ Lần · Giá 1 ly trà đá",
    cardClass: "bg-[#C4A1FF]",
    checkStroke: "#fff",
    buttonClass: "bg-zinc-950 text-white",
    features: [
      "Mở khóa 10 mẫu CV Premium",
      "Xuất PDF sạch (không watermark)",
      "Match JD: Phân tích chi tiết AI",
      "FPT Insider Secrets thực chiến",
      "Nhân bản CV + AI tối ưu văn phong",
    ],
  },
  {
    name: "Gói Pro AI",
    price: `${fmtK(CONFIG.proPrice)}`,
    sub: "/ Tháng · VietQR · Không tự gia hạn",
    cardClass: "bg-[var(--fpt-orange)]",
    checkStroke: "#fff",
    buttonClass: "bg-zinc-950 text-white",
    highlight: true,
    features: [
      "Tất cả quyền lợi gói Plus 2K",
      "Tạo CV không giới hạn 30 ngày",
      "✉️ Thư xin việc AI theo từng vị trí",
      "💡 Mẹo phỏng vấn AI theo từng vị trí",
    ],
  },
];

// ── Animated Pricing Section (3 gói) ──────────────────────────────────
export const PricingSectionAnimated = () => {
  return (
    <section className="py-32 px-4 sm:px-6 bg-white border-b-4 border-black">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
          className="mb-16"
        >
          <span className="inline-block rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.2em] font-black border-2 border-black bg-yellow-300 mb-6">
            Bảng Giá
          </span>
          <h2 className="text-6xl md:text-8xl font-black tracking-tighter text-black uppercase neo-shadow-text">
            Đầu Tư<br />Thông Minh
          </h2>
          <p className="text-xl font-bold text-zinc-500 mt-4 max-w-[55ch]">
            Giá 1 ly trà đá (2K) đổi lấy bộ bí kíp ứng tuyển FPT mơ ước — không cần suy nghĩ nhiều.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {TIERS.map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1], delay: i * 0.1 }}
              className="relative"
            >
              <ParallaxCard
                containerClassName="h-full"
                className={`border-4 border-black rounded-none neo-shadow h-full ${tier.cardClass}`}
              >
                <div className="p-8 flex flex-col h-full relative">
                  {tier.highlight && (
                    <div
                      className="absolute -top-px -right-px z-20 px-4 py-1.5 border-4 border-black bg-yellow-300 text-black font-black text-xs uppercase tracking-widest"
                      style={{ boxShadow: "3px 3px 0 0 #000", transform: "rotate(3deg) translate(4px, -6px)" }}
                    >
                      Khuyên dùng
                    </div>
                  )}
                  <h3 className="text-2xl font-black text-black uppercase mb-2">{tier.name}</h3>
                  <div className="text-6xl font-black text-black tracking-tighter mb-1 neo-shadow-text">{tier.price}</div>
                  <div className="text-[11px] font-black uppercase tracking-widest text-black/70 mb-6 border-b-4 border-black/20 pb-4">
                    {tier.sub}
                  </div>
                  <ul className="space-y-3.5 mb-8 flex-1">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-[15px] font-bold text-black">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={tier.checkStroke} strokeWidth="2.5" strokeLinecap="round" className="flex-shrink-0 mt-0.5" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <MagneticButton className="w-full">
                    <Link
                      href="/signup"
                      className={`block w-full py-4 border-4 border-black font-black uppercase text-base text-center neo-shadow hover:-translate-y-1 transition-transform active:scale-95 ${tier.buttonClass}`}
                    >
                      {tier.name === "Gói Free" ? "Bắt Đầu Ngay" : `Lên ${tier.name.replace("Gói ", "")}`}
                    </Link>
                  </MagneticButton>
                </div>
              </ParallaxCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
