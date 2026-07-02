import type { SupabaseClient } from '@supabase/supabase-js'

export type PlanTier = 'free' | 'plus' | 'pro'

export interface UserPlan {
  /** Gói hiệu lực hiện tại (đã tính hết hạn → về 'free') */
  plan: PlanTier
  pro_expires_at: string | null
  /** true khi gói (plus HOẶC pro) còn hiệu lực — dùng cho các tính năng "trả phí" */
  hasPlus: boolean
  /** true khi gói pro còn hiệu lực — dùng cho tính năng cao cấp nhất (cover letter, interview tips) */
  isPro: boolean
  /** Số ngày còn lại của gói (0 nếu free hoặc đã hết hạn) */
  daysLeft: number
}

const MS_PER_DAY = 1000 * 60 * 60 * 24

const FREE_PLAN: UserPlan = {
  plan: 'free',
  pro_expires_at: null,
  hasPlus: false,
  isPro: false,
  daysLeft: 0,
}

/**
 * Lấy gói hiện tại của user từ bảng profiles.
 * Nhận supabase client làm tham số để dùng được từ cả client component lẫn API route.
 * Fallback về free nếu không tìm thấy profile.
 */
export async function getUserPlan(
  supabase: SupabaseClient,
  userId: string
): Promise<UserPlan> {
  const { data, error } = await supabase
    .from('profiles')
    .select('plan, pro_expires_at')
    .eq('id', userId)
    .single()

  if (error || !data) {
    // Nếu có lỗi (ví dụ nghẽn RLS), fallback về free
    return FREE_PLAN
  }

  const rawPlan = data.plan as PlanTier
  const expireTime = data.pro_expires_at ? new Date(data.pro_expires_at).getTime() : 0
  const now = Date.now()

  // Gói trả phí (plus/pro) còn hiệu lực khi chưa hết hạn
  const active = rawPlan !== 'free' && expireTime > now
  if (!active) return { ...FREE_PLAN, pro_expires_at: data.pro_expires_at as string | null }

  const daysLeft = Math.max(0, Math.ceil((expireTime - now) / MS_PER_DAY))

  return {
    plan: rawPlan,
    pro_expires_at: data.pro_expires_at as string | null,
    hasPlus: true,               // plus hoặc pro đều tính là "có trả phí"
    isPro: rawPlan === 'pro',
    daysLeft,
  }
}

/**
 * Đếm số CV hiện có của user trong bảng cvs.
 * Trả về 0 nếu có lỗi.
 */
export async function countUserCvs(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from('cvs')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)

  if (error || count === null) return 0
  return count
}
