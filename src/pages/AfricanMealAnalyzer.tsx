import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Sparkles,
  Utensils,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { useI18n } from '../i18n/I18nContext'
import type { MealAnalysisResult } from '../types/navigator'

const PRESET_MEALS = [
  {
    name: 'Ugali with Fried Beef & Sukuma Wiki',
    description: 'White maize flour ugali, deep-fried beef chunks, and fried collard greens with cooking fat.',
    category: 'Dinner',
  },
  {
    name: 'Chapati (2 pcs) with Yellow Beans (Madondo)',
    description: 'Refined white wheat flour layered flatbread with coconut bean stew and onions.',
    category: 'Lunch',
  },
  {
    name: 'Mandazi (2 pcs) with Sweet Spiced Milk Tea',
    description: 'Fried leavened dough pastries with cow milk tea sweetened with 3 spoons of sugar.',
    category: 'Breakfast',
  },
  {
    name: 'Githeri (Boiled Maize & Beans) with Avocado',
    description: 'Mixed boiled yellow corn and kidney beans stewed with tomatoes, onions, and ripe avocado.',
    category: 'Lunch',
  },
  {
    name: 'Mukimo (Mashed Potatoes, Greens, Corn) & Beef Stew',
    description: 'Mashed potatoes with pumpkin leaves (kahurura) and boiled maize with tomato beef gravy.',
    category: 'Dinner',
  },
  {
    name: 'Fresh Lake Victoria Tilapia with Steamed Greens & Brown Ugali',
    description: 'Pan-seared whole tilapia with indigenous managu greens and whole sorghum/millet ugali.',
    category: 'Healthy Benchmark',
  },
]

export function AfricanMealAnalyzer() {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const [mealText, setMealText] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<MealAnalysisResult | null>(null)

  const handleAnalyze = async (textToAnalyze?: string) => {
    const query = (textToAnalyze || mealText).trim()
    if (!query || isAnalyzing) return

    setIsAnalyzing(true)
    try {
      const res = await fetch('/api/gemini/meal-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealDescription: query, lang }),
      })
      const data = await res.json()
      if (data.ok) {
        setAnalysis(data)
      }
    } catch (err) {
      console.error('Failed to analyze meal:', err)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <AndroidShell
      activeTab="nutrition"
      title={lang === 'sw' ? 'Mchambuzi wa Chakula' : 'African Meal Analyzer'}
      subtitle={lang === 'sw' ? 'Wanga na Vyakula vya Kienyeji' : 'East African Glycemic Engine'}
      onBack={() => navigate('/')}
    >
      <div className="p-4 space-y-4">
        {/* Header Hero */}
        <div className="rounded-3xl bg-gradient-to-br from-amber-950 via-slate-900 to-orange-950 p-5 text-white shadow-xl border border-amber-800/40 relative overflow-hidden">
          <div className="space-y-1 relative z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3 w-3" /> AI African Nutrition Engine
            </div>
            <h1 className="text-xl font-black tracking-tight">
              {lang === 'sw' ? 'Mchambuzi wa Lishe na Vyakula vya Kiafrika' : 'African Meal & Glycemic Analyzer'}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === 'sw'
                ? 'Gundua jinsi vyakula kama Ugali, Chapati, Sukuma wiki, na Githeri vinavyoathiri sukari na shinikizo lako la damu, na upate mbadala bora wa kienyeji.'
                : 'Evaluate the glycemic load and sodium impact of popular Kenyan dishes. Discover indigenous, heart-healthy swaps without losing cultural flavor.'}
            </p>
          </div>
        </div>

        {/* Input Card & Quick Presets */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            {/* Custom Input */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Utensils className="h-5 w-5 text-amber-600" />
                {lang === 'sw' ? 'Weka Chakula Chako' : 'Enter Your Meal or Recipe'}
              </h3>

              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={mealText}
                  onChange={(e) => setMealText(e.target.value)}
                  placeholder={
                    lang === 'sw'
                      ? 'Mfano: Ugali wa unga wa sembe na nyama choma na kachumbari yenye chumvi nyingi...'
                      : 'E.g., 2 medium chapatis with fried beef stew and a cup of sweet chai with milk...'
                  }
                  className="w-full rounded-xl border border-gray-300 bg-gray-50/50 p-3.5 text-sm focus:border-amber-500 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => handleAnalyze()}
                disabled={!mealText.trim() || isAnalyzing}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-amber-700 disabled:opacity-40 transition"
              >
                {isAnalyzing ? (
                  <>
                    <Activity className="h-4 w-4 animate-spin" />
                    <span>Analyzing Glycemic & Sodium Profile...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Analyze Nutritional Impact</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Presets Selection */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Or choose a common Kenyan staple:
              </h4>

              <div className="space-y-2">
                {PRESET_MEALS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setMealText(preset.name)
                      handleAnalyze(preset.name)
                    }}
                    className="w-full text-left rounded-xl border border-gray-100 bg-gray-50/70 p-3 hover:border-amber-400 hover:bg-amber-50/30 transition group flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-xs text-gray-900 group-hover:text-amber-900">
                        {preset.name}
                      </div>
                      <div className="text-[11px] text-gray-500 line-clamp-1">{preset.description}</div>
                    </div>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-gray-600 border border-gray-200 flex-shrink-0">
                      {preset.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Analysis Results Display (Right Column) */}
          <div className="space-y-6 lg:col-span-6">
            {analysis ? (
              <div className="rounded-2xl border-2 border-amber-200 bg-white p-6 shadow-md space-y-6 animate-in">
                <div className="flex items-start justify-between border-b pb-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                      Nutritional Diagnosis
                    </span>
                    <h3 className="text-xl font-black text-gray-900">{analysis.mealName}</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500 font-medium">Health Score</div>
                    <div
                      className={`text-2xl font-black ${
                        analysis.healthScore >= 75
                          ? 'text-emerald-600'
                          : analysis.healthScore >= 50
                          ? 'text-amber-600'
                          : 'text-red-600'
                      }`}
                    >
                      {analysis.healthScore}/100
                    </div>
                  </div>
                </div>

                {/* Score Meters */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-gray-50 p-3 border border-gray-100">
                    <div className="text-[11px] font-semibold text-gray-500">Glycemic Index</div>
                    <div
                      className={`text-base font-extrabold mt-1 ${
                        analysis.glycemicIndex === 'High'
                          ? 'text-red-600'
                          : analysis.glycemicIndex === 'Moderate'
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {analysis.glycemicIndex}
                    </div>
                    <div className="text-[10px] text-gray-400">GL: {analysis.glycemicLoad || 24}</div>
                  </div>

                  <div className="rounded-xl bg-gray-50 p-3 border border-gray-100">
                    <div className="text-[11px] font-semibold text-gray-500">Sodium Impact</div>
                    <div
                      className={`text-base font-extrabold mt-1 ${
                        analysis.sodiumRating === 'High'
                          ? 'text-red-600'
                          : analysis.sodiumRating === 'Moderate'
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {analysis.sodiumRating}
                    </div>
                    <div className="text-[10px] text-gray-400">BP Vascular Strain</div>
                  </div>

                  <div className="rounded-xl bg-gray-50 p-3 border border-gray-100">
                    <div className="text-[11px] font-semibold text-gray-500">Est. Energy</div>
                    <div className="text-base font-extrabold mt-1 text-gray-900">
                      {analysis.estimatedCalories || 520}
                    </div>
                    <div className="text-[10px] text-gray-400">kcal / portion</div>
                  </div>
                </div>

                {/* Summary */}
                <div className="rounded-xl bg-amber-50/70 p-4 border border-amber-200 text-xs text-amber-950 leading-relaxed font-medium">
                  {analysis.summary}
                </div>

                {/* African Healthy Swaps (High Value Action) */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-emerald-600" />
                    Recommended African Cultural Swaps
                  </h4>

                  <div className="space-y-2.5">
                    {analysis.swaps?.map((swap, idx) => (
                      <div key={idx} className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-red-700 line-through">
                            {swap.original}
                          </span>
                          <span className="font-bold text-emerald-700 flex items-center gap-1">
                            <ArrowRight className="h-3 w-3" /> {swap.alternative}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600">{swap.benefit}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Direct Action Link to 30-Day Plan */}
                <div className="pt-2">
                  <Link
                    to="/plan"
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand py-3 text-xs font-bold text-white shadow hover:bg-brand-dark transition"
                  >
                    Add These Swaps to My 30-Day Remission Plan <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50/50 p-12 text-center text-gray-400 min-h-[380px]">
                <Utensils className="h-12 w-12 text-gray-300 mb-3" />
                <h4 className="font-bold text-gray-700 text-sm">Select or Type a Meal to Begin</h4>
                <p className="text-xs text-gray-500 max-w-xs mt-1">
                  Our Gemini-powered African nutrition engine will break down blood glucose spikes, vascular salt loads, and indigenous alternatives.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AndroidShell>
  )
}
