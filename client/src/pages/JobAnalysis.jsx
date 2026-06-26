import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Clipboard, Trash2, Zap, Info, History, ChevronRight } from 'lucide-react';
import { SkeletonAnalysis } from '../components/shared/SkeletonLoader';
import AnalysisResult from '../components/shared/AnalysisResult';
import api from '../services/api';
import toast from 'react-hot-toast';

const EXAMPLE = `Software Developer - Work From Home
Company: TechSolutions Global
Salary: ₹80,000 - ₹1,20,000/month (No experience required)

We are urgently hiring freshers for data entry and software development work. No technical skills required. Training will be provided after a small registration fee of ₹2,500.

Contact us on WhatsApp: 9876543210
Email: techsolutions.hr@gmail.com

Apply immediately! Limited seats. No interviews needed.`;

const tips = [
  'Include the full job description for better accuracy',
  'Include the contact email if visible',
  'Copy the salary range if mentioned',
  'Include any payment/fee requirements mentioned',
];

export default function JobAnalysis() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleAnalyze = async () => {
    if (!text.trim() || text.trim().length < 30) {
      toast.error('Please paste a job description (at least 30 characters)');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/analysis/job', { jobText: text });
      setResult(res.data.analysis);
      setHistory(prev => [{ id: Date.now(), text: text.slice(0, 60) + '...', result: res.data.analysis }, ...prev.slice(0, 4)]);
      toast.success('Analysis complete');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setText(text);
      toast.success('Pasted from clipboard');
    } catch {
      toast.error('Could not read clipboard. Please paste manually.');
    }
  };

  const charCount = text.length;
  const isReady = text.trim().length >= 30;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-neutral-900">Job Scam Detector</h2>
            <p className="text-neutral-500 mt-1 text-sm">Paste any job description — AI checks 20+ fraud signals</p>
          </div>
          {history.length > 0 && (
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
            >
              <History className="w-4 h-4" />
              History
            </button>
          )}
        </div>

        {/* History drawer */}
        <AnimatePresence>
          {showHistory && history.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="card p-4 space-y-2">
                <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Recent Analyses</p>
                {history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { setResult(item.result); setShowHistory(false); }}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 text-left transition-colors group"
                  >
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      item.result.trustScore >= 71 ? 'bg-success-500' :
                      item.result.trustScore >= 51 ? 'bg-warning-500' :
                      item.result.trustScore >= 31 ? 'bg-orange-500' : 'bg-danger-500'
                    }`} />
                    <span className="text-sm text-neutral-600 flex-1 truncate">{item.text}</span>
                    <span className="text-xs font-bold text-neutral-400">{item.result.trustScore}/100</span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-300 group-hover:text-neutral-500" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Input Panel */}
          <div className="lg:col-span-3 space-y-4">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <label className="label mb-0">Job Description</label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePaste}
                    className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-700 px-2.5 py-1.5 rounded-lg hover:bg-neutral-100 transition-colors"
                  >
                    <Clipboard className="w-3.5 h-3.5" />
                    Paste
                  </button>
                  {text && (
                    <button
                      onClick={() => { setText(''); setResult(null); }}
                      className="flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-danger-600 px-2.5 py-1.5 rounded-lg hover:bg-danger-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="textarea-field min-h-[240px] font-mono text-xs leading-relaxed"
                placeholder="Paste the complete job description here including job title, company name, salary, requirements, and contact details..."
              />

              <div className="flex items-center justify-between mt-3">
                <span className={`text-xs ${charCount > 30 ? 'text-neutral-400' : 'text-danger-400'}`}>
                  {charCount} characters {charCount < 30 ? `(${30 - charCount} more needed)` : ''}
                </span>
                <button
                  onClick={() => setText(EXAMPLE)}
                  className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                >
                  Try an example
                </button>
              </div>
            </div>

            <motion.button
              onClick={handleAnalyze}
              disabled={loading || !isReady}
              whileTap={{ scale: 0.98 }}
              className={`w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                isReady && !loading
                  ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm hover:shadow-md'
                  : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
              }`}
            >
              {loading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Analyze Job Description
                </>
              )}
            </motion.button>

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="card p-4"
              >
                <p className="text-xs font-semibold text-neutral-500 mb-3">Checking for fraud signals...</p>
                <div className="space-y-2">
                  {['Scanning salary claims', 'Checking contact email domain', 'Detecting payment requests', 'Analyzing job requirements'].map((step, i) => (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.4 }}
                      className="flex items-center gap-2.5 text-xs text-neutral-500"
                    >
                      <motion.div
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.5, delay: i * 0.4, repeat: Infinity }}
                        className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0"
                      />
                      {step}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Tips Panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-primary-50 flex items-center justify-center">
                  <Info className="w-3.5 h-3.5 text-primary-600" />
                </div>
                <p className="text-sm font-semibold text-neutral-800">For best results</p>
              </div>
              <ul className="space-y-3">
                {tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-neutral-500">
                    <div className="w-4 h-4 rounded-full bg-neutral-100 text-neutral-500 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-5">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">What we detect</p>
              <div className="flex flex-wrap gap-1.5">
                {['Registration fees', 'Fake salary', 'Gmail recruiter', 'No company name', 'Urgent hire', 'No interview', 'Vague role', 'Bank details request', 'Work from home fraud', 'Ghost jobs'].map(tag => (
                  <span key={tag} className="badge bg-neutral-100 text-neutral-600 text-xs">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-neutral-100" />
                <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Analysis Result</p>
                <div className="h-px flex-1 bg-neutral-100" />
              </div>
              <AnalysisResult result={result} type="job" />
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}
