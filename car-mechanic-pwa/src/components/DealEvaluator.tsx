import { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';
import { useGemini } from '../hooks/useGemini';
import { useOBD } from '../hooks/useOBD';

interface EvaluationResult {
  verdict: string;
  score: number;
  positives: string[];
  concerns: string[];
  fairPrice: number;
  summary: string;
}

export function DealEvaluator() {
  const { isInitialized, evaluateDeal } = useGemini();
  const { currentData, dtcs } = useOBD();

  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [mileage, setMileage] = useState<number>(0);
  const [askingPrice, setAskingPrice] = useState<number>(0);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);

  const handleEvaluate = async () => {
    if (!make || !model || !askingPrice) {
      alert('Please fill in all required fields');
      return;
    }

    setIsEvaluating(true);
    setResult(null);

    try {
      const evaluation = await evaluateDeal({
        year,
        make,
        model,
        mileage,
        askingPrice,
        obdData: currentData || undefined,
        dtcs: dtcs.length > 0 ? dtcs : undefined,
      });

      setResult(evaluation);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to evaluate deal');
    } finally {
      setIsEvaluating(false);
    }
  };

  const getVerdictColor = (verdict: string) => {
    if (verdict.includes('Great')) return 'text-emerald-500';
    if (verdict.includes('Fair')) return 'text-blue-500';
    if (verdict.includes('Overpriced')) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getVerdictIcon = (verdict: string) => {
    if (verdict.includes('Great')) return <TrendingUp className="text-emerald-500" />;
    if (verdict.includes('Fair')) return <CheckCircle className="text-blue-500" />;
    if (verdict.includes('Overpriced')) return <TrendingDown className="text-yellow-500" />;
    return <AlertTriangle className="text-red-500" />;
  };

  if (!isInitialized) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-slate-900 rounded-lg p-8 border border-slate-800 text-center">
          <DollarSign size={48} className="mx-auto mb-4 text-slate-600" />
          <h3 className="text-lg font-medium text-slate-400 mb-2">
            Gemini AI Not Configured
          </h3>
          <p className="text-slate-500">
            Please set up your Gemini API key in the AI Chat tab first
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <DollarSign className="text-emerald-500" />
          Deal Evaluator
        </h1>
        <p className="text-slate-400">
          AI-powered vehicle deal analysis using OBD-II data
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
        <h2 className="text-xl font-bold mb-4">Vehicle Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
              min={1900}
              max={new Date().getFullYear() + 1}
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">Make</label>
            <input
              type="text"
              value={make}
              onChange={(e) => setMake(e.target.value)}
              placeholder="e.g., Toyota"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">Model</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g., Camry"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">Mileage</label>
            <input
              type="number"
              value={mileage}
              onChange={(e) => setMileage(parseInt(e.target.value))}
              placeholder="e.g., 75000"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm text-slate-400 mb-2">
              Asking Price ($)
            </label>
            <input
              type="number"
              value={askingPrice}
              onChange={(e) => setAskingPrice(parseInt(e.target.value))}
              placeholder="e.g., 15000"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <button
          onClick={handleEvaluate}
          disabled={isEvaluating}
          className="mt-6 w-full bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50"
        >
          {isEvaluating ? 'Evaluating...' : 'Evaluate Deal'}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="bg-slate-900 rounded-lg p-6 border border-slate-800 space-y-6">
          {/* Verdict */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              {getVerdictIcon(result.verdict)}
              <h2 className={`text-3xl font-bold ${getVerdictColor(result.verdict)}`}>
                {result.verdict}
              </h2>
            </div>
            <div className="text-4xl font-bold text-white mb-2">
              {result.score}/100
            </div>
            <p className="text-slate-400">{result.summary}</p>
          </div>

          {/* Fair Price */}
          <div className="bg-slate-800 rounded-lg p-4 text-center">
            <p className="text-sm text-slate-400 mb-1">Estimated Fair Price</p>
            <p className="text-2xl font-bold text-emerald-500">
              ${result.fairPrice.toLocaleString()}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              {result.fairPrice < askingPrice
                ? `$${(askingPrice - result.fairPrice).toLocaleString()} over market value`
                : `$${(result.fairPrice - askingPrice).toLocaleString()} under market value`}
            </p>
          </div>

          {/* Positives & Concerns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-bold text-emerald-500 mb-3 flex items-center gap-2">
                <CheckCircle size={20} />
                Positives
              </h3>
              <ul className="space-y-2">
                {result.positives.map((item, index) => (
                  <li key={index} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="text-emerald-500 mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-yellow-500 mb-3 flex items-center gap-2">
                <AlertTriangle size={20} />
                Concerns
              </h3>
              <ul className="space-y-2">
                {result.concerns.map((item, index) => (
                  <li key={index} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="text-yellow-500 mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
