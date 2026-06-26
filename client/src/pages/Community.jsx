import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Plus, ThumbsUp, AlertTriangle, Building, User,
  Briefcase, Filter, ChevronDown, X, Clock, TrendingUp, Search
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SCAM_TYPES = [
  { value: 'registration_fee', label: 'Registration Fee Scam' },
  { value: 'fake_job', label: 'Fake Job Posting' },
  { value: 'identity_theft', label: 'Identity Theft' },
  { value: 'payment_scam', label: 'Payment / Advance Scam' },
  { value: 'work_from_home_scam', label: 'Work From Home Scam' },
  { value: 'ghost_job', label: 'Ghost Job (Never Existed)' },
  { value: 'other', label: 'Other Scam Type' },
];

const REPORT_TYPES = [
  { value: 'job', label: 'Fake Job', icon: Briefcase },
  { value: 'recruiter', label: 'Scam Recruiter', icon: User },
  { value: 'company', label: 'Fake Company', icon: Building },
];

const scamTypeLabel = Object.fromEntries(SCAM_TYPES.map(s => [s.value, s.label]));

const scamColors = {
  registration_fee: 'bg-danger-50 text-danger-700',
  fake_job: 'bg-orange-50 text-orange-700',
  identity_theft: 'bg-purple-50 text-purple-700',
  payment_scam: 'bg-danger-50 text-danger-700',
  work_from_home_scam: 'bg-warning-50 text-warning-700',
  ghost_job: 'bg-neutral-100 text-neutral-600',
  other: 'bg-neutral-100 text-neutral-600',
};

const timeAgo = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (days > 0) return `${days}d ago`;
  if (hrs > 0) return `${hrs}h ago`;
  if (mins > 0) return `${mins}m ago`;
  return 'Just now';
};

function ReportCard({ report, onUpvote, currentUserId }) {
  const hasUpvoted = report.upvotedBy?.includes(currentUserId);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-bold text-neutral-900 truncate">{report.company}</span>
            <span className={`badge text-xs ${scamColors[report.scamType] || 'bg-neutral-100 text-neutral-600'}`}>
              {scamTypeLabel[report.scamType] || report.scamType}
            </span>
          </div>
          {(report.recruiterName || report.jobTitle) && (
            <p className="text-xs text-neutral-400">
              {report.recruiterName && `Recruiter: ${report.recruiterName}`}
              {report.recruiterName && report.jobTitle && ' · '}
              {report.jobTitle && `Role: ${report.jobTitle}`}
            </p>
          )}
        </div>
        <span className={`badge text-xs flex-shrink-0 ${
          report.type === 'job' ? 'bg-primary-50 text-primary-700' :
          report.type === 'recruiter' ? 'bg-purple-50 text-purple-700' :
          'bg-emerald-50 text-emerald-700'
        }`}>
          {report.type}
        </span>
      </div>

      <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3">{report.description}</p>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onUpvote(report._id)}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              hasUpvoted
                ? 'bg-primary-50 text-primary-600'
                : 'text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            {report.upvotes || 0}
          </button>
          <span className="flex items-center gap-1 text-xs text-neutral-400">
            <Clock className="w-3 h-3" />
            {timeAgo(report.createdAt)}
          </span>
        </div>
        <span className="text-xs text-neutral-400">
          by {report.reportedBy?.name || 'Anonymous'}
        </span>
      </div>
    </motion.div>
  );
}

function ReportModal({ open, onClose, onSubmit }) {
  const [form, setForm] = useState({
    type: 'job', company: '', recruiterName: '', recruiterEmail: '',
    jobTitle: '', description: '', scamType: 'fake_job'
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.description.trim()) {
      toast.error('Company and description are required');
      return;
    }
    if (form.description.trim().length < 20) {
      toast.error('Description must be at least 20 characters');
      return;
    }
    setLoading(true);
    try {
      await onSubmit(form);
      setForm({ type: 'job', company: '', recruiterName: '', recruiterEmail: '', jobTitle: '', description: '', scamType: 'fake_job' });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between p-6 border-b border-neutral-100">
            <div>
              <h3 className="font-bold text-neutral-900">Submit a Report</h3>
              <p className="text-xs text-neutral-400 mt-0.5">Help protect the community</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
              <X className="w-4 h-4 text-neutral-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Report Type */}
            <div>
              <label className="label">Report Type</label>
              <div className="grid grid-cols-3 gap-2">
                {REPORT_TYPES.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, type: value }))}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-all ${
                      form.type === value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Scam Type *</label>
              <select name="scamType" value={form.scamType} onChange={handleChange} className="input-field">
                {SCAM_TYPES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            <div>
              <label className="label">Company Name *</label>
              <input type="text" name="company" value={form.company} onChange={handleChange} className="input-field" placeholder="Company or organization name" />
            </div>

            {form.type !== 'company' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Recruiter Name</label>
                    <input type="text" name="recruiterName" value={form.recruiterName} onChange={handleChange} className="input-field" placeholder="Full name" />
                  </div>
                  <div>
                    <label className="label">Recruiter Email</label>
                    <input type="email" name="recruiterEmail" value={form.recruiterEmail} onChange={handleChange} className="input-field" placeholder="email@example.com" />
                  </div>
                </div>
                {form.type === 'job' && (
                  <div>
                    <label className="label">Job Title</label>
                    <input type="text" name="jobTitle" value={form.jobTitle} onChange={handleChange} className="input-field" placeholder="e.g. Software Developer" />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="label">What happened? *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                className="textarea-field min-h-[100px]"
                placeholder="Describe the scam in detail. What did they ask for? How did they contact you? What red flags did you notice?"
              />
              <p className="text-xs text-neutral-400 mt-1">{form.description.length}/2000 characters</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Submitting...
                  </div>
                ) : 'Submit Report'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function Community() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('recent');
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, sort });
      if (filter !== 'all') params.append('type', filter);
      const res = await api.get(`/reports?${params}`);
      setReports(res.data.reports);
      setTotalPages(res.data.pagination.pages);
    } catch (err) {
      toast.error('Could not load reports');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/reports/stats');
      setStats(res.data.stats);
    } catch {}
  };

  useEffect(() => { fetchReports(); }, [filter, sort, page]);
  useEffect(() => { fetchStats(); }, []);

  const handleUpvote = async (id) => {
    try {
      const res = await api.post(`/reports/${id}/upvote`);
      setReports(prev => prev.map(r =>
        r._id === id
          ? {
              ...r,
              upvotes: res.data.upvotes,
              upvotedBy: res.data.upvoted
                ? [...(r.upvotedBy || []), user.id]
                : (r.upvotedBy || []).filter(uid => uid !== user.id)
            }
          : r
      ));
    } catch {
      toast.error('Could not update vote');
    }
  };

  const handleSubmitReport = async (form) => {
    try {
      await api.post('/reports', form);
      toast.success('Report submitted. Thank you for protecting the community!');
      fetchReports();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
      throw err;
    }
  };

  const filteredReports = reports.filter(r =>
    search === '' ||
    r.company.toLowerCase().includes(search.toLowerCase()) ||
    r.description.toLowerCase().includes(search.toLowerCase()) ||
    (r.recruiterName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-neutral-900">Community Reports</h2>
            <p className="text-neutral-500 mt-1 text-sm">Real reports from students and job seekers</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary text-sm py-2.5"
          >
            <Plus className="w-4 h-4" />
            Report a Scam
          </button>
        </div>

        {/* Stats Row */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Reports', value: stats.totalReports, color: 'text-neutral-900' },
              ...((stats.byType || []).slice(0, 3).map(t => ({
                label: `${t._id.charAt(0).toUpperCase() + t._id.slice(1)} Reports`,
                value: t.count,
                color: t._id === 'job' ? 'text-primary-600' : t._id === 'recruiter' ? 'text-purple-600' : 'text-emerald-600'
              })))
            ].map((s, i) => (
              <div key={i} className="card p-4 text-center">
                <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-neutral-400 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2.5"
              placeholder="Search reports by company, description..."
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <select
                value={filter}
                onChange={(e) => { setFilter(e.target.value); setPage(1); }}
                className="input-field py-2.5 pr-8 appearance-none cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="job">Jobs</option>
                <option value="recruiter">Recruiters</option>
                <option value="company">Companies</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="input-field py-2.5 pr-8 appearance-none cursor-pointer"
              >
                <option value="recent">Most Recent</option>
                <option value="popular">Most Upvoted</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Reports Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-5 space-y-3">
                <div className="shimmer h-4 w-1/2 rounded-lg" />
                <div className="shimmer h-3 w-full rounded-lg" />
                <div className="shimmer h-3 w-3/4 rounded-lg" />
                <div className="shimmer h-3 w-1/3 rounded-lg" />
              </div>
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="card p-16 text-center">
            <AlertTriangle className="w-12 h-12 text-neutral-200 mx-auto mb-3" />
            <p className="font-semibold text-neutral-500">No reports found</p>
            <p className="text-neutral-400 text-sm mt-1">
              {search ? 'Try a different search term' : 'Be the first to report a scam'}
            </p>
            <button onClick={() => setShowModal(true)} className="btn-primary mt-4 mx-auto">
              <Plus className="w-4 h-4" /> Submit Report
            </button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              {filteredReports.map(report => (
                <ReportCard
                  key={report._id}
                  report={report}
                  onUpvote={handleUpvote}
                  currentUserId={user?.id}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <span className="text-sm text-neutral-500">Page {page} of {totalPages}</span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-neutral-600 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>

      <ReportModal open={showModal} onClose={() => setShowModal(false)} onSubmit={handleSubmitReport} />
    </div>
  );
}
