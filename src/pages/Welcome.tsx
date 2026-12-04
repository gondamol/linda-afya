import { BRAND } from '../brand'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  Activity,
  ArrowRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'

interface Slide {
  id: string
  icon: typeof Activity
  iconColor: string
  iconBg: string
  titleEn: string
  titleSw: string
  descEn: string
  descSw: string
  badgeEn: string
  badgeSw: string
}

const SLIDES: Slide[] = [
  {
    id: 'screen',
    icon: Activity,
    iconColor: 'text-emerald-400',
    iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    titleEn: 'Screen Risk in 3 Minutes',
    titleSw: 'Pima Hatari Ndani ya Dakika 3',
    descEn: 'Validated WHO HEARTS & FINDRISC assessment for diabetes, blood pressure, and heart health. Works 100% offline with zero data bundles required.',
    descSw: 'Kipimo rasmi cha WHO & FINDRISC cha kisukari, shinikizo la damu, na moyo. Hufanya kazi bila intaneti au bando.',
    badgeEn: 'Offline & Instant',
    badgeSw: 'Bila Bando na Papo Hapo',
  },
  {
    id: 'doctor',
    icon: Bot,
    iconColor: 'text-teal-400',
    iconBg: 'bg-teal-500/10 border-teal-500/20',
    titleEn: 'A personal health coach',
    titleSw: 'Kocha wako wa afya',
    descEn: 'Health information, not a diagnosis, in English and Kiswahili, meal glycemic feedback on Kenyan staples (Ugali, Sukuma, Githeri), and instant triage.',
    descSw: 'Pata ushauri wa kitaalamu kwa Kiswahili na Kiingereza, uchambuzi wa vyakula vya kienyeji, na mwongozo wa haraka wa afya.',
    badgeEn: '24/7 Health Coach',
    badgeSw: 'Mwongozo wa Saa 24/7',
  },
  {
    id: 'track',
    icon: TrendingUp,
    iconColor: 'text-indigo-400',
    iconBg: 'bg-indigo-500/10 border-indigo-500/20',
    titleEn: 'Metabolic Digital Twin & 30-Day Plan',
    titleSw: 'Pacha wa Kimetaboliki na Mpango wa Siku 30',
    descEn: 'Simulate your 10-year risk trajectory, discover diabetes remission protocols, and securely track your longitudinal progress over time.',
    descSw: 'Tazama jinsi afya yako itakavyokuwa katika miaka 10, fuata mpango wa kubadili mlo, na fuatilia maendeleo yako salama.',
    badgeEn: 'Lifelong Tracking',
    badgeSw: 'Ufuatiliaji wa Muda Mrefu',
  },
]

export function Welcome() {
  const { lang, setLang } = useI18n()
  const navigate = useNavigate()
  const [currentSlide, setCurrentSlide] = useState(0)

  const slide = SLIDES[currentSlide]
  const IconComponent = slide.icon

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length)
  }

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex justify-center selection:bg-emerald-500 selection:text-slate-950">
      <div className="w-full max-w-md min-h-screen flex flex-col justify-between p-5 border-x border-slate-800 shadow-2xl relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-1/3 left-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -ml-24" />

        {/* Top Header: Brand Logo & Language Toggle */}
        <header className="relative z-10 flex items-center justify-between pt-2">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-950/60 border border-emerald-400/20">
              <Heart className="h-5 w-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg tracking-tight text-white">
                  {BRAND.name.split(' ')[0]} <span className="text-emerald-400">{BRAND.name.split(' ').slice(1).join(' ')}</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-950/90 text-emerald-400 border border-emerald-700/60">
                  Kenya
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                {lang === 'sw' ? 'Mlinzi wa Afya ya Moyo & Kisukari' : 'Cardiometabolic Companion'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}
            className="min-h-[44px] px-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-200 flex items-center gap-1.5 active:scale-95 transition shadow-sm"
            aria-label="Toggle language"
          >
            <span className="text-[10px] text-slate-400">Lugha:</span>
            <span className="text-emerald-400">{lang === 'sw' ? 'SW (Kiswahili)' : 'EN (English)'}</span>
          </button>
        </header>

        {/* Hero Carousel Section */}
        <div className="relative z-10 my-auto py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="space-y-4"
            >
              {/* Feature Icon Card */}
              <div className="flex items-center justify-between">
                <div className={`h-16 w-16 rounded-3xl ${slide.iconBg} border flex items-center justify-center ${slide.iconColor} shadow-inner`}>
                  <IconComponent className="h-8 w-8" />
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/90 border border-slate-800 text-slate-300">
                  <Sparkles className="h-3 w-3 text-emerald-400" />
                  {lang === 'sw' ? slide.badgeSw : slide.badgeEn}
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-2 pt-2">
                <h1 className="text-2xl font-black text-white tracking-tight leading-tight">
                  {lang === 'sw' ? slide.titleSw : slide.titleEn}
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed font-normal">
                  {lang === 'sw' ? slide.descSw : slide.descEn}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Carousel Navigation Dots & Prev/Next */}
          <div className="flex items-center justify-between pt-6">
            <div className="flex items-center gap-1.5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentSlide === idx ? 'w-7 bg-emerald-400' : 'w-2 bg-slate-700 hover:bg-slate-600'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="h-9 w-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white active:scale-95 transition"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="h-9 w-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white active:scale-95 transition"
                aria-label="Next slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Call to Actions */}
        <div className="relative z-10 space-y-3 pt-4 border-t border-slate-800/80">
          
          {/* Primary CTA: Create Free Account */}
          <button
            type="button"
            onClick={() => navigate('/screen/account')}
            className="w-full min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/80 active:scale-[0.98] transition"
          >
            <UserPlus className="h-4 w-4" />
            <span>{lang === 'sw' ? 'Fungua Akaunti ya Bure' : 'Create Free Account'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {/* Secondary CTA: Quick Self-Test without Account */}
          <button
            type="button"
            onClick={() => navigate('/screen/new')}
            className="w-full min-h-[50px] px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm border border-slate-700/90 flex items-center justify-center gap-2 active:scale-[0.98] transition"
          >
            <Activity className="h-4 w-4 text-emerald-400" />
            <span>{lang === 'sw' ? 'Pima Haraka (Bila Akaunti)' : 'Quick Self-Test (No Account)'}</span>
          </button>

          {/* Micro Assurance & CHP Link */}
          <div className="pt-2 flex flex-col items-center gap-2 text-center">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>{lang === 'sw' ? 'Data zako zimehifadhiwa salama kwenye simu' : 'Offline-first • Private & Secure • Free for Kenya'}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-xs text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-1 py-1 font-medium active:scale-95 transition"
            >
              <Users className="h-3.5 w-3.5" />
              <span>{lang === 'sw' ? 'Je, wewe ni Mhudumu wa Afya (CHP)? Ingia hapa' : "I'm a Community Health Worker (CHP) →"}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/about')}
              className="text-xs text-slate-400 hover:text-slate-200 hover:underline py-1 font-medium"
            >
              {lang === 'sw' ? 'Kuhusu mpango huu · Washirika na wafadhili' : 'About the programme · Partners and funders'}
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
