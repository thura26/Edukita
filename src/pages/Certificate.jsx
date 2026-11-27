import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import { QRCodeCanvas } from 'qrcode.react'
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Lock,
  Share2,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import Button from '../components/Button'
import ProgressBar from '../components/ProgressBar'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { useAuth } from '../contexts/AuthContext'
import {
  ensureCertificate,
  fetchCertificate,
  fetchEnrollment,
} from '../lib/api'
import { formatDate, formatDuration } from '../lib/utils'

export default function Certificate() {
  const { courseId } = useParams()
  const { user, profile, isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const certificateRef = useRef(null)
  const ensuredRef = useRef(false)
  const [busy, setBusy] = useState(null)

  const enrollmentQuery = useQuery({
    queryKey: ['enrollment', user?.id, courseId],
    queryFn: () => fetchEnrollment(user.id, courseId),
    enabled: Boolean(user?.id && courseId),
  })

  const certificateQuery = useQuery({
    queryKey: ['certificate', user?.id, courseId],
    queryFn: () => fetchCertificate(user.id, courseId),
    enabled: Boolean(user?.id && courseId),
  })

  const enrollment = enrollmentQuery.data
  const certificate = certificateQuery.data
  const course = certificate?.course || enrollment?.course
  const studentName =
    certificate?.profile?.full_name || profile?.full_name || 'EduKita Learner'

  useEffect(() => {
    if (
      !user?.id ||
      !enrollment ||
      enrollment.progress < 100 ||
      certificate ||
      ensuredRef.current
    ) {
      return
    }
    ensuredRef.current = true
    ensureCertificate(user.id, courseId)
      .then(() => {
        queryClient.invalidateQueries({
          queryKey: ['certificate', user.id, courseId],
        })
        queryClient.invalidateQueries({ queryKey: ['certificates', user.id] })
      })
      .catch(() => {
        ensuredRef.current = false
      })
  }, [user?.id, enrollment, certificate, courseId, queryClient])

  const verifyUrl = certificate
    ? `${window.location.origin}/verify/${certificate.certificate_no}`
    : ''

  const capture = () =>
    toPng(certificateRef.current, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      cacheBust: true,
    })

  const downloadPng = async () => {
    if (!certificateRef.current || !certificate) return
    setBusy('png')
    try {
      const dataUrl = await capture()
      const link = document.createElement('a')
      link.download = `EduKita-Certificate-${certificate.certificate_no}.png`
      link.href = dataUrl
      link.click()
      toast.success('Certificate downloaded as PNG')
    } catch {
      toast.error('Could not download the certificate.')
    } finally {
      setBusy(null)
    }
  }

  const downloadPdf = async () => {
    if (!certificateRef.current || !certificate) return
    setBusy('pdf')
    try {
      const dataUrl = await capture()
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 210)
      pdf.save(`EduKita-Certificate-${certificate.certificate_no}.pdf`)
      toast.success('Certificate downloaded as PDF')
    } catch {
      toast.error('Could not create the PDF certificate.')
    } finally {
      setBusy(null)
    }
  }

  const share = async () => {
    if (!certificate) return
    try {
      if (navigator.share) {
        await navigator.share({
          title: `My EduKita certificate — ${course?.title}`,
          url: verifyUrl,
        })
        return
      }
      await navigator.clipboard.writeText(verifyUrl)
      toast.success('Verification link copied')
    } catch {
      toast.error('Could not share the certificate.')
    }
  }

  if (enrollmentQuery.isLoading || certificateQuery.isLoading) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-6 w-32" />
        <div className="skeleton mx-auto aspect-[297/210] w-full max-w-4xl rounded-2xl" />
      </div>
    )
  }

  if (enrollmentQuery.error) {
    return <ErrorState error={enrollmentQuery.error} onRetry={enrollmentQuery.refetch} />
  }

  if (!enrollment) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="Certificate not available"
        description="You need to be enrolled in this course before you can earn its certificate."
        action={
          <Link to="/courses" className="btn btn-primary btn-sm">
            Browse courses
          </Link>
        }
      />
    )
  }

  if (enrollment.progress < 100 && !isAdmin) {
    return (
      <div className="mx-auto max-w-lg py-6">
        <div className="card p-6 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
            <Lock className="size-7" />
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            Certificate locked
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Complete every lesson in “{course?.title}” to unlock your certificate.
          </p>

          <div className="mt-5 flex items-center gap-3">
            <ProgressBar value={enrollment.progress} className="flex-1" />
            <span className="text-sm font-bold text-brand-600 dark:text-brand-400">
              {enrollment.progress}%
            </span>
          </div>

          <Button className="mt-5 w-full" as={Link} to={`/learn/${courseId}`}>
            Continue learning
          </Button>
        </div>
      </div>
    )
  }

  if (!certificate) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <Loader2 className="mx-auto size-8 animate-spin text-brand-600" />
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Preparing your certificate…
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/my-classes?tab=certificates"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          My certificates
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
          <BadgeCheck className="size-3.5" />
          Verified certificate
        </span>
      </div>

      <div className="mx-auto max-w-4xl">
        {/* Certificate artwork */}
        <div
          ref={certificateRef}
          className="relative aspect-[297/210] w-full overflow-hidden rounded-2xl bg-white p-4 text-slate-900 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)] sm:p-7"
        >
          <div className="absolute inset-2 rounded-xl border border-brand-200" />
          <div className="absolute inset-3 rounded-lg border-2 border-brand-600/15" />
          <div className="absolute -top-16 -right-16 size-44 rounded-full bg-brand-50 sm:size-56" />
          <div className="absolute -bottom-20 -left-16 size-48 rounded-full bg-brand-50/80 sm:size-64" />
          <div className="absolute top-6 right-8 hidden items-center gap-1 text-[8px] font-bold tracking-[0.2em] text-brand-600/60 uppercase sm:flex">
            <ShieldCheck className="size-3" />
            Verifiable
          </div>

          <div className="relative flex h-full flex-col px-1 py-0.5 sm:px-5 sm:py-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white sm:size-10 sm:rounded-xl">
                  <GraduationCap className="size-4 sm:size-5" />
                </span>
                <div>
                  <p className="text-xs leading-none font-extrabold sm:text-base">
                    EduKita
                  </p>
                  <p className="mt-0.5 text-[5px] font-semibold tracking-[0.18em] text-slate-400 uppercase sm:text-[7px]">
                    Better Learning, Better Life
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[5px] font-bold tracking-[0.16em] text-slate-400 uppercase sm:text-[7px]">
                  Certificate ID
                </p>
                <p className="mt-0.5 font-mono text-[6px] font-bold sm:text-[9px]">
                  {certificate.certificate_no}
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-brand-300 sm:w-14" />
                <Award className="size-4 text-amber-500 sm:size-6" />
                <span className="h-px w-6 bg-brand-300 sm:w-14" />
              </div>

              <p className="mt-1.5 text-[6px] font-bold tracking-[0.28em] text-brand-600 uppercase sm:mt-2 sm:text-[10px]">
                Certificate of Completion
              </p>
              <p className="mt-2 text-[6px] text-slate-500 sm:mt-3 sm:text-[10px]">
                This is to certify that
              </p>
              <p
                className="mt-1 line-clamp-2 max-w-full px-2 text-lg leading-tight font-extrabold text-slate-900 sm:mt-2 sm:text-3xl"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                {studentName}
              </p>
              <p className="mt-1.5 text-[6px] text-slate-500 sm:mt-2 sm:text-[10px]">
                has successfully completed the course
              </p>
              <p className="mt-0.5 line-clamp-2 max-w-full px-2 text-[9px] font-bold text-brand-700 sm:mt-1 sm:text-base">
                {course?.title}
              </p>
              <p className="mt-1 text-[5px] text-slate-400 sm:mt-2 sm:text-[9px]">
                Issued on {formatDate(certificate.issued_at)} ·{' '}
                {formatDuration(course?.duration_minutes)} of learning
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-end justify-between gap-2">
              <div className="text-center">
                <p
                  className="text-[7px] text-slate-700 italic sm:text-xs"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  {course?.instructor?.name || 'EduKita Instructor'}
                </p>
                <div className="mx-auto mt-0.5 h-px w-14 bg-slate-300 sm:mt-1 sm:w-24" />
                <p className="mt-0.5 text-[4px] font-semibold tracking-wider text-slate-400 uppercase sm:mt-1 sm:text-[7px]">
                  Instructor
                </p>
              </div>

              <div className="flex flex-col items-center">
                <div className="rounded-md bg-white p-0.5 shadow-sm ring-1 ring-slate-100 sm:p-1">
                  <QRCodeCanvas value={verifyUrl} size={52} />
                </div>
                <p className="mt-0.5 text-[4px] text-slate-400 sm:text-[7px]">
                  Scan to verify
                </p>
              </div>

              <div className="text-center">
                <p
                  className="text-[7px] text-slate-700 italic sm:text-xs"
                  style={{ fontFamily: 'Georgia, serif' }}
                >
                  EduKita
                </p>
                <div className="mx-auto mt-0.5 h-px w-14 bg-slate-300 sm:mt-1 sm:w-24" />
                <p className="mt-0.5 text-[4px] font-semibold tracking-wider text-slate-400 uppercase sm:mt-1 sm:text-[7px]">
                  Program Director
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Button onClick={downloadPng} disabled={Boolean(busy)}>
            {busy === 'png' ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            Download PNG
          </Button>
          <Button variant="outline" onClick={downloadPdf} disabled={Boolean(busy)}>
            {busy === 'pdf' ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FileText className="size-4" />
            )}
            Download PDF
          </Button>
          <Button variant="outline" onClick={share}>
            <Share2 className="size-4" />
            Share
          </Button>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <p className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
            <ShieldCheck className="size-4 text-emerald-500" />
            This certificate can be verified publicly
          </p>
          <p className="mt-1.5 leading-relaxed">
            Anyone can confirm its authenticity at{' '}
            <Link
              to={`/verify/${certificate.certificate_no}`}
              className="font-mono font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              /verify/{certificate.certificate_no}
            </Link>
            . The QR code on the certificate links directly to the verification page.
          </p>
        </div>
      </div>
    </div>
  )
}
