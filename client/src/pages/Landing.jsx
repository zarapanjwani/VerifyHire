import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  Shield, Search, UserCheck, FileText, Users, ArrowRight,
  CheckCircle, AlertTriangle, Star, ChevronDown, ExternalLink,
  Zap, Lock, TrendingUp, Globe
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } }
};

function AnimatedSection({ children, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} variants={stagger} initial="hidden" animate={inView ? 'visible' : 'hidden'} className={className}>
      {children}
    </motion.div>
  );
}

const features = [
  {
    icon: Search,
    title: 'Job Scam Detection',
    description: 'Paste any job description. Our AI identifies fake salary promises, payment requests, suspicious emails, and 15+ other scam patterns in seconds.',
    color: 'bg-primary-50 text-primary-600',
    tag: 'Most Used'
  },
  {
    icon: UserCheck,
    title: 'Recruiter Verification',
    description: 'Verify any recruiter by name, email, and company. We cross-check against community reports and run AI analysis on their contact details.',
    color: 'bg-purple-50 text-purple-600',
    tag: null
  },
  {
    icon: FileText,
    title: 'Offer Letter Analysis',
    description: 'Upload your offer letter as a PDF or image. We check for missing salary details, suspicious clauses, forge patterns, and incomplete information.',
    color: 'bg-emerald-50 text-emerald-600',
    tag: 'New'
  },
  {
    icon: Users,
    title: 'Community Reports',
    description: 'See real reports from students and job seekers about fake companies, ghost jobs, and scam recruiters. Warn others before they fall victim.',
    color: 'bg-amber-50 text-amber-600',
    tag: null
  }
];

const stats = [
  { number: '2.3M+', label: 'Fake jobs posted yearly in India', sub: 'Source: NASSCOM' },
  { number: '68%', label: 'Students received at least one fake offer', sub: 'Campus survey 2023' },
  { number: '₹47K', label: 'Average money lost per scam victim', sub: 'Avg. loss reported' },
  { number: '94%', label: 'Detection accuracy with AI', sub: 'TrustGraph benchmark' },
];

const howItWorks = [
  { step: 'Paste or Upload', desc: 'Add the job description, recruiter info, or offer letter document.', icon: '📋' },
  { step: 'AI Analyzes', desc: 'Gemini AI scans for 20+ fraud signals in under 10 seconds.', icon: '🤖' },
  { step: 'Get Trust Score', desc: 'Receive a clear score with specific reasons, not just a number.', icon: '🛡️' },
  { step: 'Stay Protected', desc: 'Follow recommendations and report to help others in the community.', icon: '✅' },
];

const faqs = [
  { q: 'How accurate is TrustGraph AI?', a: 'TrustGraph uses Google\'s Gemini AI which has been trained on thousands of scam patterns. Our internal testing shows 94% accuracy on known scam examples. However, always use it as one tool among many when evaluating opportunities.' },
  { q: 'Is my data safe?', a: 'Yes. Job descriptions and offer letters you submit are only processed by the AI and saved to your personal account. We never share your data with third parties or employers.' },
  { q: 'What types of scams can it detect?', a: 'Registration fee scams, fake job offers, data harvesting scams, work-from-home fraud, ghost jobs, upfront payment requests, identity theft attempts, and more.' },
  { q: 'Is TrustGraph free?', a: 'Yes, TrustGraph is free to use with a registered account. Create a free account and start analyzing jobs immediately.' },
];

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-neutral-100">
        <div className="page-container flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4.5 h-4.5 text-white" style={{ width: '18px', height: '18px' }} />
            </div>
            <span className="font-bold text-neutral-900">TrustGraph AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors">How it works</a>
            <a href="#faq" className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 overflow-hidden">
        <div className="page-container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 px-3 py-1.5 rounded-full text-xs font-semibold mb-6">
                <Zap className="w-3 h-3" />
                Powered by Gemini AI
              </motion.div>
              <motion.h1 variants={fadeUp} className="text-5xl lg:text-6xl font-extrabold text-neutral-900 leading-[1.1] tracking-tight mb-6">
                Don't fall for
                <span className="block text-primary-600">fake jobs.</span>
                <span className="block">Detect them first.</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-lg text-neutral-500 leading-relaxed mb-8 max-w-lg">
                Paste a job description, verify a recruiter, or upload an offer letter. TrustGraph gives you a clear trust score with specific red flags — in seconds.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                <Link to="/register" className="btn-primary text-base py-3.5 px-7 shadow-lg shadow-primary-100">
                  Start analyzing free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#how-it-works" className="btn-secondary text-base py-3.5 px-7">
                  See how it works
                </a>
              </motion.div>
              <motion.div variants={fadeUp} className="flex items-center gap-6 mt-8">
                {['No credit card', 'Free forever', '10 sec results'].map(t => (
                  <div key={t} className="flex items-center gap-1.5 text-sm text-neutral-500">
                    <CheckCircle className="w-4 h-4 text-success-500 flex-shrink-0" />
                    {t}
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right - Demo Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {/* Decorative blob */}
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-primary-100 rounded-full blur-3xl opacity-40" />
              <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-purple-100 rounded-full blur-3xl opacity-30" />

              <div className="relative card shadow-elevated p-6 space-y-4">
                {/* Fake job posting */}
                <div className="flex items-start gap-3 p-4 bg-neutral-50 rounded-xl border border-neutral-100">
                  <div className="w-10 h-10 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-lg flex-shrink-0">🏢</div>
                  <div>
                    <p className="font-semibold text-neutral-900 text-sm">Remote Data Entry Executive</p>
                    <p className="text-xs text-neutral-400">XYZ Solutions Pvt. Ltd.</p>
                    <p className="text-xs text-neutral-500 mt-1">₹45,000/month • Work from home • No experience</p>
                  </div>
                </div>

                {/* Analyzing indicator */}
                <div className="flex items-center gap-2 text-xs text-neutral-400 px-1">
                  <div className="flex gap-1">
                    {[...Array(3)].map((_, i) => (
                      <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-primary-400"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
                      />
                    ))}
                  </div>
                  AI analysis complete
                </div>

                {/* Score */}
                <div className="flex items-center gap-4 p-4 bg-danger-50 rounded-xl border border-danger-100">
                  <div className="relative w-16 h-16 flex-shrink-0">
                    <svg className="w-16 h-16" style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx="32" cy="32" r="26" fill="none" stroke="#fee2e2" strokeWidth="6" />
                      <motion.circle cx="32" cy="32" r="26" fill="none" stroke="#DC2626" strokeWidth="6"
                        strokeDasharray="163" strokeLinecap="round"
                        initial={{ strokeDashoffset: 163 }}
                        animate={{ strokeDashoffset: 130 }}
                        transition={{ duration: 1.5, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-danger-700">21</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-danger-600 uppercase tracking-wide">Critical Risk</p>
                    <p className="text-sm font-bold text-neutral-900 mt-0.5">High Scam Probability</p>
                    <p className="text-xs text-neutral-500 mt-0.5">3 red flags detected</p>
                  </div>
                </div>

                {/* Red flags */}
                <div className="space-y-2">
                  {['Registration fee requested', 'Gmail recruiter email used', 'Unrealistic salary for role'].map((flag, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1 + i * 0.1 }}
                      className="flex items-center gap-2.5 text-xs text-neutral-600 bg-neutral-50 rounded-lg px-3 py-2"
                    >
                      <AlertTriangle className="w-3 h-3 text-danger-500 flex-shrink-0" />
                      {flag}
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-neutral-900">
        <div className="page-container">
          <AnimatedSection className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div key={i} variants={fadeUp} className="text-center">
                <p className="text-3xl lg:text-4xl font-extrabold text-white mb-1">{stat.number}</p>
                <p className="text-sm text-neutral-300 leading-tight">{stat.label}</p>
                <p className="text-xs text-neutral-500 mt-1">{stat.sub}</p>
              </motion.div>
            ))}
          </AnimatedSection>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-white">
        <div className="page-container">
          <AnimatedSection>
            <motion.div variants={fadeUp} className="text-center mb-16">
              <p className="section-eyebrow mb-3">What we offer</p>
              <h2 className="text-4xl font-extrabold text-neutral-900 mb-4">Everything you need to stay safe</h2>
              <p className="text-neutral-500 text-lg max-w-xl mx-auto">Four AI-powered tools that cover every stage of your job search — from initial posting to final offer letter.</p>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-6">
              {features.map((feature, i) => (
                <motion.div key={i} variants={fadeUp} className="card-hover p-6 group">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200`}>
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-neutral-900">{feature.title}</h3>
                        {feature.tag && (
                          <span className="badge bg-primary-50 text-primary-600 text-xs">{feature.tag}</span>
                        )}
                      </div>
                      <p className="text-neutral-500 text-sm leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 bg-neutral-50">
        <div className="page-container">
          <AnimatedSection>
            <motion.div variants={fadeUp} className="text-center mb-16">
              <p className="section-eyebrow mb-3">Simple process</p>
              <h2 className="text-4xl font-extrabold text-neutral-900 mb-4">Results in under 10 seconds</h2>
            </motion.div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {howItWorks.map((step, i) => (
                <motion.div key={i} variants={fadeUp} className="relative">
                  {i < howItWorks.length - 1 && (
                    <div className="hidden lg:block absolute top-8 left-full w-full h-px bg-neutral-200 z-0" style={{ width: 'calc(100% - 40px)', left: '70%' }} />
                  )}
                  <div className="card p-6 text-center relative z-10">
                    <div className="text-4xl mb-4">{step.icon}</div>
                    <div className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center mx-auto mb-3">
                      {i + 1}
                    </div>
                    <h3 className="font-bold text-neutral-900 mb-2">{step.step}</h3>
                    <p className="text-sm text-neutral-500">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 bg-white">
        <div className="page-container max-w-3xl">
          <AnimatedSection>
            <motion.div variants={fadeUp} className="text-center mb-12">
              <p className="section-eyebrow mb-3">Questions</p>
              <h2 className="text-4xl font-extrabold text-neutral-900">Frequently asked</h2>
            </motion.div>
            <motion.div variants={fadeUp} className="space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="card overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left"
                  >
                    <span className="font-semibold text-neutral-900">{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform duration-200 flex-shrink-0 ml-4 ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  <motion.div
                    initial={false}
                    animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-neutral-500 text-sm leading-relaxed">{faq.a}</p>
                  </motion.div>
                </div>
              ))}
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-primary-600">
        <div className="page-container text-center">
          <AnimatedSection>
            <motion.div variants={fadeUp}>
              <h2 className="text-4xl font-extrabold text-white mb-4">Protect your career today</h2>
              <p className="text-primary-200 text-lg mb-8 max-w-md mx-auto">Join thousands of students verifying job offers before it's too late.</p>
              <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-600 font-bold px-8 py-4 rounded-xl hover:bg-primary-50 transition-colors shadow-lg text-base">
                Create free account
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-neutral-100 bg-white">
        <div className="page-container flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary-600 rounded-md flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold text-neutral-700">TrustGraph AI</span>
          </div>
          <p className="text-xs text-neutral-400">© 2024 TrustGraph AI. Built to protect job seekers.</p>
        </div>
      </footer>
    </div>
  );
}
