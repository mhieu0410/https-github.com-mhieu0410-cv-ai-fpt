'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { CONFIG } from '@/lib/config'
import { motion } from 'framer-motion'

type PlanTier = 'free' | 'plus' | 'pro'

interface TierDef {
  key: PlanTier
  name: string
  price: string
  tagline: string
  features: string[]
  accent: string // tailwind bg for header block
  highlight?: boolean
}

function fmtK(v: number) {
  return `${Math.round(v / 1000)}K`
}

const TIERS: TierDef[] = [
  {
    key: 'free',
    name: 'Free',
    price: '0đ',
    tagline: 'Bắt đầu miễn phí',
    accent: 'bg-zinc-200',
    features: [
      `Tạo tối đa ${CONFIG.freeCvLimit} CV`,
      'Trình soạn thảo thông minh (chip ngành, wizard dự án)',
      'Chấm điểm ATS + Trợ lý hoàn thiện',
      'Khám phá FPT + Insider Secrets',
      '2 mẫu cơ bản · PDF có watermark',
      'AI gợi ý việc + điểm khớp & hook',
    ],
  },
  {
    key: 'plus',
    name: 'Plus',
    price: `${fmtK(CONFIG.plusPrice)}/lần`,
    tagline: 'Giá 1 ly trà đá (2K)',
    accent: 'bg-[#C4A1FF]',
    features: [
      'Mở khóa 10 mẫu Premium',
      'Xuất PDF sạch (không watermark)',
      'Match JD: xem chi tiết (vì sao hợp, kỹ năng thiếu)',
      'FPT Insider Secrets thực chiến',
      'Nhân bản CV + AI tối ưu văn phong',
    ],
  },
  {
    key: 'pro',
    name: 'Pro',
    price: `${fmtK(CONFIG.proPrice)}/th`,
    tagline: 'Bộ đồ nghề thực chiến 30 ngày',
    accent: 'bg-[var(--fpt-orange)]',
    highlight: true,
    features: [
      'Tất cả quyền lợi gói Plus 2K',
      'Không giới hạn số CV trong 30 ngày',
      '✉️ Thư xin việc AI theo từng vị trí',
      '💡 Mẹo phỏng vấn AI theo từng vị trí',
    ],
  },
]

export default function UpgradeClient({ plan = 'free' }: { plan?: PlanTier }) {
  const router = useRouter()
  const [loading, setLoading] = useState<PlanTier | null>(null)
  const [error, setError] = useState('')

  async function handleBuy(tier: 'plus' | 'pro') {
    setError('')
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/login?redirect=/upgrade')
      return
    }
    setLoading(tier)
    const res = await fetch('/api/orders/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: tier }),
    })
    const json = await res.json()
    setLoading(null)
    if (!res.ok) {
      setError(json.error ?? 'Tạo đơn hàng thất bại. Vui lòng thử lại.')
      return
    }
    router.push(`/checkout/${json.orderId}`)
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans">
      {/* Hero */}
      <section className="relative pt-20 pb-12 px-4 sm:px-6 overflow-hidden text-center">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080801a_1px,transparent_1px),linear-gradient(to_bottom,#8080801a_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, type: 'spring', bounce: 0.35 }}
          className="relative z-10 max-w-3xl mx-auto"
        >
          <div className="inline-block px-4 py-1.5 bg-yellow-300 border-2 border-black rounded-full shadow-[4px_4px_0_0_#000] text-xs font-black uppercase tracking-[0.2em] mb-6 rotate-[-2deg]">
            Chọn gói phù hợp
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-black uppercase leading-[0.95] mb-6 drop-shadow-[5px_5px_0_rgba(0,0,0,1)]">
            Đầu tư cho <span className="text-[var(--fpt-orange)]">sự nghiệp</span>
          </h1>
          <p className="text-base md:text-lg font-bold text-zinc-600 max-w-2xl mx-auto">
            Nâng cấp để mở khóa mẫu đẹp, AI tối ưu CV và bộ bí mật ứng tuyển FPT — chỉ từ 2K (bằng 1 ly trà đá).
          </p>
        </motion.div>
      </section>

      {/* Pricing */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
        {error && (
          <p className="mb-6 mx-auto max-w-md text-center text-white bg-red-500 border-2 border-black rounded-xl px-4 py-3 font-bold text-sm shadow-[4px_4px_0_0_#000]">
            {error}
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-stretch">
          {TIERS.map((tier, i) => {
            const isCurrent = plan === tier.key
            return (
              <motion.div
                key={tier.key}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className={`relative flex flex-col rounded-[2rem] border-4 border-black bg-white overflow-hidden ${
                  tier.highlight ? 'shadow-[12px_12px_0_0_var(--fpt-orange)]' : 'shadow-[8px_8px_0_0_#000]'
                }`}
              >
                {tier.highlight && (
                  <div className="absolute -top-0 right-6 z-10 px-4 py-1 bg-yellow-300 border-2 border-black rounded-b-xl text-[11px] font-black uppercase tracking-widest shadow-[2px_2px_0_0_#000]">
                    🔥 Đáng tiền nhất
                  </div>
                )}
                {/* Header */}
                <div className={`${tier.accent} border-b-4 border-black p-6`}>
                  <h3 className="text-2xl font-black text-black uppercase">{tier.name}</h3>
                  <p className="text-xs font-black uppercase tracking-widest text-black/60 mt-1">{tier.tagline}</p>
                  <div className="text-5xl font-black text-black tracking-tighter mt-4">{tier.price}</div>
                </div>
                {/* Features */}
                <div className="flex flex-col flex-1 p-6">
                  <ul className="flex-1 space-y-3 mb-6">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[14px] font-bold text-zinc-700">
                        <span className="mt-1 w-4 h-4 shrink-0 grid place-items-center rounded bg-black text-white text-[10px]">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>

                  {tier.key === 'free' ? (
                    <div className="w-full py-3.5 border-2 border-zinc-200 bg-zinc-100 text-zinc-400 font-black uppercase text-[13px] tracking-widest text-center rounded-xl">
                      {plan === 'free' ? 'Đang sử dụng' : 'Gói cơ bản'}
                    </div>
                  ) : isCurrent ? (
                    <div className="w-full py-3.5 border-2 border-green-600 bg-green-50 text-green-700 font-black uppercase text-[13px] tracking-widest text-center rounded-xl">
                      ✓ Đang sử dụng
                    </div>
                  ) : (
                    <button
                      onClick={() => handleBuy(tier.key as 'plus' | 'pro')}
                      disabled={loading !== null}
                      className={`w-full py-3.5 border-2 border-black font-black uppercase text-[13px] tracking-widest text-center rounded-xl shadow-[4px_4px_0_0_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000] active:translate-y-0 active:shadow-none transition-all disabled:opacity-50 ${
                        tier.highlight ? 'bg-[var(--fpt-orange)] text-white' : 'bg-black text-white'
                      }`}
                    >
                      {loading === tier.key ? 'Đang tạo đơn...' : `Lên ${tier.name}`}
                    </button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        <p className="text-center text-zinc-500 font-semibold text-sm mt-10 max-w-xl mx-auto">
          Thanh toán 1 lần qua VietQR · Không tự động gia hạn · Kích hoạt sau khi admin đối soát giao dịch.
        </p>
      </section>
    </div>
  )
}
