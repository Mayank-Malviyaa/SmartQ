import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Menu,
  X,
  ArrowRight,
  QrCode,
  Ticket,
  Radio,
  Clock,
  Bell,
  ShieldAlert,
  LayoutDashboard,
  BarChart3,
  Bot,
  FileCheck2,
  Award,
  FolderUp,
  PenTool,
  Building2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Users,
  ShieldCheck,
  Mail,
  GraduationCap,
  HeartPulse,
  Landmark,
  Briefcase,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { subscribeToCampusSettings } from '../services/queueService'
import { Alert, Button, Input, ThemeToggle } from '../components/ui'
import TypewriterText from '../components/ui/TypewriterText'
import { validateEmail } from '../utils/validators'

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Our Services', href: '#services' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Contact', href: '#contact' },
]

const SERVICES = [
  {
    icon: FileCheck2,
    title: 'Exam Form Verification',
    desc: 'Verify examination forms, hall ticket eligibility, and semester clearances digitally.',
  },
  {
    icon: Award,
    title: 'Scholarship Verification',
    desc: 'Submit scholarship applications and track document approval without hallway queues.',
  },
  {
    icon: FolderUp,
    title: 'Document Submission',
    desc: 'Streamlined counter scheduling for bonafide certificates, transcripts, and ID cards.',
  },
  {
    icon: PenTool,
    title: 'Signature Approval',
    desc: 'Organized routing for departmental, dean, and administrative signature approvals.',
  },
  {
    icon: Building2,
    title: 'Administrative Services',
    desc: 'General student desk inquiries, fee clearances, and campus record updates.',
  },
]

const STEPS = [
  {
    step: 'STEP 1',
    icon: QrCode,
    title: 'Scan the QR Code',
    desc: 'Scan the department or counter QR code posted on campus, or open SmartQ from your browser.',
  },
  {
    step: 'STEP 2',
    icon: Ticket,
    title: 'Join the Digital Queue',
    desc: 'Select your verification service and counter to receive a unique sequential token.',
  },
  {
    step: 'STEP 3',
    icon: Radio,
    title: 'Track Your Token',
    desc: 'Monitor live queue position, students ahead, and estimated wait time in real time.',
  },
  {
    step: 'STEP 4',
    icon: CheckCircle2,
    title: 'Visit the Counter When Your Turn Arrives',
    desc: 'Receive an alert when your token is called and complete your verification smoothly.',
  },
]

const FEATURES = [
  {
    icon: Ticket,
    title: 'Digital Token Generation',
    desc: 'Atomic, duplicate-free token numbering with automatic daily resets.',
  },
  {
    icon: Radio,
    title: 'Real-Time Queue Tracking',
    desc: 'Live updates powered by Cloud Firestore listeners with zero page refreshes.',
  },
  {
    icon: Clock,
    title: 'Estimated Waiting Time',
    desc: 'Dynamic wait estimates based on queue length and counter service speed.',
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    desc: 'In-app alerts and opt-in browser notifications when your turn approaches.',
  },
  {
    icon: ShieldAlert,
    title: 'Priority Queue Management',
    desc: 'Audited priority handling for medical, accessibility, or approved exceptions.',
  },
  {
    icon: LayoutDashboard,
    title: 'Staff Dashboard',
    desc: 'Dedicated counter console to call, complete, skip, or recall tokens cleanly.',
  },
  {
    icon: BarChart3,
    title: 'Admin Analytics',
    desc: 'Department, counter, staff, and daily/weekly/monthly CSV reporting tools.',
  },
  {
    icon: Bot,
    title: 'SmartQ Assistant Chatbot',
    desc: 'Instant guidance and live personal token lookup right inside the portal.',
  },
]

const BENEFITS = [
  'Less physical crowding in campus corridors and administrative blocks',
  'Better queue transparency with live token status for every student',
  'Improved student experience without standing in uncertain lines',
  'Efficient staff operations with first-come-first-served counter controls',
  'Organized verification workflows across multiple departments and counters',
  'Real-time information accessible from any desktop or mobile browser',
]

const SOLUTIONS = [
  {
    icon: GraduationCap,
    title: 'Colleges & Universities',
    desc: 'Streamline exam forms, scholarships, bonafide certificates, and registrar desks.',
  },
  {
    icon: HeartPulse,
    title: 'Hospitals & Clinics',
    desc: 'Organize OPD check-ins, lab sample counters, and priority patient routing.',
  },
  {
    icon: Landmark,
    title: 'Banks & Financial Desks',
    desc: 'Manage teller queues, KYC verification, and loan consultation counters.',
  },
  {
    icon: Briefcase,
    title: 'Service Organizations',
    desc: 'Any multi-counter office needing QR check-in, live tracking, and audit logs.',
  },
]

export default function LandingPage() {
  const { currentUser, role } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [campusSettings, setCampusSettings] = useState({})

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [contactErrors, setContactErrors] = useState({})
  const [contactNotice, setContactNotice] = useState('')

  useEffect(() => {
    return subscribeToCampusSettings(setCampusSettings)
  }, [])

  const dashboardPath =
    role === 'admin' ? '/admin' : role === 'staff' ? '/staff' : '/student'

  const handleContactSubmit = (e) => {
    e.preventDefault()
    setContactNotice('')
    const errs = {}
    if (!contactForm.name.trim()) errs.name = 'Name is required.'
    const emailErr = validateEmail(contactForm.email)
    if (emailErr) errs.email = emailErr
    if (!contactForm.subject.trim()) errs.subject = 'Subject is required.'
    if (!contactForm.message.trim() || contactForm.message.trim().length < 10) {
      errs.message = 'Please enter a message (at least 10 characters).'
    }

    setContactErrors(errs)
    if (Object.keys(errs).length > 0) return

    setContactNotice(
      campusSettings?.contactEmail
        ? `This contact form is not connected to an automated email server yet. Please email your campus administration directly at ${campusSettings.contactEmail}.`
        : 'This contact form is not connected to an automated email backend yet. Please reach out to your campus administration desk directly.'
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#051238] text-[#0F172A] dark:text-slate-100 transition-colors">
      {/* 1. Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#051238]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-[#1E3A8A]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#home" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0A2875] to-[#1A82F5] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              SQ
            </div>
            <div>
              <span className="font-extrabold text-lg text-[#051238] dark:text-white tracking-tight block leading-none">
                SmartQ Campus
              </span>
              <span className="text-[10px] font-medium text-[#64748B] dark:text-[#6BB3FA]">
                Less Waiting. More Doing.
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#64748B] dark:text-blue-100/80">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#1346D9] dark:hover:text-[#6BB3FA] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <ThemeToggle />
            {currentUser ? (
              <Link to={dashboardPath}>
                <Button size="sm">
                  Go to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="p-2 rounded-xl text-slate-700 dark:text-blue-100 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-[#1E3A8A]/50 bg-white dark:bg-[#051238] px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              {currentUser ? (
                <Link to={dashboardPath} className="w-full">
                  <Button fullWidth size="sm">
                    Go to Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" className="flex-1">
                    <Button fullWidth variant="outline" size="sm">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1">
                    <Button fullWidth size="sm">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 2. Hero Section (Live Animated Mesh Background + Typewriter + Gradient Highlight) */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#DBEAFE]/70 dark:from-[#051238] dark:via-[#0A193F] dark:to-[#0A2875] sq-animate-mesh pt-14 pb-20 lg:pt-20 lg:pb-28"
      >
        <div className="pointer-events-none absolute inset-0 sq-grid-pattern opacity-65" />
        <div className="sq-animate-glow pointer-events-none -top-24 -left-24 absolute w-96 h-96 rounded-full bg-[#6BB3FA]/30 blur-3xl" />
        <div className="sq-animate-glow pointer-events-none top-16 right-0 absolute w-96 h-96 rounded-full bg-[#1A82F5]/20 blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-6 space-y-6 sq-animate-fade-up">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/10 backdrop-blur-sm border border-[#6BB3FA]/50 text-[#0A2875] dark:text-[#6BB3FA] text-xs font-semibold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#1A82F5] dark:text-[#6BB3FA]" />
              Your Campus Queue, Simplified
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#051238] dark:text-white tracking-tight leading-[1.16]">
              Say{' '}
              <span className="inline-block px-3 py-0.5 rounded-2xl bg-gradient-to-r from-[#1346D9] to-[#1A82F5] text-white shadow-sm">
                Goodbye
              </span>{' '}
              to Long Queues. Experience
              <span className="block mt-2.5 h-11 sm:h-14">
                <TypewriterText />
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#64748B] dark:text-blue-100/80 leading-relaxed max-w-xl">
              SmartQ Campus transforms traditional college verification queues
              into a simple, transparent and digital experience. Join queues
              online, track your token in real time and spend less time waiting.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to={currentUser ? dashboardPath : '/register'}>
                <Button size="lg">
                  {currentUser ? 'Open My Dashboard' : 'Get Started'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg">
                  Explore Features
                </Button>
              </a>
            </div>
          </div>

          {/* Hero Visual Composition: SaaS Product Showcase (Sample Demonstration) */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl bg-gradient-to-br from-[#051238] via-[#0A2875] to-[#1346D9] p-6 sm:p-8 text-white shadow-2xl shadow-[#051238]/25 border border-[#6BB3FA]/25 overflow-hidden">
              <div className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#6BB3FA]/25 blur-2xl" />

              {/* Showcase Top Bar */}
              <div className="relative z-10 flex items-center justify-between pb-4 border-b border-white/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1A82F5] to-[#6BB3FA] flex items-center justify-center font-bold text-xs">
                    SQ
                  </div>
                  <div>
                    <span className="text-sm font-semibold block leading-none">
                      SmartQ Live Console
                    </span>
                    <span className="text-[11px] text-[#6BB3FA]">
                      Examination Cell • Counter 1
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-[#6BB3FA] border border-[#6BB3FA]/35">
                  Sample Demonstration
                </span>
              </div>

              {/* Sample Student Token Card */}
              <div className="sq-keep-light relative z-10 mt-5 rounded-2xl bg-white text-[#0F172A] p-5 shadow-lg">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Current Token
                    </span>
                    <p className="text-3xl font-extrabold text-[#051238] mt-0.5">
                      A052
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      WAITING
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EFF6FF] text-[#1346D9] border border-[#6BB3FA]/40">
                      Position #11
                    </span>
                  </div>
                </div>

                {/* Animated Queue Progress Visualization */}
                <div className="mt-4">
                  <div className="flex justify-between text-[11px] font-medium text-[#64748B] mb-1.5">
                    <span>Queue Progress (Sample)</span>
                    <span className="text-[#1346D9] font-semibold">
                      Now Serving: A041
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#1346D9] via-[#1A82F5] to-[#6BB3FA]" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
                  <div className="rounded-xl bg-[#F8FAFC] p-3">
                    <span className="text-[11px] text-[#64748B] block">
                      STUDENTS AHEAD
                    </span>
                    <span className="text-xl font-bold text-[#051238]">10</span>
                  </div>
                  <div className="rounded-xl bg-[#EFF6FF] p-3">
                    <span className="text-[11px] text-[#64748B] block">
                      ESTIMATED WAIT
                    </span>
                    <span className="text-xl font-bold text-[#1346D9]">
                      25 MIN
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Pipeline Strip + Floating Activity Card */}
              <div className="relative z-10 mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-xl bg-white/10 border border-white/15 py-2 px-2 backdrop-blur-xs">
                  <span className="text-[#6BB3FA] block font-semibold">
                    Waiting
                  </span>
                  <span className="text-white font-bold">A042 – A052</span>
                </div>
                <div className="rounded-xl bg-[#1A82F5]/30 border border-[#6BB3FA]/40 py-2 px-2 backdrop-blur-xs">
                  <span className="text-[#EFF6FF] block font-semibold">
                    Called
                  </span>
                  <span className="text-white font-bold">A041</span>
                </div>
                <div className="rounded-xl bg-emerald-500/20 border border-emerald-300/30 py-2 px-2 backdrop-blur-xs">
                  <span className="text-emerald-200 block font-semibold">
                    Completed
                  </span>
                  <span className="text-white font-bold">A001 – A040</span>
                </div>
              </div>

              {/* Floating Glass Pill */}
              <div className="sq-animate-float hidden sm:flex items-center gap-2.5 mt-4 rounded-xl bg-white/15 border border-white/25 backdrop-blur-md px-3.5 py-2 text-xs text-white">
                <QrCode className="w-4 h-4 text-[#6BB3FA] shrink-0" />
                <span>
                  QR Check-In → Instant Token → Real-Time Counter Call
                </span>
              </div>

              <p className="relative z-10 mt-3 text-[11px] text-blue-200/80 text-center">
                Sample UI demonstration — sign in to view live Firestore queue
                data.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Problem and Solution */}
      <section className="py-20 bg-white dark:bg-[#081538] border-t border-slate-100 dark:border-[#1E3A8A]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#051238] dark:text-white">
              Campus Administration Shouldn&apos;t Mean Waiting in Lines.
            </h2>
            <p className="mt-3 text-[#64748B] dark:text-blue-100/75">
              Replace crowded corridors and paper slips with a structured,
              transparent digital verification workflow.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-rose-200/80 dark:border-rose-500/30 bg-rose-50/40 dark:bg-rose-950/20 p-7">
              <h3 className="text-lg font-bold text-rose-950 dark:text-rose-200 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                Traditional Campus Challenges
              </h3>
              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                {[
                  'Long physical queues outside verification windows',
                  'Unnecessary crowding during exam and scholarship deadlines',
                  'Unclear waiting times leaving students guessing',
                  'Manual queue management prone to confusion',
                  'High administrative workload for counter staff',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#6BB3FA]/40 bg-[#EFF6FF]/60 dark:bg-[#0A2875]/40 p-7">
              <h3 className="text-lg font-bold text-[#051238] dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#1A82F5] dark:text-[#6BB3FA]" />
                The SmartQ Campus Solution
              </h3>
              <ul className="space-y-3 text-sm text-slate-700 dark:text-blue-100/90">
                {[
                  'Students join queues online or by scanning counter QR codes',
                  'Live token tracking eliminates hallway overcrowding',
                  'Clear estimated waiting times updated automatically',
                  'Atomic staff controls prevent duplicate or skipped turns',
                  'Real-time admin analytics and CSV reports simplify oversight',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Our Services */}
      <section id="services" className="py-20 bg-[#F8FAFC] dark:bg-[#051238] border-t border-slate-100 dark:border-[#1E3A8A]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1346D9] dark:text-[#6BB3FA]">
              Our Services
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#051238] dark:text-white">
              Built for Every Campus Verification Desk
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl bg-white dark:bg-[#0A193F] border border-slate-200/90 dark:border-[#1E3A8A]/50 p-6 shadow-2xs hover:shadow-md hover:border-[#6BB3FA] transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] dark:bg-[#1346D9]/30 text-[#1346D9] dark:text-[#6BB3FA] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{title}</h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-blue-100/75 leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How It Works */}
      <section id="how-it-works" className="py-20 bg-white dark:bg-[#081538] border-t border-slate-100 dark:border-[#1E3A8A]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1346D9] dark:text-[#6BB3FA]">
              How It Works
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#051238] dark:text-white">
              Four Simple Steps from Scan to Verification
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(({ step, icon: Icon, title, desc }) => (
              <div
                key={step}
                className="rounded-2xl border border-slate-200 dark:border-[#1E3A8A]/50 bg-[#F8FAFC] dark:bg-[#0A193F] p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-extrabold text-[#1346D9] dark:text-[#6BB3FA] tracking-wider">
                    {step}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0A2875] to-[#1A82F5] text-white flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{title}</h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-blue-100/75 leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Key Features */}
      <section id="features" className="py-20 bg-[#F8FAFC] dark:bg-[#051238] border-t border-slate-100 dark:border-[#1E3A8A]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1346D9] dark:text-[#6BB3FA]">
              Key Features
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#051238] dark:text-white">
              Complete Platform for Students, Staff & Admins
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl bg-white dark:bg-[#0A193F] border border-slate-200/90 dark:border-[#1E3A8A]/50 p-5 hover:border-[#6BB3FA] transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#051238] dark:bg-[#1346D9]/40 text-[#6BB3FA] flex items-center justify-center mb-3.5">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">{title}</h3>
                <p className="mt-1.5 text-xs text-[#64748B] dark:text-blue-100/75 leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Choose SmartQ */}
      <section className="py-20 bg-gradient-to-br from-[#051238] via-[#0A2875] to-[#1346D9] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Why Choose SmartQ
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold">
              Designed for Calm, Predictable Campus Operations
            </h2>
            <p className="mt-4 text-sm text-sky-100/85 leading-relaxed">
              Every role gets only the tools and data they need — backed by
              Firebase Authentication and strict Firestore security rules.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BENEFITS.map((benefit) => (
              <div
                key={benefit}
                className="rounded-2xl bg-white/10 border border-white/15 p-4 flex items-start gap-3"
              >
                <ShieldCheck className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
                <span className="text-sm text-sky-50 leading-relaxed">
                  {benefit}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7B. Multi-Sector Solutions */}
      <section className="py-20 bg-[#F8FAFC] dark:bg-[#051238] border-t border-slate-100 dark:border-[#1E3A8A]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1346D9] dark:text-[#6BB3FA]">
              Scalable SaaS Architecture
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#051238] dark:text-white">
              Solutions Beyond Campus
            </h2>
            <p className="mt-3 text-sm text-[#64748B] dark:text-blue-100/75">
              Built first for colleges, and designed to adapt cleanly to any
              high-footfall service environment.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SOLUTIONS.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl bg-white dark:bg-[#0A193F] border border-slate-200/90 dark:border-[#1E3A8A]/50 p-6 shadow-2xs hover:border-[#1A82F5] transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] dark:bg-[#1346D9]/30 text-[#1346D9] dark:text-[#6BB3FA] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{title}</h3>
                <p className="mt-2 text-xs text-[#64748B] dark:text-blue-100/75 leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. About Us */}
      <section id="about" className="py-20 bg-white dark:bg-[#081538] border-t border-slate-100 dark:border-[#1E3A8A]/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-[#1346D9]/30 text-[#1346D9] dark:text-[#6BB3FA] flex items-center justify-center mx-auto mb-4">
            <Users className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1346D9] dark:text-[#6BB3FA]">
            About SmartQ Campus
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#051238] dark:text-white">
            Modernizing Campus Administration
          </h2>
          <p className="mt-4 text-[#64748B] dark:text-blue-100/80 leading-relaxed">
            SmartQ Campus is a digital queue and verification management platform
            created to help colleges replace manual paper lines with structured,
            real-time token workflows. Our mission is to save students&apos; time
            while giving staff and administrators clear, auditable queue
            controls.
          </p>
        </div>
      </section>

      {/* 9. Contact Us */}
      <section id="contact" className="py-20 bg-[#F8FAFC] dark:bg-[#051238] border-t border-slate-200/80 dark:border-[#1E3A8A]/40">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1346D9] dark:text-[#6BB3FA]">
              Contact Us
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#051238] dark:text-white">
              Get in Touch with Administration
            </h2>
            {campusSettings?.contactEmail && (
              <p className="mt-2 text-sm text-[#64748B] dark:text-blue-100/80 inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#1A82F5] dark:text-[#6BB3FA]" />
                Configured Admin Email:{' '}
                <strong>{campusSettings.contactEmail}</strong>
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0A193F] border border-slate-200 dark:border-[#1E3A8A]/50 p-6 sm:p-8 shadow-xs">
            {contactNotice && (
              <Alert type="info" className="mb-5">
                {contactNotice}
              </Alert>
            )}
            <form onSubmit={handleContactSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="contact-name"
                  label="Name"
                  placeholder="Your full name"
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm((p) => ({ ...p, name: e.target.value }))
                  }
                  error={contactErrors.name}
                />
                <Input
                  id="contact-email"
                  label="Email"
                  type="email"
                  placeholder="you@college.edu"
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm((p) => ({ ...p, email: e.target.value }))
                  }
                  error={contactErrors.email}
                />
              </div>
              <Input
                id="contact-subject"
                label="Subject"
                placeholder="Verification or queue inquiry"
                value={contactForm.subject}
                onChange={(e) =>
                  setContactForm((p) => ({ ...p, subject: e.target.value }))
                }
                error={contactErrors.subject}
              />
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  placeholder="Write your message..."
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm((p) => ({ ...p, message: e.target.value }))
                  }
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    contactErrors.message
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
                  }`}
                />
                {contactErrors.message && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {contactErrors.message}
                  </p>
                )}
              </div>
              <Button type="submit" fullWidth>
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="bg-[#051238] text-blue-100/80 py-12 border-t border-[#0A2875]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center font-bold text-xs">
                SQ
              </div>
              <span className="font-bold text-base">SmartQ Campus</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-sky-200/75">
              Digital Queue and Verification Management System. Less Waiting.
              More Doing.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Our Services
            </h4>
            <ul className="space-y-2 text-xs">
              {SERVICES.map((s) => (
                <li key={s.title}>{s.title}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Contact & Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                {campusSettings?.contactEmail
                  ? `Email: ${campusSettings.contactEmail}`
                  : 'Contact your Campus Administration Desk'}
              </li>
              {campusSettings?.officeTimings && (
                <li>Hours: {campusSettings.officeTimings}</li>
              )}
              <li>
                <a href="#about" className="hover:text-white">
                  Privacy Policy & Terms
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-white/10 text-xs text-center text-sky-200/60">
          © {new Date().getFullYear()} SmartQ Campus. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
