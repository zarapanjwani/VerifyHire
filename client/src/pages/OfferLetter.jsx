import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Upload, Zap, CheckCircle, XCircle, AlertTriangle,
  FileWarning, Lightbulb, Trash2, Info
} from 'lucide-react';
import TrustScoreRing from '../components/shared/TrustScoreRing';
import RiskBadge from '../components/shared/RiskBadge';
import api from '../services/api';
import toast from 'react-hot-toast';

const DocumentCheck = ({ label, value }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-neutral-50 last:border-0">
    <span className="text-sm text-neutral-600">{label}</span>
    {value ? (
      <div className="flex items-center gap-1.5 text-success-600 text-xs font-semibold">
        <CheckCircle className="w-4 h-4" /> Present
      </div>
    ) : (
      <div className="flex items-center gap-1.5 text-danger-500 text-xs font-semibold">
        <XCircle className="w-4 h-4" /> Missing
      </div>
    )}
  </div>
);

export default function OfferLetter() {
  const [mode, setMode] = useState('text'); // 'text' | 'upload'
  const [manualText, setManualText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFileSelect(dropped);
  };

  const handleFileSelect = (selectedFile) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(selectedFile.type)) {
      toast.error('Only JPG, PNG, WEBP, or PDF files allowed');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be under 10MB');
      return;
    }
    setFile(selectedFile);
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (mode === 'text' && manualText.trim().length < 30) {
      toast.error('Please paste at least 30 characters from your offer letter');
      return;
    }
    if (mode === 'upload' && !file) {
      toast.error('Please select a file to upload');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      let res;
      if (mode === 'text') {
        res = await api.post('/offer-letter/analyze', { manualText: manualText.trim() });
      } else {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('manualText', '');
        res = await api.post('/offer-letter/analyze', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setResult(res.data.result);
      toast.success('Offer letter analyzed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isReady = mode === 'text' ? manualText.trim().length >= 30 : !!file;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">

        {/* Header */}
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900">Offer Letter Analyzer</h2>
          <p className="text-neutral-500 mt-1 text-sm">Verify your offer letter is genuine before accepting</p>
        </div>

        {/* Mode Toggle */}
        <div className="card p-1.5 inline-flex gap-1">
          {[
            { key: 'text', label: 'Paste Text', icon: FileText },
            { key: 'upload', label: 'Upload File', icon: Upload },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => { setMode(key); setResult(null); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                mode === key
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Input */}
          <div className="lg:col-span-3 space-y-4">
            <div className="card p-5">
              <AnimatePresence mode="wait">
                {mode === 'text' ? (
                  <motion.div key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="flex items-center justify-between mb-3">
                      <label className="label mb-0">Offer Letter Text</label>
                      {manualText && (
                        <button
                          onClick={() => { setManualText(''); setResult(null); }}
                          className="text-xs text-neutral-400 hover:text-danger-600 flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" /> Clear
                        </button>
                      )}
                    </div>
                    <textarea
                      value={manualText}
                      onChange={(e) => setManualText(e.target.value)}
                      className="textarea-field min-h-[260px] text-xs leading-relaxed"
                      placeholder={`Paste your offer letter text here. Include all details like:

• Company name and address
• Your name and designation  
• Salary / CTC mentioned
• Joining date
• Signature details
• Any terms or conditions mentioned

The more complete the text, the better the analysis.`}
                    />
                    <div className="flex items-center justify-between mt-2">
                      <span className={`text-xs ${manualText.length >= 30 ? 'text-neutral-400' : 'text-danger-400'}`}>
                        {manualText.length} characters
                      </span>
                      <button
                        onClick={() => setManualText(`Dear Rahul,

We are pleased to offer you the position of Software Engineer at ABC Technologies Pvt. Ltd.

Salary: ₹50,000 per month
Joining Date: Within 7 days of receiving this letter
Location: Remote

To confirm acceptance, please pay a security deposit of ₹5,000 which will be refunded after 6 months.

Contact: hr.abctech@gmail.com
WhatsApp: 9876543210

Regards,
HR Department`)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                      >
                        Try example (scam)
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <label className="label">Upload Offer Letter</label>
                    <div
                      onDrop={handleDrop}
                      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onClick={() => fileRef.current?.click()}
                      className={`min-h-[200px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200 ${
                        dragOver
                          ? 'border-primary-400 bg-primary-50'
                          : file
                          ? 'border-success-400 bg-success-50'
                          : 'border-neutral-200 hover:border-primary-300 hover:bg-primary-50/50'
                      }`}
                    >
                      {file ? (
                        <>
                          <div className="w-12 h-12 rounded-xl bg-success-100 flex items-center justify-center">
                            <FileText className="w-6 h-6 text-success-600" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold text-neutral-900">{file.name}</p>
                            <p className="text-xs text-neutral-400 mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }}
                            className="text-xs text-danger-600 hover:underline flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" /> Remove file
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center">
                            <Upload className="w-6 h-6 text-neutral-400" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold text-neutral-700">Drop file or click to browse</p>
                            <p className="text-xs text-neutral-400 mt-1">PDF, JPG, PNG, WEBP — max 10MB</p>
                          </div>
                        </>
                      )}
                    </div>
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
                    />

                    {file && (
                      <div className="mt-3 flex items-start gap-2 text-xs text-primary-600 bg-primary-50 px-3 py-2.5 rounded-lg">
                        <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                        For best results, also paste the text content of the offer letter in text mode.
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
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
                  Analyzing offer letter...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Analyze Offer Letter
                </>
              )}
            </motion.button>
          </div>

          {/* Info Panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-5">
              <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">What we check</p>
              <div className="space-y-3">
                {[
                  { icon: '💰', label: 'Salary details', desc: 'CTC and breakdown mentioned' },
                  { icon: '📅', label: 'Joining date', desc: 'Specific date provided' },
                  { icon: '🏢', label: 'Company address', desc: 'Physical office address' },
                  { icon: '✍️', label: 'Signature', desc: 'Authorized signatory present' },
                  { icon: '🔢', label: 'Reg. number', desc: 'Company registration / CIN' },
                  { icon: '⚠️', label: 'Suspicious clauses', desc: 'Fee, bond, or unusual terms' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="text-base leading-none">{item.icon}</span>
                    <div>
                      <p className="text-xs font-semibold text-neutral-700">{item.label}</p>
                      <p className="text-xs text-neutral-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-4 bg-warning-50 border-warning-100">
              <p className="text-xs font-semibold text-warning-700 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Never pay to get a job
              </p>
              <p className="text-xs text-warning-600">Legitimate companies never ask for security deposits, training fees, or registration fees before joining.</p>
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
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-neutral-100" />
                <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Analysis Result</p>
                <div className="h-px flex-1 bg-neutral-100" />
              </div>

              {/* Score + Status */}
              <div className="card p-6">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <TrustScoreRing score={result.trustScore} size="lg" />
                  <div className="flex-1 text-center sm:text-left">
                    <RiskBadge level={result.riskLevel} size="lg" />
                    {result.analysis?.summary && (
                      <p className="mt-3 text-sm text-neutral-600 leading-relaxed max-w-lg">{result.analysis.summary}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Document Checks */}
              {result.analysis && (
                <div className="card p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-primary-50 flex items-center justify-center">
                      <FileText className="w-3.5 h-3.5 text-primary-600" />
                    </div>
                    <p className="font-semibold text-neutral-900 text-sm">Document Checklist</p>
                  </div>
                  <div className="divide-y divide-neutral-50">
                    <DocumentCheck label="Salary / CTC mentioned" value={result.analysis.hasSalary} />
                    <DocumentCheck label="Joining date specified" value={result.analysis.hasJoiningDate} />
                    <DocumentCheck label="Company address included" value={result.analysis.hasCompanyAddress} />
                    <DocumentCheck label="Authorized signature" value={result.analysis.hasSignature} />
                    <DocumentCheck label="Company registration number" value={result.analysis.hasRegistrationNumber} />
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                {/* Warnings */}
                {result.analysis?.warnings?.length > 0 && (
                  <div className="card p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-warning-50 flex items-center justify-center">
                        <FileWarning className="w-3.5 h-3.5 text-warning-600" />
                      </div>
                      <p className="font-semibold text-neutral-900 text-sm">Warnings</p>
                    </div>
                    <ul className="space-y-2">
                      {result.analysis.warnings.map((w, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-neutral-600">
                          <AlertTriangle className="w-3 h-3 text-warning-500 mt-0.5 flex-shrink-0" />
                          {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Red Flags */}
                {result.analysis?.redFlags?.length > 0 && (
                  <div className="card p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-danger-50 flex items-center justify-center">
                        <XCircle className="w-3.5 h-3.5 text-danger-600" />
                      </div>
                      <p className="font-semibold text-neutral-900 text-sm">Red Flags</p>
                    </div>
                    <ul className="space-y-2">
                      {result.analysis.redFlags.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-neutral-600">
                          <div className="w-1.5 h-1.5 rounded-full bg-danger-400 mt-1 flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Suspicious Clauses */}
              {result.analysis?.suspiciousClauses?.length > 0 && (
                <div className="card p-5 bg-danger-50 border-danger-100">
                  <p className="font-semibold text-danger-800 text-sm mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Suspicious Clauses Found
                  </p>
                  <ul className="space-y-2">
                    {result.analysis.suspiciousClauses.map((clause, i) => (
                      <li key={i} className="text-xs text-danger-700 bg-white/60 rounded-lg px-3 py-2">"{clause}"</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {result.analysis?.recommendations?.length > 0 && (
                <div className="card p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-primary-50 flex items-center justify-center">
                      <Lightbulb className="w-3.5 h-3.5 text-primary-600" />
                    </div>
                    <p className="font-semibold text-neutral-900 text-sm">What to do next</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {result.analysis.recommendations.map((rec, i) => (
                      <div key={i} className="flex items-start gap-2.5 p-3 bg-neutral-50 rounded-xl">
                        <div className="w-5 h-5 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {i + 1}
                        </div>
                        <p className="text-xs text-neutral-700">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}
