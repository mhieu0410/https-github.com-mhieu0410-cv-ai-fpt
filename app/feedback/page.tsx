import { redirect } from 'next/navigation'

// Chức năng feedback đã gỡ — chuyển hướng về dashboard.
export default function FeedbackPage() {
  redirect('/dashboard')
}
