import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, UserCheck, FileText, Users, TrendingUp, ArrowRight, Clock, Shield } from 'lucide-react';
import { SkeletonDashboard } from '../components/shared/SkeletonLoader';
import RiskBadge from '../components/shared/RiskBadge';
import TrustScoreRing from '../components/shared/TrustScoreRing';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const quickActions = [
  { to: '/analyze/job', icon: Search, label: 'Analyze a Job', desc: 'Paste job description', color: 'bg-primary-50 text-primary-600 hover:bg-primary-100' },
  { to: '/analyze/recruiter', icon: UserCheck, label: 'Verify Recruiter', desc: 'Check email & identity', color: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
  { to: '/analyze/offer', icon: FileText, label: 'Check Offer Letter', desc: 'Upload PDF or image', color: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' },
  { to: '/community', icon: Users, label: 'Community Reports', desc: 'See scam alerts', color: 'bg-amber-50 text-amber-600 hover:bg-amber-100' },
];

const typeLabel = { job: 'Job Analysis', recruiter: 'Recruiter Check', offer_letter: 'Offer Letter' };
const typeIcon = { job: Search, recruiter: UserCheck, offer_letter: FileText };

const stagger = {
  visible: { transition: { staggerChildren: 0.07 } }
};
const itemFade = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then(res => setData(res.data.dashboard))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getTimeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    if (days > 0) return `${days}d ago`;
    if (hrs > 0) return `${hrs}h ago`;
    if (mins > 0) return `${mins}m ago`;
    return 'Just now';
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <SkeletonDashboard />
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentActivity = data?.recentActivity || [];
  const riskBreakdown = data?.riskBreakdown || [];

  const radarData = riskBreakdown.map(r => ({
    subject: r._id,
    count: r.count
  }));

  const statCards = [
    { label: 'Jobs Analyzed', value: stats.jobsChecked || 0, icon: Search, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Recruiters Checked', value: stats.recruitersVerified || 0, icon: UserCheck, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Offer Letters', value: stats.offerLettersAnalyzed || 0, icon: FileText, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Reports Submitted', value: stats.reportsSubmitted || 0, icon: Users, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-6">

        {/* Header */}
        <motion.div variants={itemFade} className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-neutral-900">{greeting}, {firstName} 👋</h2>
            <p className="text-neutral-500 mt-1">Here's your protection overview</p>
          </div>
          {stats.totalAnalyses > 0 && (
            <div className="hidden sm:flex items-center gap-2 bg-success-50 text-success-700 px-4 py-2 rounded-full text-sm font-semibold">
              <Shield className="w-4 h-4" />
              {stats.totalAnalyses} checks run
            </div>
          )}
        </motion.div>

        {/* Stat Cards */}
        <motion.div variants={itemFade} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((s, i) => (
            <motion.div key={i} whileHover={{ y: -2 }} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`w-4.5 h-4.5 ${s.color}`} style={{ width: '18px', height: '18px' }} />
                </div>
              </div>
              <p className="text-2xl lg:text-3xl font-extrabold text-neutral-900">{s.value}</p>
              <p className="text-xs text-neutral-400 mt-0.5 font-medium">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <motion.div variants={itemFade} className="lg:col-span-1">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {quickActions.map(({ to, icon: Icon, label, desc, color }) => (
                <Link key={to} to={to}>
                  <motion.div whileHover={{ x: 3 }} className={`flex items-center gap-3 p-3.5 rounded-xl transition-colors cursor-pointer ${color}`}>
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">{label}</p>
                      <p className="text-xs opacity-70">{desc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 ml-auto opacity-50" />
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div variants={itemFade} className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Recent Activity</h3>
            <div className="card overflow-hidden">
              {recentActivity.length === 0 ? (
                <div className="p-12 text-center">
                  <Shield className="w-12 h-12 text-neutral-200 mx-auto mb-3" />
                  <p className="text-neutral-500 font-medium">No analyses yet</p>
                  <p className="text-neutral-400 text-sm mt-1">Start by analyzing a job posting above</p>
                </div>
              ) : (
                <div className="divide-y divide-neutral-50">
                  {recentActivity.map((item, i) => {
                    const Icon = typeIcon[item.type] || Search;
                    return (
                      <motion.div
                        key={item._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-4 p-4 hover:bg-neutral-50 transition-colors"
                      >
                        <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4 text-neutral-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-neutral-900">{typeLabel[item.type]}</p>
                          <p className="text-xs text-neutral-400 truncate">{item.summary || 'Analysis completed'}</p>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <TrustScoreRing score={item.trustScore} size="sm" showLabel={false} animate={false} />
                          <div className="text-right hidden sm:block">
                            <RiskBadge level={item.riskLevel} size="sm" />
                            <p className="text-xs text-neutral-400 mt-1">{getTimeAgo(item.createdAt)}</p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Average Trust Score */}
        {stats.totalAnalyses > 0 && (
          <motion.div variants={itemFade} className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-neutral-900">Your Protection Summary</h3>
                <p className="text-sm text-neutral-400 mt-0.5">Average trust score across all analyses</p>
              </div>
              <TrustScoreRing score={stats.avgTrustScore || 0} size="md" />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: 'Total Checks', value: stats.totalAnalyses, color: 'text-primary-600' },
                { label: 'Avg Trust Score', value: `${stats.avgTrustScore || 0}/100`, color: 'text-success-600' },
                { label: 'Community Reports', value: stats.reportsSubmitted, color: 'text-amber-600' },
              ].map((s, i) => (
                <div key={i} className="text-center p-4 bg-neutral-50 rounded-xl">
                  <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-neutral-500 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
