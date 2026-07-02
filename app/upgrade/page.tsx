import AppNavbar from '@/components/AppNavbar'
import UpgradeClient from './UpgradeClient'
import { createServerSupabase } from '@/lib/supabase-server'
import { getUserPlan } from '@/lib/user-plan'

export default async function UpgradePage() {
  const supabase = await createServerSupabase()
  const { data: { session } } = await supabase.auth.getSession()
  let plan: 'free' | 'plus' | 'pro' = 'free'
  if (session) {
    const planInfo = await getUserPlan(supabase, session.user.id)
    plan = planInfo.plan
  }

  return (
    <>
      <AppNavbar />
      <UpgradeClient plan={plan} />
    </>
  )
}
