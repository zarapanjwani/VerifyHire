import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Lightbulb, Info, ShieldCheck, ShieldX } from 'lucide-react';
import TrustScoreRing from './TrustScoreRing';
import RiskBadge from './RiskBadge';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

export default function AnalysisResult({ result, type = 'job' }) {
  if (!result) return null;

  const { trustScore, riskLevel, redFlags, positiveSignals, recommendations, summary } = result;

  const getTrustMessage = (score) => {
    if (score >= 71) return { text: 'This appears to be legitimate', icon: ShieldCheck, color: 'text-success-600' };
    if (score >= 51) return { text: 'Proceed with caution', icon: Info, color: 'text-warning-600' };
    if (score >= 31) return { text: 'Multiple red flags detected', icon: AlertTriangle, color: 'text-orange-600' };
    return { text: 'High scam probability — do not proceed', icon: ShieldX, color: 'text-danger-600' };
  };

  const trustMsg = getTrustMessage(trustScore);
  const TrustIcon = trustMsg.icon;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {/* Score Header */}
      <motion.div variants={itemVariants} className="card p-8">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <TrustScoreRing score={trustScore} size="lg" />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
              <TrustIcon className={`w-5 h-5 ${trustMsg.color}`} />
              <p className={`font-semibold text-lg ${trustMsg.color}`}>{trustMsg.text}</p>
            </div>
            <RiskBadge level={riskLevel} size="lg" />
            {summary && (
              <p className="mt-3 text-neutral-600 text-sm leading-relaxed max-w-lg">{summary}</p>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Red Flags */}
        {redFlags?.length > 0 && (
          <motion.div variants={itemVariants} className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-danger-50 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-danger-600" />
              </div>
              <h3 className="font-semibold text-neutral-900">Red Flags</h3>
              <span className="ml-auto badge bg-danger-50 text-danger-700">{redFlags.length}</span>
            </div>
            <ul className="space-y-2.5">
              {redFlags.map((flag, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-neutral-700">
                  <div className="w-1.5 h-1.5 rounded-full bg-danger-500 mt-1.5 flex-shrink-0" />
                  {flag}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Positive Signals */}
        {positiveSignals?.length > 0 && (
          <motion.div variants={itemVariants} className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-success-50 flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-success-600" />
              </div>
              <h3 className="font-semibold text-neutral-900">Positive Signals</h3>
              <span className="ml-auto badge bg-success-50 text-success-700">{positiveSignals.length}</span>
            </div>
            <ul className="space-y-2.5">
              {positiveSignals.map((signal, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-neutral-700">
                  <div className="w-1.5 h-1.5 rounded-full bg-success-500 mt-1.5 flex-shrink-0" />
                  {signal}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>

      {/* Recommendations */}
      {recommendations?.length > 0 && (
        <motion.div variants={itemVariants} className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-primary-600" />
            </div>
            <h3 className="font-semibold text-neutral-900">What to do next</h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-neutral-50 rounded-xl">
                <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <p className="text-sm text-neutral-700">{rec}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
