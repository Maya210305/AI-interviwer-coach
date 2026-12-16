// client/src/pages/LandingPage.jsx — Clean marketing landing page
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Brain, Target, Trophy, BarChart3, FileText,
  ChevronRight, Star, Check, ArrowRight, Sparkles,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

function AnimatedSection({ children, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      variants={stagger}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Questions',
    desc: 'Google Gemini generates tailored questions based on your target role, difficulty level, and interview type.',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Target,
    title: 'Instant Scoring',
    desc: 'Every answer is evaluated across communication, technical accuracy, and confidence metrics.',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: FileText,
    title: 'Resume Intelligence',
    desc: 'Upload your PDF resume and let AI craft questions that highlight your specific experience and skills.',
    gradient: 'from-orange-500 to-red-500',
  },
  {
    icon: BarChart3,
    title: 'Performance Analytics',
    desc: 'Track your progress over time with detailed charts and identify your strongest and weakest areas.',
    gradient: 'from-green-500 to-teal-500',
  },
  {
    icon: MessageSquare,
    title: '24/7 AI Coach Chat',
    desc: 'Ask follow-up questions, refine STAR stories, and get personalized coaching anytime.',
    gradient: 'from-yellow-500 to-orange-500',
  },
  {
    icon: Trophy,
    title: 'Model Answers',
    desc: 'See what a 10/10 answer looks like with AI-crafted exemplary responses for every question.',
    gradient: 'from-indigo-500 to-purple-500',
  },
];

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Software Engineer @ Google',
    avatar: 'SC',
    text: 'InterviewAI transformed my interview prep. The personalized feedback helped me land my dream job after just 2 weeks of practice!',
    stars: 5,
  },
  {
    name: 'Marcus Johnson',
    role: 'Product Manager @ Meta',
    avatar: 'MJ',
    text: 'The behavioral interview module is incredibly realistic. I went from nervous rambling to crisp STAR stories and 3 simultaneous offers.',
    stars: 5,
  },
  {
    name: 'Priya Patel',
    role: 'Data Scientist @ Netflix',
    avatar: 'PP',
    text: 'As a career changer, I needed structured practice and real evaluation. Having model answers after every question made a huge difference.',
    stars: 5,
  },
];

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Perfect for trying out InterviewAI',
    features: ['Mock interviews', 'Instant AI evaluation', 'HR & Behavioral types', 'AI Coach Chat'],
    cta: 'Get Started',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month',
    desc: 'For serious job seekers',
    features: [
      'Unlimited interviews',
      'All interview types',
      'Resume personalization',
      'Detailed AI feedback',
      'PDF reports',
      'Performance analytics',
    ],
    cta: 'Start Free',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: '$79',
    period: 'per month',
    desc: 'For teams and organizations',
    features: [
      'Everything in Pro',
      'Team management',
      'Custom job roles',
      'API access',
      'Dedicated support',
    ],
    cta: 'Get Started',
    highlighted: false,
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const primaryTarget = isAuthenticated ? '/dashboard' : '/signup';

  return (
    <div className="min-h-screen bg-white dark:bg-dark-900 text-gray-900 dark:text-gray-100">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-dark-900 text-white py-28">
        <div className="orb w-96 h-96 bg-primary-600 top-1/4 -left-48" />
        <div className="orb w-96 h-96 bg-purple-700 bottom-1/4 -right-48" />
        <div className="orb w-64 h-64 bg-blue-500 top-10 right-1/3" />

        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 text-center max-w-5xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-6 backdrop-blur-sm"
          >
            <Sparkles className="w-4 h-4 text-yellow-400" />
            Powered by Google Gemini
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-7xl font-extrabold leading-tight mb-6 tracking-tight"
          >
            Ace Every{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6)' }}
            >
              Interview
            </span>{' '}
            with AI
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Practice with personalized AI interview questions, get instant scoring,
            detailed feedback, and 24/7 AI coaching — all tailored to your resume and target role.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link to={primaryTarget} id="hero-signup-btn" className="btn-primary text-base px-8 py-4 shadow-glow-lg">
              {isAuthenticated ? 'Go to Dashboard' : 'Start Practicing Free'}
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-xl font-semibold border border-white/20 text-white bg-white/10 hover:bg-white/20 text-base px-8 py-4 transition-all"
            >
              See How It Works
              <ChevronRight className="w-5 h-5" />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-gray-400"
          >
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['SC', 'MJ', 'PP', 'AR'].map((init) => (
                  <div
                    key={init}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 border-2 border-dark-900 flex items-center justify-center text-xs font-bold text-white"
                  >
                    {init}
                  </div>
                ))}
              </div>
              <span>50,000+ interviews completed</span>
            </div>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              ))}
              <span className="ml-1">4.9/5 rating</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats Banner ──────────────────────────────────────────────────── */}
      <section className="py-12 border-y border-gray-200/60 dark:border-white/5 bg-gray-50 dark:bg-dark-800/30">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '50K+', label: 'Mock Interviews' },
            { value: '94%', label: 'Success Rate' },
            { value: '3 Modes', label: 'Tech, Behavioral, HR' },
            { value: '4.9★', label: 'User Rating' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-extrabold gradient-text">{stat.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section id="features" className="section">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="text-center mb-14">
            <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">Features</span>
            <h2 className="text-3xl md:text-5xl font-extrabold mt-2 mb-4 text-gray-900 dark:text-white">
              Everything you need to <span className="gradient-text">succeed</span>
            </h2>
            <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Our AI-powered platform covers every aspect of interview preparation, from tailored questions to detailed performance analytics.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="glass-card p-6 group border border-gray-200/70 dark:border-white/5"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-md group-hover:scale-105 transition-transform duration-200`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100">{feature.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ── How It Works ──────────────────────────────────────────────────── */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 md:px-8 my-8">
        <div className="bg-gray-50 dark:bg-dark-800/40 border border-gray-200/60 dark:border-white/5 rounded-3xl px-6 md:px-12 py-16">
          <AnimatedSection>
            <motion.div variants={fadeUp} className="text-center mb-14">
              <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">Process</span>
              <h2 className="text-3xl md:text-4xl font-extrabold mt-2 text-gray-900 dark:text-white">How It Works</h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { step: '01', icon: FileText, title: 'Upload Resume', desc: 'Drop your PDF resume for personalized AI-generated questions' },
                { step: '02', icon: Target, title: 'Choose Setup', desc: 'Select your target role, difficulty, and interview style' },
                { step: '03', icon: MessageSquare, title: 'Practice Live', desc: 'Answer AI questions one at a time with a live timer' },
                { step: '04', icon: Trophy, title: 'Get Feedback', desc: 'Receive scores, model answers, and improvement tips' },
              ].map((item) => (
                <motion.div key={item.step} variants={fadeUp} className="text-center flex flex-col items-center">
                  <div className="relative w-16 h-16 mb-5">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-glow-blue">
                      <item.icon className="w-7 h-7 text-white" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white dark:bg-dark-900 border-2 border-primary-500 flex items-center justify-center text-xs font-bold text-primary-600 dark:text-primary-400 shadow-sm">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xs">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────────────── */}
      <section id="testimonials" className="section">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="text-center mb-14">
            <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">Testimonials</span>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-2 text-gray-900 dark:text-white">
              Loved by job seekers <span className="gradient-text">worldwide</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div
                key={t.name}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className="glass-card p-6 border border-gray-200/70 dark:border-white/5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(t.stars)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
                    "{t.text}"
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-gray-900 dark:text-gray-100">{t.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────────────── */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 md:px-8 my-8">
        <div className="bg-gray-50 dark:bg-dark-800/40 border border-gray-200/60 dark:border-white/5 rounded-3xl px-6 md:px-12 py-16">
          <AnimatedSection>
            <motion.div variants={fadeUp} className="text-center mb-14">
              <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">Pricing</span>
              <h2 className="text-3xl md:text-4xl font-extrabold mt-2 text-gray-900 dark:text-white">
                Simple, transparent <span className="gradient-text">pricing</span>
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mt-3">No hidden fees. Cancel anytime.</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {plans.map((plan) => (
                <motion.div
                  key={plan.name}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className={`relative rounded-2xl p-6 flex flex-col ${
                    plan.highlighted
                      ? 'bg-gradient-to-br from-primary-600 to-purple-700 text-white shadow-glow-lg'
                      : 'glass-card border border-gray-200/70 dark:border-white/5'
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-yellow-400 text-yellow-950 text-xs font-bold rounded-full shadow">
                      Most Popular
                    </div>
                  )}

                  <div className={`text-sm font-semibold mb-1 ${plan.highlighted ? 'text-blue-200' : 'text-primary-600 dark:text-primary-400'}`}>
                    {plan.name}
                  </div>
                  <div className="flex items-end gap-1 mb-1">
                    <span className="text-4xl font-extrabold">{plan.price}</span>
                    <span className={`text-sm pb-1 ${plan.highlighted ? 'text-blue-200' : 'text-gray-500 dark:text-gray-400'}`}>
                      /{plan.period}
                    </span>
                  </div>
                  <p className={`text-sm mb-6 ${plan.highlighted ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
                    {plan.desc}
                  </p>

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <Check className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-green-300' : 'text-green-500'}`} />
                        <span className={plan.highlighted ? 'text-blue-50' : 'text-gray-600 dark:text-gray-300'}>
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={primaryTarget}
                    id={`pricing-${plan.name.toLowerCase()}-btn`}
                    className={`block text-center py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 mt-auto ${
                      plan.highlighted
                        ? 'bg-white text-primary-700 hover:bg-blue-50 shadow-md'
                        : 'btn-primary w-full'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="section">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary-600 to-purple-700 text-white text-center py-16 px-8"
        >
          <div className="orb w-64 h-64 bg-white top-0 right-0" style={{ opacity: 0.06 }} />
          <div className="orb w-64 h-64 bg-white bottom-0 left-0" style={{ opacity: 0.06 }} />

          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4">
              Ready to land your dream job?
            </h2>
            <p className="text-blue-100 text-base md:text-lg mb-8 max-w-xl mx-auto">
              Start practicing with tailored AI questions, real-time evaluation, and 24/7 AI coaching today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to={primaryTarget}
                id="cta-signup-btn"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-primary-700 rounded-xl font-bold hover:bg-blue-50 transition-all duration-200 shadow-lg"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Start Free'} <ArrowRight className="w-5 h-5" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 border border-white/30 text-white rounded-xl font-bold hover:bg-white/20 transition-all duration-200"
                >
                  Already have an account?
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
