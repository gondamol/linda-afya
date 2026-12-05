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
    iconColor: 'text-primary-ink',
    iconBg: 'bg-primary-soft border-primary-ink/30',
    titleEn: 'Screen Risk in 3 Minutes',
    titleSw: 'Pima Hatari Ndani ya Dakika 3',
    descEn: 'A short check of diabetes, blood pressure and heart risk, based on FINDRISC and the WHO/ISH risk charts. It works without internet once the app has loaded.',
    descSw: 'Kipimo kifupi cha hatari ya kisukari, shinikizo la damu na moyo, kwa kutumia FINDRISC na chati za hatari za WHO/ISH. Kinafanya kazi bila intaneti baada ya programu kufunguka mara ya kwanza.',
    badgeEn: 'Works offline',
    badgeSw: 'Bila intaneti',
  },
  {
    id: 'doctor',
    icon: Bot,
    iconColor: 'text-primary-ink',
    iconBg: 'bg-primary-soft border-primary-ink/30',
    titleEn: 'A personal health coach',
    titleSw: 'Kocha wako wa afya',
    descEn: 'Health information, not a diagnosis, in English and Kiswahili, with feedback on Kenyan meals such as ugali, sukuma and githeri. It tells you when to seek care.',
    descSw: 'Taarifa za afya, si utambuzi, kwa Kiswahili na Kiingereza, pamoja na maoni kuhusu vyakula vya Kenya kama ugali, sukuma na githeri. Inakuambia wakati wa kutafuta huduma.',
    badgeEn: 'Health information',
    badgeSw: 'Taarifa za afya',
  },
  {
    id: 'track',
    icon: TrendingUp,
    iconColor: 'text-secondary-ink',
    iconBg: 'bg-secondary/10 border-secondary-ink/30',
    titleEn: 'See how habits shape risk',
    titleSw: 'Ona jinsi tabia zinavyoathiri hatari',
    descEn: 'See an illustrative picture of how habits shape risk, follow a 30-day lifestyle plan, and track your readings over time.',
    descSw: 'Tazama picha ya mfano ya jinsi tabia zinavyoathiri hatari, fuata mpango wa mtindo wa maisha wa siku 30, na fuatilia vipimo vyako.',
    badgeEn: 'Track your readings',
    badgeSw: 'Fuatilia vipimo vyako',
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
    <div className="min-h-screen bg-canvas text-white flex justify-center selection:bg-primary selection:text-white">
      <div className="w-full max-w-md min-h-screen flex flex-col justify-between p-5 border-x border-line shadow-2xl relative overflow-hidden bg-gradient-to-b from-surface via-canvas to-canvas">
        
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-primary-soft rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-1/3 left-0 w-64 h-64 bg-primary-soft rounded-full blur-3xl pointer-events-none -ml-24" />

        {/* Top Header: Brand Logo & Language Toggle */}
        <header className="relative z-10 flex items-center justify-between pt-2">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-primary to-primary-hover flex items-center justify-center text-white shadow-lg shadow-black/10 border border-primary-ink/30">
              <Heart className="h-5 w-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg tracking-tight text-ink">
                  {BRAND.name.split(' ')[0]} <span className="text-primary-ink">{BRAND.name.split(' ').slice(1).join(' ')}</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-primary-soft text-primary-ink border border-primary-ink/30">
                  Kenya
                </span>
              </div>
              <p className="text-[11px] text-muted font-medium">
                {lang === 'sw' ? 'Mlinzi wa Afya ya Moyo & Kisukari' : 'Cardiometabolic Companion'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}
            className="min-h-[44px] shrink-0 whitespace-nowrap px-3.5 rounded-xl bg-surface/90 hover:bg-raised border border-line text-xs font-bold text-ink flex items-center gap-1.5 active:scale-95 transition shadow-sm"
          >
            <span className="text-primary-ink">{lang === 'sw' ? 'Kiswahili' : 'English'}</span>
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
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-surface/90 border border-line text-ink">
                  <Sparkles className="h-3 w-3 text-primary-ink" />
                  {lang === 'sw' ? slide.badgeSw : slide.badgeEn}
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-2 pt-2">
                <h1 className="text-2xl font-black text-ink tracking-tight leading-tight">
                  {lang === 'sw' ? slide.titleSw : slide.titleEn}
                </h1>
                <p className="text-sm text-ink leading-relaxed font-normal">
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
                    currentSlide === idx ? 'w-7 bg-primary' : 'w-2 bg-line hover:bg-control'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="h-9 w-9 rounded-xl bg-surface border border-line flex items-center justify-center text-muted hover:text-ink active:scale-95 transition"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="h-9 w-9 rounded-xl bg-surface border border-line flex items-center justify-center text-muted hover:text-ink active:scale-95 transition"
                aria-label="Next slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Call to Actions */}
        <div className="relative z-10 space-y-3 pt-4 border-t border-line">
          
          {/* Primary CTA: Create Free Account */}
          <button
            type="button"
            onClick={() => navigate('/screen/account')}
            className="w-full min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-primary to-primary-hover hover:from-primary hover:to-primary-hover text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-black/10 active:scale-[0.98] transition"
          >
            <UserPlus className="h-4 w-4" />
            <span>{lang === 'sw' ? 'Fungua Akaunti ya Bure' : 'Create Free Account'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {/* Secondary CTA: Quick Self-Test without Account */}
          <button
            type="button"
            onClick={() => navigate('/screen/new')}
            className="w-full min-h-[50px] px-5 rounded-2xl bg-surface hover:bg-raised text-ink font-bold text-sm border border-line flex items-center justify-center gap-2 active:scale-[0.98] transition"
          >
            <Activity className="h-4 w-4 text-primary-ink" />
            <span>{lang === 'sw' ? 'Pima Haraka (Bila Akaunti)' : 'Quick Self-Test (No Account)'}</span>
          </button>

          {/* Micro Assurance & CHP Link */}
          <div className="pt-2 flex flex-col items-center gap-2 text-center">
            <div className="flex items-center gap-1.5 text-[11px] text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-primary-ink" />
              <span>{lang === 'sw' ? 'Data zako zimehifadhiwa salama kwenye simu' : 'Your results stay on this phone'}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-xs text-secondary-ink hover:text-secondary-ink hover:underline flex items-center gap-1 py-1 font-medium active:scale-95 transition"
            >
              <Users className="h-3.5 w-3.5" />
              <span>{lang === 'sw' ? 'Je, wewe ni Mhudumu wa Afya (CHP)? Ingia hapa' : "I'm a Community Health Worker (CHP) →"}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/about')}
              className="text-xs text-muted hover:text-ink hover:underline py-1 font-medium"
            >
              {lang === 'sw' ? 'Kuhusu mpango huu · Washirika na wafadhili' : 'About the programme · Partners and funders'}
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
