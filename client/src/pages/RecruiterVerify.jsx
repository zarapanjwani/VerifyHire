import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, Zap, Mail, Building, User, Link2, ShieldCheck, ShieldX, Clock, AlertTriangle } from 'lucide-react';
import TrustScoreRing from '../components/shared/TrustScoreRing';
import RiskBadge from '../components/shared/RiskBadge';
import api from '../services/api';
import toast from 'react-hot-toast';

const statusConfig = {
  verified:   { icon: ShieldCheck, label: 'Verified',   className: 'bg-success-50 text-success-700 border-success-200' },
  suspicious: { icon: AlertTriangle, label: 'Suspicious', className: 'bg-warning-50 text-warning-700 border-warning-200' },
  flagged:    { icon: ShieldX,    label: 'Flagged',    className: 'bg-danger-50 text-danger-700 border-danger-200' },
  unverified: { icon: Clock,      label: 'Unverified', className: 'bg-neutral-50 text-neutral-600 border-neutral-200' },
};

const FREE_DOMAINS = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'rediffmail.com', 'ymail.com'];

export default function RecruiterVerify() {
  const [form, setForm] = useState({ name: '', email: '', company: '', linkedinUrl: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [fromCache, setFromCache] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const emailDomain = form.email.includes('@') ? form.email.split('@')[1] : '';
  const isFreeEmail = FREE_DOMAINS.includes(emailDomain?.toLowerCase());

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.company.trim()) {
      toast.error('Please fill in name, email, and company');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/recruiter/check', form);
      setResult(res.data.recruiter);
      setFromCache(res.data.fromCache || false);
      toast.success(res.data.fromCache ? 'Found in database' : 'Verification complete');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const status = result ? statusConfig[result.verificationStatus] || statusConfig.unverified : null;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">

        {/* Header */}
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900">Recruiter Verifier</h2>
          <p className="text-neutral-500 mt-1 text-sm">Check if a recruiter is legitimate before sharing your resume</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Form */}
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="card p-6 space-y-4">
              <div>
                <label className="label">Recruiter Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="input-field pl-10"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
              </div>

              <div>
                <label className="label">Recruiter Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className={`input-field pl-10 ${isFreeEmail && form.email ? 'border-warning-400 focus:ring-warning-400' : ''}`}
                    placeholder="recruiter@company.com"
                  />
                </div>
                <AnimatePresence>
                  {isFreeEmail && form.email && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-2 flex items-center gap-2 text-xs text-warning-700 bg-warning-50 px-3 py-2 rounded-lg"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                      Using a personal email domain ({emailDomain}) — legitimate company recruiters typically use corporate emails.
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label className="label">Company Name *</label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    className="input-field pl-10"
                    placeholder="e.g. Infosys, TCS, Startup Inc."
                  />
                </div>
              </div>

              <div>
                <label className="label">LinkedIn Profile <span className="text-neutral-400 font-normal">(optional but recommended)</span></label>
                <div className="relative">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="url"
                    name="linkedinUrl"
                    value={form.linkedinUrl}
                    onChange={handleChange}
                    className="input-field pl-10"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  !loading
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
                    Verifying recruiter...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Verify Recruiter
                  </>
                )}
              </motion.button>
            </form>
          </div>

          {/* Info Panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-5">
              <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">How verification works</p>
              <div className="space-y-3">
                {[
                  { icon: '🔍', label: 'Email domain check', desc: 'Corporate vs free email analysis' },
                  { icon: '🤖', label: 'AI assessment', desc: 'Gemini scans patterns & signals' },
                  { icon: '📋', label: 'Community reports', desc: 'Cross-checks our scam database' },
                  { icon: '🔗', label: 'LinkedIn validation', desc: 'Profile presence check (if provided)' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="text-lg leading-none mt-0.5">{item.icon}</span>
                    <div>
                      <p className="text-xs font-semibold text-neutral-700">{item.label}</p>
                      <p className="text-xs text-neutral-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Common red flags</p>
              <ul className="space-y-2">
                {[
                  'Gmail/Yahoo contact email',
                  'No company website mentioned',
                  'Contacted via WhatsApp only',
                  'Promises job without interview',
                  'Asks for fee before joining',
                ].map((flag, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-neutral-500">
                    <span className="text-danger-400 mt-0.5 flex-shrink-0">✕</span>
                    {flag}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Result */}
        <AnimatePresence>
          {result && status && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px flex-1 bg-neutral-100" />
                <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Verification Result</p>
                <div className="h-px flex-1 bg-neutral-100" />
              </div>

              {fromCache && (
                <div className="flex items-center gap-2 text-xs text-primary-600 bg-primary-50 px-3 py-2 rounded-lg">
                  <Clock className="w-3.5 h-3.5" />
                  This recruiter was previously checked — result from our database.
                </div>
              )}

              {/* Score Card */}
              <div className="card p-6">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <TrustScoreRing score={result.trustScore} size="lg" />
                  <div className="flex-1 text-center sm:text-left space-y-2">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-semibold text-sm ${status.className}`}>
                      <status.icon className="w-4 h-4" />
                      {status.label}
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      <div className="bg-neutral-50 rounded-xl p-3">
                        <p className="text-xs text-neutral-400">Name</p>
                        <p className="text-sm font-semibold text-neutral-900">{result.name}</p>
                      </div>
                      <div className="bg-neutral-50 rounded-xl p-3">
                        <p className="text-xs text-neutral-400">Company</p>
                        <p className="text-sm font-semibold text-neutral-900">{result.company}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Email Analysis */}
              {result.aiAnalysis?.emailAnalysis && (
                <div className="card p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-primary-50 flex items-center justify-center">
                      <Mail className="w-3.5 h-3.5 text-primary-600" />
                    </div>
                    <p className="font-semibold text-neutral-900 text-sm">Email Analysis</p>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div className="bg-neutral-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-neutral-400 mb-1">Domain</p>
                      <p className="text-sm font-bold text-neutral-800 break-all">{result.aiAnalysis.emailAnalysis.domain}</p>
                    </div>
                    <div className="bg-neutral-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-neutral-400 mb-1">Type</p>
                      <p className={`text-sm font-bold ${result.aiAnalysis.emailAnalysis.isFreeProvider ? 'text-warning-600' : 'text-success-600'}`}>
                        {result.aiAnalysis.emailAnalysis.isFreeProvider ? 'Personal / Free' : 'Corporate'}
                      </p>
                    </div>
                    <div className="bg-neutral-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-neutral-400 mb-1">Looks Legitimate</p>
                      <p className={`text-sm font-bold ${result.aiAnalysis.emailAnalysis.domainLooksLegitimate ? 'text-success-600' : 'text-danger-600'}`}>
                        {result.aiAnalysis.emailAnalysis.domainLooksLegitimate ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                  {result.aiAnalysis.emailAnalysis.assessment && (
                    <p className="mt-3 text-xs text-neutral-500 bg-neutral-50 rounded-lg p-3">{result.aiAnalysis.emailAnalysis.assessment}</p>
                  )}
                </div>
              )}

              {/* Red Flags & Recommendations */}
              <div className="grid md:grid-cols-2 gap-4">
                {result.aiAnalysis?.redFlags?.length > 0 && (
                  <div className="card p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-danger-50 flex items-center justify-center">
                        <ShieldX className="w-3.5 h-3.5 text-danger-600" />
                      </div>
                      <p className="font-semibold text-neutral-900 text-sm">Red Flags</p>
                    </div>
                    <ul className="space-y-2">
                      {result.aiAnalysis.redFlags.map((flag, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-neutral-600">
                          <div className="w-1.5 h-1.5 rounded-full bg-danger-400 mt-1 flex-shrink-0" />
                          {flag}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.aiAnalysis?.recommendations?.length > 0 && (
                  <div className="card p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-success-50 flex items-center justify-center">
                        <ShieldCheck className="w-3.5 h-3.5 text-success-600" />
                      </div>
                      <p className="font-semibold text-neutral-900 text-sm">Recommendations</p>
                    </div>
                    <ul className="space-y-2">
                      {result.aiAnalysis.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-neutral-600">
                          <div className="w-1.5 h-1.5 rounded-full bg-success-500 mt-1 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {result.aiAnalysis?.summary && (
                <div className="card p-4 bg-neutral-50 border-neutral-100">
                  <p className="text-xs text-neutral-500 leading-relaxed">{result.aiAnalysis.summary}</p>
                </div>
              )}

              {result.reportCount > 0 && (
                <div className="flex items-center gap-2.5 text-xs text-danger-700 bg-danger-50 border border-danger-100 rounded-xl px-4 py-3">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  This recruiter has been reported by <strong>{result.reportCount}</strong> community {result.reportCount === 1 ? 'member' : 'members'}. Proceed with extra caution.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}
