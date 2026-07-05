'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { CvData } from '@/components/cv-templates/types'
import { percentileFromScore } from '@/lib/job-matching'
import type { Insider3In1 } from '@/lib/insider-ai'

const LOADING_MESSAGES = [
  '> KHỞI TẠO HỆ THỐNG AI INSIDER...',
  '> ĐỌC DỮ LIỆU CV GỐC...',
  '> BÓC TÁCH MÔ TẢ CÔNG VIỆC (JD)...',
  '> NẠP BÍ MẬT TUYỂN DỤNG & VĂN HÓA CÔNG TY...',
  '> QUÉT VĂN MẪU AI & CHUYỂN ĐỔI STAR...',
  '> TỔNG HỢP 3 TRỤ CỘT PHÂN TÍCH...',
]

interface AnalyzeResult {
  fit_score: number
  overall_score: number
  matching_skills: string[]
  missing_skills: string[]
  why_good_fit: string
  cover_letter: string
  interview_tips: string[]
  insider_3in1?: Insider3In1
}

interface RecommendedJob {
  job_id: string
  title: string
  location?: string
  company?: string
  job_url?: string
  salary_range?: string
  deadline?: string
  job_description: string
}

interface CvAnalysis {
  current_role?: string
  location?: string
  skills?: string[]
  years_experience?: number
  education?: string
}

interface Props {
  cvId: string
  cvTitle: string
  cvContent: CvData
  /** Gói trả phí (Plus/Pro) — mở khóa phân tích chi tiết */
  hasPlus: boolean
  /** Gói Pro — mở khóa thêm thư xin việc + mẹo phỏng vấn */
  isPro: boolean
}

function getScoreLevel(score: number) {
  if (score >= 75) return { color: '#00A651', textColor: 'text-[#00A651]', ring: 'border-[#00A651]', label: 'PHÙ HỢP CAO' }
  if (score >= 50) return { color: '#F26F21', textColor: 'text-[var(--fpt-orange)]', ring: 'border-[var(--fpt-orange)]', label: 'CẦN CẢI THIỆN' }
  return { color: '#EF4444', textColor: 'text-red-500', ring: 'border-red-500', label: 'RỦI RO TRƯỢT CAO' }
}

/** Dựng cv_analysis tối giản từ CV (dùng cho tab dán JD thủ công). */
function buildLocalCvAnalysis(cv: CvData): CvAnalysis {
  const education = (cv.education ?? [])
    .map((e) => [e.school, e.major].filter(Boolean).join(' - '))
    .filter(Boolean)
    .join('; ')
  return {
    current_role: '',
    location: '',
    skills: cv.skills ?? [],
    years_experience: 0,
    education,
  }
}

function TerminalLoading({ messages }: { messages: string[] }) {
  const [currentLine, setCurrentLine] = useState(0)
  const [text, setText] = useState('')
  useEffect(() => {
    if (currentLine >= messages.length) return
    let i = 0
    const fullText = messages[currentLine]
    const timer = setInterval(() => {
      setText(fullText.substring(0, i)); i++
      if (i > fullText.length) {
        clearInterval(timer)
        setTimeout(() => { setCurrentLine((c) => c + 1); setText('') }, 700)
      }
    }, 28)
    return () => clearInterval(timer)
  }, [currentLine, messages])

  return (
    <div className="border-4 border-black bg-zinc-950 p-6 sm:p-8 shadow-[8px_8px_0_0_#000] rounded-2xl min-h-[300px] flex flex-col relative overflow-hidden font-mono">
      <div className="absolute top-0 left-0 w-full h-8 bg-zinc-200 border-b-4 border-black flex items-center px-4 gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500 border-2 border-black" />
        <div className="w-3 h-3 rounded-full bg-yellow-400 border-2 border-black" />
        <div className="w-3 h-3 rounded-full bg-green-500 border-2 border-black" />
        <span className="ml-4 text-[10px] font-black tracking-widest text-black">AI_CORE_TERMINAL_V1.0</span>
      </div>
      <div className="mt-8 flex-1 text-green-400 text-sm leading-relaxed">
        {messages.slice(0, currentLine).map((msg, i) => (
          <div key={i} className="mb-2 opacity-70">{msg} <span className="text-white">[OK]</span></div>
        ))}
        {currentLine < messages.length && (
          <div className="mb-2 text-yellow-300">{text}<span className="animate-pulse">_</span></div>
        )}
      </div>
    </div>
  )
}

function JobCard({ job, onClick, active }: { job: RecommendedJob; onClick: () => void; active: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left border-4 border-black rounded-2xl p-4 bg-white shadow-[4px_4px_0_0_#000] transition-all hover:-translate-y-1 hover:shadow-[7px_7px_0_0_#000] ${active ? 'ring-4 ring-[var(--fpt-orange)]/30' : ''}`}
    >
      <p className="font-black text-black leading-tight">{job.title}</p>
      <p className="text-[12px] font-bold text-zinc-500 mt-0.5">
        {[job.company, job.location].filter(Boolean).join(' · ')}
      </p>
      {job.job_description && (
        <p className="mt-2 text-[12px] font-medium text-zinc-500 line-clamp-2 leading-relaxed">
          {job.job_description.slice(0, 160)}…
        </p>
      )}
      <div className="mt-3 flex items-center gap-3">
        <span className="text-[11px] font-black uppercase tracking-widest text-[var(--fpt-orange)]">Phân tích độ khớp →</span>
        {job.job_url && (
          <a href={job.job_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
            className="text-[11px] font-bold text-zinc-400 underline hover:text-black">Xem tin gốc ↗</a>
        )}
      </div>
    </button>
  )
}

export default function MatchForm({ cvId, cvTitle, cvContent, hasPlus, isPro }: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<'jobs' | 'manual'>('jobs')
  const [targetCompanySlug, setTargetCompanySlug] = useState<string>('fpt-software')
  const [resultTab, setResultTab] = useState<'overview' | 'tailoring' | 'secrets' | 'interview'>('overview')

  // Bộ lọc & tìm kiếm cho việc gợi ý (Job Filter/Search)
  const [jobSearchQuery, setJobSearchQuery] = useState('')
  const [jobFilterTag, setJobFilterTag] = useState<'all' | 'fpt' | 'bigtech' | 'remote'>('all')
  const [copiedSection, setCopiedSection] = useState<string | null>(null)

  // Gợi ý việc thật từ CV
  const [jobs, setJobs] = useState<RecommendedJob[] | null>(null)
  const [analysis, setAnalysis] = useState<CvAnalysis | null>(null)
  const [jobsLoading, setJobsLoading] = useState(false)
  const [jobsError, setJobsError] = useState<string | null>(null)

  // Deep analyze
  const [jobText, setJobText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalyzeResult | null>(null)
  const [activeJobId, setActiveJobId] = useState<string | null>(null)
  const [activeJobLabel, setActiveJobLabel] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copiedCover, setCopiedCover] = useState(false)

  const fetchJobs = useCallback(async () => {
    setJobsLoading(true); setJobsError(null)
    try {
      const res = await fetch('/api/jobs/recommend', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cv_id: cvId }),
      })
      if (res.status === 401) { router.push('/login'); return }
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setJobsError(data?.message || 'Không tải được gợi ý việc. Thử lại nhé.'); return }
      setJobs(Array.isArray(data.jobs) ? data.jobs : [])
      setAnalysis(data.cv_analysis ?? null)
    } catch {
      setJobsError('Mất kết nối tới dịch vụ gợi ý việc.')
    } finally {
      setJobsLoading(false)
    }
  }, [cvId, router])

  useEffect(() => {
    if (tab === 'jobs' && jobs === null && !jobsLoading) fetchJobs()
  }, [tab, jobs, jobsLoading, fetchJobs])

  // Tự động khôi phục nháp JD & công ty mục tiêu từ localStorage (UX Tiện lợi)
  useEffect(() => {
    const savedSlug = localStorage.getItem('cv_ai_target_slug')
    if (savedSlug) setTargetCompanySlug(savedSlug)
    const savedJd = localStorage.getItem('cv_ai_draft_jd')
    if (savedJd && !jobText) setJobText(savedJd)
  }, [])

  const handleCompanyChange = (slug: string) => {
    setTargetCompanySlug(slug)
    localStorage.setItem('cv_ai_target_slug', slug)
  }

  async function runAnalyze(cvAnalysis: CvAnalysis, job: Record<string, unknown>, label: string) {
    setLoading(true); setError(null); setResult(null); setActiveJobLabel(label); setCopiedCover(false); setResultTab('overview')
    try {
      const res = await fetch('/api/jobs/analyze', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cv_id: cvId, cv_analysis: cvAnalysis, job, target_company_slug: targetCompanySlug }),
      })
      if (res.status === 401) { router.push('/login'); return }
      if (res.status === 404) { router.push('/dashboard?error=cv_not_found'); return }
      if (!res.ok) { setError('HỆ THỐNG AI ĐANG QUÁ TẢI HOẶC KHỞI ĐỘNG. THỬ LẠI SAU.'); setLoading(false); return }
      const data = await res.json()
      setTimeout(() => { setResult(data.result); setLoading(false) }, Math.max(0, LOADING_MESSAGES.length * 900 - 1200))
    } catch {
      setError('MẤT KẾT NỐI VỚI MÁY CHỦ AI.'); setLoading(false)
    }
  }

  function pickJob(job: RecommendedJob) {
    if (loading) return
    setActiveJobId(job.job_id)

    // Tự động nhận diện công ty từ Job Card (Auto-detect & Sync Company Slug)
    const compStr = `${job.company || ''} ${job.title || ''}`.toLowerCase()
    let detectedSlug = targetCompanySlug
    if (compStr.includes('software') || compStr.includes('fsoft')) detectedSlug = 'fpt-software'
    else if (compStr.includes('telecom') || compStr.includes('viễn thông')) detectedSlug = 'fpt-telecom'
    else if (compStr.includes('viettel')) detectedSlug = 'viettel'
    else if (compStr.includes('vng')) detectedSlug = 'vng'
    else if (compStr.includes('shopee')) detectedSlug = 'shopee'
    else if (compStr.includes('momo') || compStr.includes('m_service')) detectedSlug = 'momo'
    else if (compStr.includes('smart cloud') || compStr.includes('fci')) detectedSlug = 'fpt-smart-cloud'
    else if (compStr.includes('information system') || compStr.includes('hệ thống thông tin') || compStr.includes('fpt is')) detectedSlug = 'fpt-is'
    else if (compStr.includes('digital')) detectedSlug = 'fpt-digital'
    else if (compStr.includes('retail') || compStr.includes('long châu') || compStr.includes('frt')) detectedSlug = 'fpt-retail'
    else if (compStr.includes('synnex')) detectedSlug = 'synnex-fpt'
    else if (compStr.includes('semiconductor')) detectedSlug = 'fpt-semiconductor'
    else if (compStr.includes('education') || compStr.includes('đại học fpt') || compStr.includes('fptu')) detectedSlug = 'fpt-education'
    else if (compStr.includes('online') || compStr.includes('vnexpress')) detectedSlug = 'fpt-online'

    if (detectedSlug !== targetCompanySlug) {
      setTargetCompanySlug(detectedSlug)
      localStorage.setItem('cv_ai_target_slug', detectedSlug)
    }

    const cvAnalysis = analysis ?? buildLocalCvAnalysis(cvContent)
    runAnalyze(cvAnalysis, job as unknown as Record<string, unknown>, `${job.title}${job.company ? ' · ' + job.company : ''}`)
  }

  function submitManual(e: React.FormEvent) {
    e.preventDefault()
    if (jobText.length < 50 || loading) return
    setActiveJobId(null)
    const job = { job_id: 'manual', title: 'JD tùy chỉnh', company: '', location: '', job_description: jobText }
    runAnalyze(buildLocalCvAnalysis(cvContent), job, 'JD tự dán')
  }

  const tabCls = (on: boolean) =>
    `px-5 py-2.5 rounded-xl border-2 border-black text-[13px] font-black uppercase tracking-widest shadow-[2px_2px_0_0_#000] transition-all ${on ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-100'}`

  return (
    <main className="min-h-screen bg-zinc-50 pt-20 pb-32">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-block px-3 py-1 bg-yellow-300 border-2 border-black rounded text-[11px] font-black uppercase tracking-widest mb-4 shadow-[2px_2px_0_0_#000]">
            AI JOB MATCH
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-black uppercase mb-4 neo-shadow-text leading-[1.1]">VIỆC HỢP VỚI BẠN</h1>
          <p className="text-lg font-bold text-zinc-500 mb-4 uppercase tracking-widest">GỢI Ý CÔNG VIỆC TỪ CV & PHÂN TÍCH ĐỘ KHỚP</p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 bg-white px-4 py-2 border-2 border-black shadow-[4px_4px_0_0_#000]">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[13px] font-black uppercase tracking-widest text-black">CV: {cvTitle}</span>
            </div>
            <Link href={`/cv/${cvId}/matches`} className="text-[13px] font-black uppercase tracking-widest text-[var(--fpt-orange)] hover:underline">← LỊCH SỬ MATCH</Link>
          </div>
        </div>

        {/* Target Company Selector (AI Insider Moat) */}
        <div className="mb-8 bg-white border-4 border-black p-5 sm:p-6 rounded-2xl shadow-[6px_6px_0_0_#000]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-block px-2.5 py-0.5 bg-[var(--fpt-orange)] text-white font-black text-[11px] uppercase tracking-widest border-2 border-black shadow-[2px_2px_0_0_#000] mb-2">
                ⚡ TRẠM ĐIỀU HÀNH AI INSIDER
              </div>
              <h3 className="text-black font-black uppercase tracking-widest text-lg sm:text-xl">CHỌN CÔNG TY MỤC TIÊU PHÂN TÍCH</h3>
              <p className="text-xs sm:text-sm font-bold text-zinc-500 mt-0.5">Hệ thống sẽ nhúng bí mật phỏng vấn ngầm & văn hóa đặc thù của công ty vào kết quả</p>
            </div>
            <div className="w-full md:w-auto min-w-[300px]">
              <select
                value={targetCompanySlug}
                onChange={(e) => handleCompanyChange(e.target.value)}
                disabled={loading}
                className="w-full bg-yellow-300 border-4 border-black rounded-xl px-4 py-3 sm:py-3.5 text-black font-black uppercase text-sm shadow-[4px_4px_0_0_#000] focus:outline-none focus:translate-x-0.5 focus:translate-y-0.5 focus:shadow-[2px_2px_0_0_#000] transition-all cursor-pointer"
              >
                <optgroup label="FPT Ecosystem (Lõi AI Insider)">
                  <option value="fpt-software">FPT Software (FSoft)</option>
                  <option value="fpt-is">FPT IS (Hệ thống Thông tin)</option>
                  <option value="fpt-telecom">FPT Telecom (Viễn thông)</option>
                  <option value="fpt-smart-cloud">FPT Smart Cloud (FCI)</option>
                  <option value="fpt-digital">FPT Digital</option>
                  <option value="fpt-semiconductor">FPT Semiconductor</option>
                  <option value="fpt-retail">FPT Retail (FRT / Long Châu)</option>
                  <option value="synnex-fpt">Synnex FPT</option>
                  <option value="fpt-education">FPT Education (FPTU)</option>
                  <option value="fpt-online">FPT Online (VnExpress)</option>
                </optgroup>
                <optgroup label="Tập đoàn Công nghệ Hàng đầu">
                  <option value="viettel">Tập đoàn Viettel</option>
                  <option value="vng">VNG Corporation</option>
                  <option value="shopee">Shopee Vietnam (Sea Group)</option>
                  <option value="momo">MoMo (M_Service)</option>
                </optgroup>
              </select>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          <button className={tabCls(tab === 'jobs')} onClick={() => setTab('jobs')}>🎯 Việc phù hợp</button>
          <button className={tabCls(tab === 'manual')} onClick={() => setTab('manual')}>📋 Dán JD thủ công</button>
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          {/* LEFT */}
          <div className="w-full lg:w-[45%] shrink-0">
            {tab === 'jobs' ? (
              <div className="flex flex-col gap-3">
                {analysis && (
                  <div className="border-4 border-black bg-white rounded-2xl p-4 shadow-[4px_4px_0_0_#000] mb-1">
                    <p className="text-[11px] font-black uppercase tracking-widest text-zinc-400 mb-1">AI đọc CV của bạn</p>
                    <p className="text-sm font-bold text-black">
                      {[analysis.current_role, analysis.years_experience ? `${analysis.years_experience} năm KN` : null, analysis.location].filter(Boolean).join(' · ') || 'Đã phân tích hồ sơ'}
                    </p>
                    {analysis.skills?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {analysis.skills.slice(0, 8).map((s) => (
                          <span key={s} className="text-[10px] font-bold px-2 py-0.5 border-2 border-black rounded bg-zinc-100">{s}</span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-black uppercase tracking-widest text-zinc-500">
                    {jobs?.length ? `${jobs.length} việc gợi ý — bấm để AI phân tích` : 'Gợi ý việc từ CV của bạn'}
                  </p>
                  {jobs && !jobsLoading && (
                    <button onClick={fetchJobs} className="text-[11px] font-black uppercase tracking-widest text-[var(--fpt-orange)] hover:underline">↻ Tải lại</button>
                  )}
                </div>

                {/* Quick Search & Filter Bar cho Việc Gợi Ý (UX Tiện Lợi) */}
                {jobs && jobs.length > 0 && !jobsLoading && (
                  <div className="bg-white border-2 border-black p-3 rounded-xl shadow-[3px_3px_0_0_#000] space-y-2.5">
                    <div className="relative">
                      <input
                        type="text"
                        value={jobSearchQuery}
                        onChange={(e) => setJobSearchQuery(e.target.value)}
                        placeholder="🔍 Tìm theo tên vị trí, kỹ năng, công ty..."
                        className="w-full bg-zinc-50 border-2 border-black rounded-lg px-3 py-2 text-xs font-bold text-black placeholder-zinc-400 focus:outline-none focus:bg-white"
                      />
                      {jobSearchQuery && (
                        <button onClick={() => setJobSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-black text-zinc-400 hover:text-black">✕</button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button onClick={() => setJobFilterTag('all')} className={`px-2.5 py-1 rounded border border-black text-[10px] font-black uppercase tracking-widest transition-all ${jobFilterTag === 'all' ? 'bg-black text-white shadow-[1px_1px_0_0_#000]' : 'bg-zinc-100 text-black hover:bg-zinc-200'}`}>
                        Tất cả ({jobs.length})
                      </button>
                      <button onClick={() => setJobFilterTag('fpt')} className={`px-2.5 py-1 rounded border border-black text-[10px] font-black uppercase tracking-widest transition-all ${jobFilterTag === 'fpt' ? 'bg-[var(--fpt-orange)] text-white shadow-[1px_1px_0_0_#000]' : 'bg-zinc-100 text-black hover:bg-zinc-200'}`}>
                        🔥 FPT Ecosystem
                      </button>
                      <button onClick={() => setJobFilterTag('bigtech')} className={`px-2.5 py-1 rounded border border-black text-[10px] font-black uppercase tracking-widest transition-all ${jobFilterTag === 'bigtech' ? 'bg-blue-600 text-white shadow-[1px_1px_0_0_#000]' : 'bg-zinc-100 text-black hover:bg-zinc-200'}`}>
                        ⭐ Viettel/VNG/Shopee
                      </button>
                      <button onClick={() => setJobFilterTag('remote')} className={`px-2.5 py-1 rounded border border-black text-[10px] font-black uppercase tracking-widest transition-all ${jobFilterTag === 'remote' ? 'bg-purple-600 text-white shadow-[1px_1px_0_0_#000]' : 'bg-zinc-100 text-black hover:bg-zinc-200'}`}>
                        🌐 Remote / Từ xa
                      </button>
                    </div>
                  </div>
                )}

                {jobsLoading && (
                  <div className="border-4 border-black bg-white rounded-2xl p-8 text-center shadow-[4px_4px_0_0_#000]">
                    <div className="w-8 h-8 border-[3px] border-zinc-300 border-t-[var(--fpt-orange)] rounded-full animate-spin mx-auto mb-4" />
                    <p className="font-black text-black uppercase tracking-widest text-sm">Đang tìm việc phù hợp...</p>
                    <p className="text-xs font-bold text-zinc-400 mt-1">AI đang quét tin tuyển dụng theo CV (có thể mất ~30-60s lần đầu).</p>
                  </div>
                )}

                {jobsError && !jobsLoading && (
                  <div className="border-4 border-red-500 bg-red-50 rounded-2xl p-5 text-center">
                    <p className="font-black text-red-600 text-sm mb-3">{jobsError}</p>
                    <button onClick={fetchJobs} className="text-[12px] font-black uppercase tracking-widest border-2 border-black bg-white px-4 py-2 rounded-lg shadow-[2px_2px_0_0_#000]">Thử lại</button>
                  </div>
                )}

                {jobs && !jobsLoading && jobs.length === 0 && !jobsError && (
                  <div className="border-4 border-dashed border-black bg-white rounded-2xl p-6 text-center">
                    <p className="font-black text-black">Chưa tìm thấy việc phù hợp</p>
                    <p className="text-sm font-bold text-zinc-500 mt-1">Thử bổ sung kỹ năng/kinh nghiệm vào CV rồi tải lại.</p>
                  </div>
                )}

                {jobs && !jobsLoading && jobs
                  .filter((job) => {
                    const q = jobSearchQuery.toLowerCase()
                    const matchQ = !q || job.title.toLowerCase().includes(q) || (job.company || '').toLowerCase().includes(q) || (job.location || '').toLowerCase().includes(q)
                    if (!matchQ) return false
                    if (jobFilterTag === 'fpt') return (job.company || '').toLowerCase().includes('fpt') || (job.title || '').toLowerCase().includes('fpt')
                    if (jobFilterTag === 'bigtech') return ['viettel', 'vng', 'shopee', 'momo', 'sea group'].some(k => (job.company || '').toLowerCase().includes(k))
                    if (jobFilterTag === 'remote') return (job.location || '').toLowerCase().includes('remote') || (job.location || '').toLowerCase().includes('từ xa')
                    return true
                  })
                  .map((job) => (
                    <JobCard key={job.job_id} job={job} active={activeJobId === job.job_id} onClick={() => pickJob(job)} />
                  ))}
              </div>
            ) : (
              <form onSubmit={submitManual} className="bg-white border-4 border-black p-6 sm:p-8 rounded-2xl shadow-[8px_8px_0_0_#000]">
                <label className="block text-black font-black uppercase tracking-widest text-[14px] mb-4">DÁN MÔ TẢ CÔNG VIỆC (JD)</label>
                <textarea
                  rows={12}
                  value={jobText}
                  onChange={(e) => { setJobText(e.target.value); localStorage.setItem('cv_ai_draft_jd', e.target.value) }}
                  placeholder="Ví dụ: Yêu cầu ứng viên có 2 năm kinh nghiệm ReactJS, hiểu biết về Next.js, UI/UX..."
                  disabled={loading}
                  className="w-full bg-zinc-50 border-4 border-black rounded-xl px-5 py-4 text-black font-bold text-[15px] placeholder-zinc-400 focus:outline-none focus:shadow-[6px_6px_0_0_var(--fpt-orange)] resize-none transition-all disabled:opacity-50"
                />
                <p className={`text-[11px] font-black uppercase tracking-widest mt-3 mb-6 ${jobText.length >= 50 ? 'text-green-600' : 'text-zinc-400'}`}>
                  {jobText.length} / MIN 50 KÝ TỰ
                </p>
                <button type="submit" disabled={jobText.length < 50 || loading}
                  className="w-full py-5 px-6 rounded-xl font-black uppercase tracking-widest text-[16px] text-white bg-black border-4 border-black shadow-[6px_6px_0_0_var(--fpt-orange)] hover:-translate-y-1 hover:shadow-[10px_10px_0_0_var(--fpt-orange)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all">
                  {loading ? 'ĐANG PHÂN TÍCH...' : 'QUÉT VÀ PHÂN TÍCH'}
                </button>
              </form>
            )}
          </div>

          {/* RIGHT */}
          <div className="w-full lg:flex-1">
            {!loading && !result && !error && (
              <div className="border-4 border-black bg-zinc-100 border-dashed rounded-2xl h-full min-h-[400px] flex flex-col items-center justify-center p-10 text-center opacity-70">
                <div className="text-6xl mb-6">🤖</div>
                <h3 className="text-black font-black uppercase tracking-widest text-xl mb-2">CHỜ BẠN CHỌN VIỆC</h3>
                <p className="text-zinc-500 font-bold max-w-sm">
                  {tab === 'jobs' ? 'Bấm vào một việc bên trái để AI phân tích độ khớp với CV của bạn.' : 'Dán JD vào ô bên trái rồi bấm phân tích.'}
                </p>
              </div>
            )}

            {loading && <TerminalLoading messages={LOADING_MESSAGES} />}
            {error && !loading && (
              <div className="border-4 border-red-500 bg-red-50 rounded-2xl p-6 text-center font-black uppercase tracking-widest text-red-600">{error}</div>
            )}

            {!loading && result && (() => {
              const level = getScoreLevel(result.overall_score)
              const pct = percentileFromScore(result.overall_score)
              return (
                <div className="border-4 border-black bg-[#C4A1FF] p-6 sm:p-8 shadow-[8px_8px_0_0_#000] rounded-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />

                  {activeJobLabel && (
                    <p className="relative z-10 text-[12px] font-black uppercase tracking-widest text-black/70 mb-3">Vị trí: {activeJobLabel}</p>
                  )}

                  {/* Overall + hook (FREE) */}
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 relative z-10">
                    <div className={`flex items-center justify-center w-40 h-40 rounded-full border-8 bg-white shadow-[8px_8px_0_0_#000] shrink-0 ${level.ring}`}>
                      <span className="text-6xl font-black tracking-tighter" style={{ color: level.color }}>{result.overall_score}%</span>
                    </div>
                    <div className="text-center sm:text-left mt-2 sm:mt-4">
                      <p className={`text-lg font-black uppercase tracking-widest bg-white inline-block px-3 py-1 border-2 border-black shadow-[2px_2px_0_0_#000] ${level.textColor}`}>{level.label}</p>
                      <p className="mt-4 text-black font-bold text-[15px] leading-relaxed max-w-md">
                        Độ khớp <b>{result.overall_score}%</b> — cao hơn <b>~{pct}%</b> ứng viên cho vị trí này. {result.overall_score >= 75 ? 'CV của bạn rất tiềm năng!' : 'Còn vài điểm có thể cải thiện để tăng cơ hội.'}
                      </p>
                    </div>
                  </div>

                  {/* Detail — 3-in-1 Output & Gate */}
                  <div className="mt-8 relative z-10">
                    {/* Result Tabs Navigation */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      <button type="button" onClick={() => setResultTab('overview')} className={`px-4 py-2 rounded-xl border-2 border-black font-black uppercase text-xs tracking-widest shadow-[2px_2px_0_0_#000] transition-all ${resultTab === 'overview' ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-100'}`}>
                        🎯 Khớp JD
                      </button>
                      <button type="button" onClick={() => setResultTab('tailoring')} className={`px-4 py-2 rounded-xl border-2 border-black font-black uppercase text-xs tracking-widest shadow-[2px_2px_0_0_#000] transition-all ${resultTab === 'tailoring' ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-100'}`}>
                        ✨ 1. Sửa CV & Fluff Radar
                      </button>
                      <button type="button" onClick={() => setResultTab('secrets')} className={`px-4 py-2 rounded-xl border-2 border-black font-black uppercase text-xs tracking-widest shadow-[2px_2px_0_0_#000] transition-all ${resultTab === 'secrets' ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-100'}`}>
                        🤫 2. Bí Mật Nội Bộ
                      </button>
                      <button type="button" onClick={() => setResultTab('interview')} className={`px-4 py-2 rounded-xl border-2 border-black font-black uppercase text-xs tracking-widest shadow-[2px_2px_0_0_#000] transition-all ${resultTab === 'interview' ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-100'}`}>
                        💡 3. Phỏng Vấn Thực Chiến
                      </button>
                    </div>

                    {resultTab === 'overview' && (
                      hasPlus ? (
                        <div className="flex flex-col gap-6 animate-in fade-in duration-300">
                          {result.why_good_fit && (
                            <div className="bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000]">
                              <h3 className="text-[13px] font-black uppercase tracking-widest text-black mb-3 bg-yellow-300 inline-block px-3 py-1 border-2 border-black">VÌ SAO PHÙ HỢP</h3>
                              <p className="text-black font-bold leading-relaxed text-[15px]">{result.why_good_fit}</p>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {result.matching_skills?.length > 0 && (
                              <div className="bg-green-50 border-4 border-black p-5 rounded-xl shadow-[4px_4px_0_0_#000]">
                                <h3 className="text-[12px] font-black uppercase tracking-widest text-green-700 mb-3 bg-green-200 inline-block px-2.5 py-1 border-2 border-black">KỸ NĂNG KHỚP</h3>
                                <div className="flex flex-wrap gap-2">
                                  {result.matching_skills.map((s) => (<span key={s} className="text-xs font-bold text-black border-2 border-black px-3 py-1 bg-white shadow-[2px_2px_0_0_#000]">✓ {s}</span>))}
                                </div>
                              </div>
                            )}
                            {result.missing_skills?.length > 0 && (
                              <div className="bg-white border-4 border-black p-5 rounded-xl shadow-[4px_4px_0_0_#000]">
                                <h3 className="text-[12px] font-black uppercase tracking-widest text-red-600 mb-3 bg-red-100 inline-block px-2.5 py-1 border-2 border-black">CÒN THIẾU</h3>
                                <div className="flex flex-wrap gap-2">
                                  {result.missing_skills.map((s) => (<span key={s} className="text-xs font-bold text-black border-2 border-black px-3 py-1 bg-zinc-200">{s}</span>))}
                                </div>
                              </div>
                            )}
                          </div>

                          {isPro && result.cover_letter && (
                            <div className="bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000]">
                              <div className="flex items-center justify-between mb-3">
                                <h3 className="text-[13px] font-black uppercase tracking-widest text-black bg-[#C4A1FF] inline-block px-3 py-1 border-2 border-black">✉️ THƯ XIN VIỆC GỢI Ý</h3>
                                <button
                                  type="button"
                                  onClick={() => { navigator.clipboard?.writeText(result.cover_letter); setCopiedCover(true); setTimeout(() => setCopiedCover(false), 2000) }}
                                  className="text-[11px] font-black uppercase tracking-widest border-2 border-black bg-white px-3 py-1.5 rounded-lg shadow-[2px_2px_0_0_#000] hover:bg-zinc-100"
                                >
                                  {copiedCover ? '✓ Đã copy' : 'Copy'}
                                </button>
                              </div>
                              <p className="text-black font-medium leading-relaxed text-[14px] whitespace-pre-line">{result.cover_letter}</p>
                            </div>
                          )}

                          {isPro && result.interview_tips?.length > 0 && (
                            <div className="bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000]">
                              <h3 className="text-[13px] font-black uppercase tracking-widest text-black mb-4 bg-yellow-300 inline-block px-3 py-1 border-2 border-black">💡 MẸO PHỎNG VẤN CHUNG</h3>
                              <ul className="space-y-3">
                                {result.interview_tips.map((t, i) => (
                                  <li key={i} className="flex items-start gap-3 text-black font-bold text-[14px]"><span className="text-[var(--fpt-orange)] text-lg leading-none shrink-0">→</span><span>{t}</span></li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {!isPro && (
                            <div className="bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000] text-center">
                              <p className="text-[13px] font-black uppercase tracking-widest text-black mb-2">🔒 Chỉ có ở gói Pro</p>
                              <p className="text-black font-bold text-[14px] mb-4">Mở khóa <b>thư xin việc soạn sẵn</b> + <b>mẹo phỏng vấn</b> riêng cho vị trí này.</p>
                              <Link href="/upgrade" className="inline-block py-3 px-6 rounded-xl border-4 border-black bg-black text-white font-black uppercase tracking-widest text-[13px] shadow-[4px_4px_0_0_#fff] hover:-translate-y-1 transition-all">Nâng cấp Pro →</Link>
                            </div>
                          )}
                          <Link href={`/cv/${cvId}/edit`} className="text-center py-4 px-4 rounded-xl border-4 border-black bg-[var(--fpt-orange)] text-white font-black uppercase tracking-widest text-[14px] shadow-[4px_4px_0_0_#000] hover:-translate-y-1 hover:shadow-none active:scale-95 transition-all">
                            SỬA CV NGAY
                          </Link>
                        </div>
                      ) : (
                        <div className="bg-white border-4 border-black rounded-xl p-8 shadow-[4px_4px_0_0_#000] text-center">
                          <div className="text-4xl mb-3">🔒</div>
                          <h3 className="text-xl font-black uppercase tracking-tighter text-black mb-2">Mở khóa phân tích chi tiết</h3>
                          <p className="text-zinc-600 font-bold text-[14px] max-w-md mx-auto mb-6">
                            Xem <b>lý do phù hợp</b> và <b>kỹ năng còn thiếu</b> từ gói Plus; gói Pro có thêm <b>thư xin việc</b> và <b>mẹo phỏng vấn</b> riêng cho vị trí này.
                          </p>
                          <Link href="/upgrade" className="inline-block py-4 px-8 rounded-xl border-4 border-black bg-black text-white font-black uppercase tracking-widest text-[14px] shadow-[4px_4px_0_0_var(--fpt-orange)] hover:-translate-y-1 hover:shadow-[6px_6px_0_0_var(--fpt-orange)] active:scale-95 transition-all">
                            XEM CÁC GÓI (TỪ 2K) →
                          </Link>
                        </div>
                      )
                    )}

                    {resultTab === 'tailoring' && (
                      hasPlus && result.insider_3in1 ? (
                        <div className="flex flex-col gap-6 animate-in fade-in duration-300">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white border-4 border-black p-5 rounded-xl shadow-[4px_4px_0_0_#000]">
                              <p className="text-[11px] font-black uppercase tracking-widest text-zinc-400 mb-1">ĐIỂM ATS (HỆ THỐNG LỌC)</p>
                              <p className="text-4xl font-black text-green-600 tracking-tighter">{result.insider_3in1.tailoring.ats_score}%</p>
                              <p className="text-xs font-bold text-zinc-500 mt-2">Khả năng vượt qua vòng lọc từ khóa tự động của doanh nghiệp.</p>
                            </div>
                            <div className="bg-white border-4 border-black p-5 rounded-xl shadow-[4px_4px_0_0_#000]">
                              <p className="text-[11px] font-black uppercase tracking-widest text-zinc-400 mb-1">ĐIỂM THỰC TẾ (AUTHENTICITY)</p>
                              <p className="text-4xl font-black text-[var(--fpt-orange)] tracking-tighter">{result.insider_3in1.tailoring.authenticity_score}%</p>
                              <p className="text-xs font-bold text-zinc-500 mt-2">Đánh giá độ thuyết phục thực tế, không chứa văn mẫu AI rỗng tuếch.</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="bg-yellow-100 border-4 border-black p-4 sm:p-6 rounded-xl shadow-[4px_4px_0_0_#000] flex-1 min-w-[280px]">
                              <h3 className="text-[13px] font-black uppercase tracking-widest text-black mb-2 bg-yellow-300 inline-block px-3 py-1 border-2 border-black">💡 CHIẾN LƯỢC SỬA CV</h3>
                              <p className="text-black font-bold leading-relaxed text-[15px] mt-2">{result.insider_3in1.tailoring.tailored_summary}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const text = result.insider_3in1?.tailoring.fluff_radar.map(r => `❌ Fluff: "${r.fluff_phrase}"\n✨ STAR Rewrite: "${r.star_rewrite}"\n💡 Lý do: ${r.reason}`).join('\n\n') || ''
                                navigator.clipboard?.writeText(text); setCopiedSection('tailoring'); setTimeout(() => setCopiedSection(null), 2000)
                              }}
                              className="px-4 py-3 rounded-xl border-4 border-black bg-white text-black font-black uppercase text-xs tracking-widest shadow-[4px_4px_0_0_#000] hover:bg-zinc-100 transition-all shrink-0"
                            >
                              {copiedSection === 'tailoring' ? '✓ Đã copy gợi ý' : '📋 Copy gợi ý STAR'}
                            </button>
                          </div>

                          <div className="bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000]">
                            <h3 className="text-[13px] font-black uppercase tracking-widest text-white mb-4 bg-red-600 inline-block px-3 py-1 border-2 border-black">🚨 RADAR QUÉT VĂN MẪU AI & CHUYỂN ĐỔI STAR</h3>
                            <div className="space-y-6">
                              {result.insider_3in1.tailoring.fluff_radar.map((item, idx) => (
                                <div key={idx} className="border-2 border-black p-4 rounded-xl bg-zinc-50">
                                  <div className="mb-2">
                                    <span className="text-[10px] font-black uppercase tracking-widest bg-red-200 text-red-800 px-2 py-0.5 border border-black mr-2">❌ Cụm từ rỗng</span>
                                    <span className="text-sm font-bold text-zinc-600 line-through">&quot;{item.fluff_phrase}&quot;</span>
                                  </div>
                                  <div className="mb-3">
                                    <span className="text-[10px] font-black uppercase tracking-widest bg-green-200 text-green-800 px-2 py-0.5 border border-black mr-2">✨ Sửa chuẩn STAR</span>
                                    <span className="text-sm font-black text-black">&quot;{item.star_rewrite}&quot;</span>
                                  </div>
                                  <p className="text-xs font-bold text-zinc-500 bg-white p-2.5 border border-black rounded">💡 Lý do: {item.reason}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                          <Link href={`/cv/${cvId}/edit`} className="text-center py-4 px-4 rounded-xl border-4 border-black bg-black text-white font-black uppercase tracking-widest text-[14px] shadow-[4px_4px_0_0_var(--fpt-orange)] hover:-translate-y-1 transition-all">
                            SỬA CV THEO GỢI Ý NGAY →
                          </Link>
                        </div>
                      ) : (
                        <div className="bg-white border-4 border-black rounded-xl p-8 shadow-[4px_4px_0_0_#000] text-center">
                          <div className="text-4xl mb-3">✨</div>
                          <h3 className="text-xl font-black uppercase tracking-tighter text-black mb-2">Mở khóa Fluff Radar & Sửa CV theo STAR</h3>
                          <p className="text-zinc-600 font-bold text-[14px] max-w-md mx-auto mb-6">
                            Quét sạch các câu chữ văn mẫu AI lấp lửng, chuyển đổi CV sang mô hình STAR số liệu định lượng giúp vượt bộ lọc ATS.
                          </p>
                          <Link href="/upgrade" className="inline-block py-4 px-8 rounded-xl border-4 border-black bg-[var(--fpt-orange)] text-white font-black uppercase tracking-widest text-[14px] shadow-[4px_4px_0_0_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000] active:scale-95 transition-all">
                            MỞ KHÓA GÓI PLUS — CHỈ 2K →
                          </Link>
                        </div>
                      )
                    )}

                    {resultTab === 'secrets' && (
                      hasPlus && result.insider_3in1?.secrets ? (
                        <div className="flex flex-col gap-6 animate-in fade-in duration-300">
                          <div className="flex items-center justify-between flex-wrap gap-4 bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000]">
                            <div>
                              <div className="inline-block px-3 py-1 bg-[#C4A1FF] text-black font-black text-[11px] uppercase tracking-widest border-2 border-black mb-3">
                                🤫 BÍ MẬT NỘI BỘ DOANH NGHIỆP
                              </div>
                              <h3 className="text-2xl font-black text-black tracking-tight">{result.insider_3in1.secrets.company_name}</h3>
                              <p className="text-sm font-bold text-zinc-500 mt-1">{result.insider_3in1.secrets.company_tagline}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const sec = result.insider_3in1?.secrets
                                if (!sec) return
                                const text = `[BÍ MẬT NỘI BỘ: ${sec.company_name}]\n\n🎯 Vòng phỏng vấn:\n${sec.interview_stages.map((s, idx) => `${idx+1}. ${s}`).join('\n')}\n\n🔥 Văn hóa & Luật làm việc:\n${sec.culture_rules.map(r => `- ${r}`).join('\n')}\n\n⚙️ Đặc thù bài toán:\n${sec.job_nature.map(n => `- ${n}`).join('\n')}`
                                navigator.clipboard?.writeText(text); setCopiedSection('secrets'); setTimeout(() => setCopiedSection(null), 2000)
                              }}
                              className="px-4 py-3 rounded-xl border-4 border-black bg-white text-black font-black uppercase text-xs tracking-widest shadow-[4px_4px_0_0_#000] hover:bg-zinc-100 transition-all"
                            >
                              {copiedSection === 'secrets' ? '✓ Đã copy bí mật' : '📋 Copy thông tin'}
                            </button>
                          </div>

                          <div className="bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000]">
                            <h3 className="text-[13px] font-black uppercase tracking-widest text-black mb-4 bg-yellow-300 inline-block px-3 py-1 border-2 border-black">🎯 QUY TRÌNH & VÒNG PHỎNG VẤN THỰC TẾ</h3>
                            <ul className="space-y-3">
                              {result.insider_3in1.secrets.interview_stages.map((st, idx) => (
                                <li key={idx} className="flex items-start gap-3 text-black font-bold text-[14px]">
                                  <span className="w-6 h-6 rounded-full bg-black text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">{idx + 1}</span>
                                  <span className="leading-relaxed">{st}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000]">
                              <h3 className="text-[13px] font-black uppercase tracking-widest text-black mb-4 bg-green-200 inline-block px-3 py-1 border-2 border-black">🔥 VĂN HÓA NGẦM & LUẬT LÀM VIỆC</h3>
                              <ul className="space-y-3">
                                {result.insider_3in1.secrets.culture_rules.map((rule, idx) => (
                                  <li key={idx} className="flex items-start gap-2.5 text-black font-bold text-[13px]">
                                    <span className="text-green-600 font-black">✓</span>
                                    <span>{rule}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="bg-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_#000]">
                              <h3 className="text-[13px] font-black uppercase tracking-widest text-black mb-4 bg-orange-200 inline-block px-3 py-1 border-2 border-black">⚙️ ĐẶC THÙ BÀI TOÁN DỰ ÁN</h3>
                              <ul className="space-y-3">
                                {result.insider_3in1.secrets.job_nature.map((nat, idx) => (
                                  <li key={idx} className="flex items-start gap-2.5 text-black font-bold text-[13px]">
                                    <span className="text-[var(--fpt-orange)] font-black">★</span>
                                    <span>{nat}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white border-4 border-black rounded-xl p-8 shadow-[4px_4px_0_0_#000] text-center">
                          <div className="text-4xl mb-3">🤫</div>
                          <h3 className="text-xl font-black uppercase tracking-tighter text-black mb-2">Mở khóa Bí Mật Nội Bộ Doanh Nghiệp</h3>
                          <p className="text-zinc-600 font-bold text-[14px] max-w-md mx-auto mb-6">
                            Khám phá các vòng phỏng vấn thực tế, luật bất thành văn và văn hóa làm việc tại FPT, Viettel, VNG, Shopee, MoMo...
                          </p>
                          <Link href="/upgrade" className="inline-block py-4 px-8 rounded-xl border-4 border-black bg-[var(--fpt-orange)] text-white font-black uppercase tracking-widest text-[14px] shadow-[4px_4px_0_0_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000] active:scale-95 transition-all">
                            MỞ KHÓA GÓI PLUS — CHỈ 2K →
                          </Link>
                        </div>
                      )
                    )}

                    {resultTab === 'interview' && (
                      isPro && result.insider_3in1 ? (
                        <div className="flex flex-col gap-6 animate-in fade-in duration-300">
                          <div className="bg-black text-white border-4 border-black p-6 rounded-xl shadow-[4px_4px_0_0_var(--fpt-orange)]">
                            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black uppercase tracking-widest bg-[var(--fpt-orange)] text-white px-2.5 py-1 border border-white">💡 BỘ PHỎNG VẤN THỰC CHIẾN</span>
                                <span className="text-xs font-bold text-yellow-300">Ngữ cảnh: {result.insider_3in1.interview.context_name}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const text = result.insider_3in1?.interview.questions.map((q, idx) => `Câu ${idx+1}: ${q.question}\n🎯 Vì sao hỏi: ${q.context_reason}\n💡 Bí kíp trả lời: ${q.insider_tip}`).join('\n\n') || ''
                                  navigator.clipboard?.writeText(text); setCopiedSection('interview'); setTimeout(() => setCopiedSection(null), 2000)
                                }}
                                className="px-3 py-1.5 rounded-lg border-2 border-white bg-zinc-900 text-white font-black uppercase text-[11px] tracking-widest hover:bg-zinc-800 transition-all"
                              >
                                {copiedSection === 'interview' ? '✓ Đã copy 5 câu hỏi' : '📋 Copy bộ 5 câu hỏi'}
                              </button>
                            </div>
                            <h3 className="text-xl font-black tracking-tight mt-2">5 Câu Hỏi Phỏng Vấn Nhúng Ngữ Cảnh Dự Án Thực Tế</h3>
                            <p className="text-xs font-medium text-zinc-300 mt-1">Các câu hỏi xoáy sâu vào bài toán tải cao, quy trình khắt khe và văn hóa đặc thù của công ty bạn chọn.</p>
                          </div>

                          <div className="space-y-6">
                            {result.insider_3in1.interview.questions.map((q, idx) => (
                              <div key={idx} className="bg-white border-4 border-black p-6 rounded-xl shadow-[6px_6px_0_0_#000] relative overflow-hidden">
                                <div className="flex items-start gap-4 mb-4">
                                  <span className="w-8 h-8 rounded-lg bg-yellow-300 border-2 border-black text-black font-black text-sm flex items-center justify-center shrink-0 shadow-[2px_2px_0_0_#000]">#{idx + 1}</span>
                                  <div>
                                    <p className="text-[11px] font-black uppercase tracking-widest text-zinc-400 mb-1">CÂU HỎI KỸ THUẬT / HÀNH VI</p>
                                    <h4 className="text-base font-black text-black leading-snug">{q.question}</h4>
                                  </div>
                                </div>

                                <div className="bg-zinc-100 border-2 border-black p-3.5 rounded-lg mb-4">
                                  <p className="text-[11px] font-black uppercase tracking-widest text-zinc-500 mb-1">🎯 VÌ SAO CÔNG TY HỎI CÂU NÀY (NGỮ CẢNH DỰ ÁN):</p>
                                  <p className="text-xs font-bold text-black leading-relaxed">{q.context_reason}</p>
                                </div>

                                <div className="bg-green-50 border-2 border-black p-4 rounded-lg">
                                  <p className="text-[11px] font-black uppercase tracking-widest text-green-800 mb-1">💡 BÍ KÍP TRẢ LỜI GHI ĐIỂM TUYỆT ĐỐI:</p>
                                  <p className="text-xs font-bold text-green-950 leading-relaxed">{q.insider_tip}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white border-4 border-black rounded-xl p-8 shadow-[4px_4px_0_0_#000] text-center">
                          <div className="text-4xl mb-3">💡</div>
                          <h3 className="text-xl font-black uppercase tracking-tighter text-black mb-2">Mở khóa Phỏng Vấn Thực Chiến Nhúng Ngữ Cảnh</h3>
                          <p className="text-zinc-600 font-bold text-[14px] max-w-md mx-auto mb-6">
                            Truy cập bộ 5 câu hỏi phỏng vấn kỹ thuật/hành vi xoáy sâu vào bài toán thực tế (Outsourcing Nhật Bản, High-load CCU, Mega Sale...) của doanh nghiệp mục tiêu.
                          </p>
                          <Link href="/upgrade" className="inline-block py-4 px-8 rounded-xl border-4 border-black bg-black text-white font-black uppercase tracking-widest text-[14px] shadow-[4px_4px_0_0_var(--fpt-orange)] hover:-translate-y-1 hover:shadow-[6px_6px_0_0_var(--fpt-orange)] active:scale-95 transition-all">
                            NÂNG CẤP GÓI PRO — CHỈ 19K →
                          </Link>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      </div>
    </main>
  )
}
