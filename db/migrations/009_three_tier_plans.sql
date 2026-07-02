-- ============================================================
-- Chuyển hệ thống 2 mức (free/pro) → 3 gói (free/plus/pro)
-- Chạy trong Supabase SQL Editor.
-- ============================================================

-- 1) profiles.plan cho phép thêm 'plus'
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_plan_check;
ALTER TABLE profiles
  ADD CONSTRAINT profiles_plan_check CHECK (plan IN ('free', 'plus', 'pro'));

-- 2) orders.plan cho phép cả gói plus lẫn pro
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_plan_check;
ALTER TABLE orders
  ADD CONSTRAINT orders_plan_check CHECK (plan IN ('plus_1month', 'pro_1month'));
