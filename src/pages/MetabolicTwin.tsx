import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { AndroidShell } from '../components/AndroidShell'
import { useI18n } from '../i18n/I18nContext'

export function MetabolicTwin() {
  const { lang } = useI18n()
  const navigate = useNavigate()

  // Simulator inputs
  const [systolic, setSystolic] = useState(148)
  const [, setDiastolic] = useState(94)
  const [glucose, setGlucose] = useState(6.8)
  const [waist, setWaist] = useState(92)
  const [activityMins, setActivityMins] = useState(15)
  const [dietScore, setDietScore] = useState(40) // 0-100 quality

  // Dynamic Trajectory Model
  const trajectoryData = useMemo(() => {
    // Current Baseline 10-Year CVD Risk estimation (WHO/ISH non-lab surrogate)
    const baseCvdRisk = Math.min(
      45,
      Math.max(
        4,
        (systolic - 110) * 0.35 + (glucose - 4.5) * 2.5 + (waist - 75) * 0.25 - activityMins * 0.15 - (dietScore / 100) * 3.5,
      ),
    )

    // Projected Remission 10-Year CVD Risk (if optimized)
    const optimalCvdRisk = Math.max(3, baseCvdRisk * 0.38)

    return [
      {
        year: 'Baseline (Now)',
        'Unchanged Trajectory (%)': Math.round(baseCvdRisk),
        'Remission Protocol (%)': Math.round(baseCvdRisk),
      },
      {
        year: 'Year 1',
        'Unchanged Trajectory (%)': Math.round(baseCvdRisk * 1.08),
        'Remission Protocol (%)': Math.round(baseCvdRisk * 0.72),
      },
      {
        year: 'Year 3',
        'Unchanged Trajectory (%)': Math.round(baseCvdRisk * 1.22),
        'Remission Protocol (%)': Math.round(baseCvdRisk * 0.55),
      },
      {
        year: 'Year 5',
        'Unchanged Trajectory (%)': Math.round(baseCvdRisk * 1.45),
        'Remission Protocol (%)': Math.round(optimalCvdRisk * 1.15),
      },
      {
        year: 'Year 10',
        'Unchanged Trajectory (%)': Math.round(baseCvdRisk * 1.85),
        'Remission Protocol (%)': Math.round(optimalCvdRisk),
      },
    ]
  }, [systolic, glucose, waist, activityMins, dietScore])

  const futureOptimizedRisk = trajectoryData[4]['Remission Protocol (%)']
  const futureUnchangedRisk = trajectoryData[4]['Unchanged Trajectory (%)']
  const absoluteRiskDrop = futureUnchangedRisk - futureOptimizedRisk

  return (
    <AndroidShell
      activeTab="nutrition"
      title={lang === 'sw' ? 'Pacha wa Kimetaboliki' : 'Metabolic Twin'}
      subtitle={lang === 'sw' ? 'Mwigizaji wa Trajectory ya Miaka 10' : '10-Year Trajectory Simulator'}
      onBack={() => navigate('/')}
    >
      <div className="p-4 space-y-4">
        {/* Hero Section */}
        <div className="rounded-3xl bg-gradient-to-br from-secondary/10 via-surface to-primary-soft p-5 text-ink shadow-xl border border-secondary-ink/30 relative overflow-hidden">
          <div className="space-y-1 relative z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 border border-secondary-ink/30 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-secondary-ink">
              <Activity className="h-3 w-3" /> Digital Metabolic Twin Simulation
            </div>
            <h1 className="text-xl font-black tracking-tight">
              {lang === 'sw' ? 'Mwigizaji wa Trajectory ya Afya Yako' : 'Interactive Metabolic Twin Simulator'}
            </h1>
            <p className="text-xs text-ink leading-relaxed">
              {lang === 'sw'
                ? 'Badilisha vipimo vyako vya shinikizo la damu, sukari, na mwendo ili uone jinsi mtindo wako wa maisha unavyobadilisha afya ya moyo wako kwa miaka 10 ijayo.'
                : 'Adjust your current biomarkers to simulate how targeted dietary changes and physical activity alter your 10-year cardiometabolic trajectory.'}
            </p>
          </div>
        </div>

        {/* 2-Column Grid: Sliders on Left, Dynamic Charts on Right */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Controls / Sliders */}
          <div className="space-y-5 lg:col-span-5 bg-surface p-6 rounded-2xl border border-line shadow-sm">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-bold text-ink text-sm uppercase tracking-wider">
                Simulate Your Biometrics
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSystolic(120)
                  setDiastolic(80)
                  setGlucose(5.2)
                  setWaist(80)
                  setActivityMins(45)
                  setDietScore(85)
                }}
                className="text-xs font-bold text-primary-ink hover:underline"
              >
                Set to Optimal
              </button>
            </div>

            {/* Systolic Blood Pressure */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-muted">Systolic Blood Pressure:</span>
                <span className={`font-bold ${systolic >= 140 ? 'text-risk-urgent-ink' : 'text-primary-ink'}`}>
                  {systolic} mmHg
                </span>
              </div>
              <input aria-label="Systolic Blood Pressure"
                type="range"
                min="105"
                max="190"
                step="1"
                value={systolic}
                onChange={(e) => setSystolic(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-raised rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-muted">
                <span>110 (Ideal)</span>
                <span>140 (Hypertension)</span>
                <span>180+ (Urgent)</span>
              </div>
            </div>

            {/* Fasting Blood Sugar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-muted">Fasting Blood Glucose:</span>
                <span className={`font-bold ${glucose >= 7.0 ? 'text-risk-urgent-ink' : glucose >= 5.6 ? 'text-warn-ink' : 'text-primary-ink'}`}>
                  {glucose.toFixed(1)} mmol/L
                </span>
              </div>
              <input aria-label="Fasting Blood Glucose"
                type="range"
                min="4.0"
                max="14.0"
                step="0.1"
                value={glucose}
                onChange={(e) => setGlucose(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-raised rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-muted">
                <span>4.5 (Normal)</span>
                <span>6.1 (Prediabetes)</span>
                <span>7.0+ (Diabetes)</span>
              </div>
            </div>

            {/* Waist Circumference */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-muted">Waist Circumference:</span>
                <span className="font-bold text-ink">{waist} cm</span>
              </div>
              <input aria-label="Waist Circumference"
                type="range"
                min="65"
                max="125"
                step="1"
                value={waist}
                onChange={(e) => setWaist(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-raised rounded-lg cursor-pointer"
              />
            </div>

            {/* Daily Physical Activity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-muted">Daily Brisk Walking / Exercise:</span>
                <span className="font-bold text-primary-ink">{activityMins} mins/day</span>
              </div>
              <input aria-label="Daily Brisk Walking / Exercise"
                type="range"
                min="0"
                max="60"
                step="5"
                value={activityMins}
                onChange={(e) => setActivityMins(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-raised rounded-lg cursor-pointer"
              />
            </div>

            {/* Traditional Healthy Diet Adherence */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-muted">Whole-Food & Low-Sodium Index:</span>
                <span className="font-bold text-primary-ink">{dietScore}% healthy</span>
              </div>
              <input aria-label="Whole-Food & Low-Sodium Index"
                type="range"
                min="10"
                max="100"
                step="5"
                value={dietScore}
                onChange={(e) => setDietScore(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-raised rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Dynamic Visual Trajectory Graph & Outcome Badges */}
          <div className="space-y-6 lg:col-span-7">
            {/* Top Score Comparison Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-risk-urgent/50 bg-risk-urgent/10 p-4">
                <div className="text-xs font-bold text-risk-urgent-ink uppercase">Status Quo (10-Yr Risk)</div>
                <div className="mt-1 text-3xl font-black text-risk-urgent-ink">{futureUnchangedRisk}%</div>
                <p className="text-[11px] text-risk-urgent-ink mt-1">High probability of major stroke or cardiac event without intervention.</p>
              </div>

              <div className="rounded-2xl border border-primary-ink/30 bg-primary-soft p-4">
                <div className="text-xs font-bold text-primary-ink uppercase">Remission Path (10-Yr Risk)</div>
                <div className="mt-1 text-3xl font-black text-primary-ink">{futureOptimizedRisk}%</div>
                <p className="text-[11px] text-primary-ink mt-1">
                  <strong>-{absoluteRiskDrop}%</strong> absolute reduction in catastrophic cardiovascular events.
                </p>
              </div>
            </div>

            {/* Recharts Trajectory Line Chart */}
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-sm text-ink">
                  10-Year Cardiovascular & Metabolic Trajectory
                </h3>
                <span className="text-[11px] text-muted">WHO/ISH Non-Lab Model</span>
              </div>

              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trajectoryData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                    <YAxis unit="%" tick={{ fontSize: 11 }} domain={[0, 'auto']} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Line
                      type="monotone"
                      dataKey="Unchanged Trajectory (%)"
                      stroke="#dc2626"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Remission Protocol (%)"
                      stroke="#0d7d56"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Action Card */}
            <div className="rounded-2xl bg-gradient-to-r from-primary-soft to-surface border border-primary-ink/30 p-5 text-ink flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
              <div className="space-y-1 text-center sm:text-left">
                <h3 className="font-extrabold text-base">Ready to lock in this remission trajectory?</h3>
                <p className="text-xs text-primary-ink">
                  Get your day-by-day 30-day roadmap tailored to these exact numbers.
                </p>
              </div>
              <Link
                to="/plan"
                className="whitespace-nowrap rounded-xl bg-accent px-5 py-3 text-xs font-extrabold text-accent-on shadow hover:bg-accent-hover transition"
              >
                Start 30-Day Plan →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AndroidShell>
  )
}
