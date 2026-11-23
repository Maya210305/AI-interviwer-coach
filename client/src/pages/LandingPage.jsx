// client/src/pages/LandingPage.jsx — Full marketing landing page
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Brain, Zap, Target, Trophy, BarChart3, FileText,
  ChevronRight, Star, Check, ArrowRight, Sparkles,
  MessageSquare, Shield, Clock
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// ─── Animation Variants ───────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

// ─── Section animation wrapper ────────────────────────────────────────────────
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

// ─── Features Data ────────────────────────────────────────────────────────────
const features = [
  {
    icon: Brain,
    title: 'AI-Powered Questions',
    desc: 'GPT-4o generates tailored questions based on your target role, difficulty level, and interview type.',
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
    desc: 'Upload your resume and let AI craft questions that highlight your specific experience and skills.',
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
    title: 'Detailed Feedback',
    desc: 'Get expert-level feedback explaining why your answer received its score and how to improve.',
    gradient: 'from-yellow-500 to-orange-500',
  },
  {
    icon: Trophy,
    title: 'Model Answers',
    desc: "See what a perfect answer looks like. Learn from AI-crafted exemplary responses for every question.",
    gradient: 'from-indigo-500 to-purple-500',
  },
];

// ─── Testimonials ─────────────────────────────────────────────────────────────
const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Software Engineer @ Google',
    avatar: 'SC',
    text: 'InterviewAI transformed my interview prep. The personalized feedback helped me land my dream job at Google after just 2 weeks of practice!',
    stars: 5,
  },
  {
    name: 'Marcus Johnson',
    role: 'Product Manager @ Meta',
    avatar: 'MJ',
    text: "The behavioral interview module is incredibly realistic. I went from bombing interviews to getting 3 offers simultaneously. The AI coaching is next level.",
    stars: 5,
  },
  {
    name: 'Priya Patel',
    role: 'Data Scientist @ Netflix',
    avatar: 'PP',
    text: 'As a career changer, I was terrified of technical interviews. InterviewAI gave me structured practice and the confidence I needed. Worth every penny.',
    stars: 5,
  },
];

// ─── Pricing ──────────────────────────────────────────────────────────────────
const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Perfect for trying out InterviewAI',
    features: ['5 interviews/month', 'Basic feedback', 'HR interview type', 'Email support'],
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
      'Priority support',
    ],
    cta: 'Start Free Trial',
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
      'SSO / SAML',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-dark-900">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-dark-900 text-white">
        {/* Animated background orbs */}
        <div className="orb w-96 h-96 bg-primary-600 top-1/4 -left-48" />
        <div className="orb w-96 h-96 bg-purple-700 bottom-1/4 -right-48" />
        <div className="orb w-64 h-64 bg-blue-500 top-10 right-1/3" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 text-center max-w-5xl mx-auto px-4 pt-24">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-6 backdrop-blur-sm"
          >
            <Sparkles className="w-4 h-4 text-yellow-400" />
            Powered by GPT-4o
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold leading-tight mb-6"
          >
            Ace Every{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6)' }}
            >
              Interview
            </span>
            {' '}with AI
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Practice with personalized AI interview questions, get instant feedback, 
            detailed scoring, and expert improvement tips — all tailored to your dream role.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link to="/signup" id="hero-signup-btn" className="btn-primary text-base px-8 py-4 shadow-glow-lg">
              Start Practicing Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#features" className="btn-secondary border-white/20 text-white bg-white/10 hover:bg-white/20 text-base px-8 py-4">
              See How It Works
              <ChevronRight className="w-5 h-5" />
            </a>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-gray-400"
          >
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['SC', 'MJ', 'PP', 'AR'].map(init => (
                  <div key={init} className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 border-2 border-dark-900 flex items-center justify-center text-xs font-bold text-white">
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

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center pt-2"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-white" />
        </motion.div>
      </section>

      {/* ── Stats Banner ──────────────────────────────────────────────────── */}
      <section className="py-12 border-y border-gray-200/50 dark:border-white/5 bg-gray-50 dark:bg-dark-800/30">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '50K+', label: 'Mock Interviews' },
            { value: '94%', label: 'Success Rate' },
            { value: '8 Types', label: 'Interview Modes' },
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
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">Features</span>
            <h2 className="text-4xl md:text-5xl font-extrabold mt-2 mb-4">
              Everything you need to{' '}
              <span className="gradient-text">succeed</span>
            </h2>
            <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Our AI-powered platform covers every aspect of interview preparation, from question practice to detailed performance analysis.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="glass-card p-6 group cursor-default"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100">{feature.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ── How It Works ──────────────────────────────────────────────────── */}
      <section className="section bg-gray-50 dark:bg-dark-800/30 rounded-3xl">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">Process</span>
            <h2 className="text-4xl font-extrabold mt-2">How It Works</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-primary-500 to-purple-500 opacity-30" />

            {[
              { step: '01', icon: FileText, title: 'Upload Resume', desc: 'Drop your PDF resume for personalized AI-generated questions' },
              { step: '02', icon: Target, title: 'Choose Setup', desc: 'Select role, difficulty, and interview type' },
              { step: '03', icon: MessageSquare, title: 'Practice', desc: 'Answer AI questions one at a time with a live timer' },
              { step: '04', icon: Trophy, title: 'Get Feedback', desc: 'Receive scores, detailed feedback, and improvement tips' },
            ].map((step) => (
              <motion.div key={step.step} variants={fadeUp} className="text-center relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-glow-blue">
                  <step.icon className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-dark-900 border-2 border-primary-500 flex items-center justify-center text-xs font-bold text-primary-400">
                  {step.step}
                </div>
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────────────── */}
      <section id="testimonials" className="section">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">Testimonials</span>
            <h2 className="text-4xl font-extrabold mt-2">
              Loved by job seekers{' '}
              <span className="gradient-text">worldwide</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div
                key={t.name}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className="glass-card p-6"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(t.stars)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
                  "{t.text}"
                </p>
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
      <section id="pricing" className="section bg-gray-50 dark:bg-dark-800/30 rounded-3xl">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">Pricing</span>
            <h2 className="text-4xl font-extrabold mt-2">
              Simple, transparent{' '}
              <span className="gradient-text">pricing</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3">No hidden fees. Cancel anytime.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className={`relative rounded-2xl p-6 ${
                  plan.highlighted
                    ? 'bg-gradient-to-br from-primary-600 to-purple-700 text-white shadow-glow-lg'
                    : 'glass-card'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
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

                <ul className="space-y-3 mb-8">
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
                  to="/signup"
                  id={`pricing-${plan.name.toLowerCase()}-btn`}
                  className={`block text-center py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 ${
                    plan.highlighted
                      ? 'bg-white text-primary-700 hover:bg-blue-50 shadow-md'
                      : 'btn-primary'
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="section">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary-600 to-purple-700 text-white text-center py-20 px-8"
        >
          <div className="orb w-64 h-64 bg-white top-0 right-0" style={{ opacity: 0.05 }} />
          <div className="orb w-64 h-64 bg-white bottom-0 left-0" style={{ opacity: 0.05 }} />

          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
              Ready to land your dream job?
            </h2>
            <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
              Join 50,000+ professionals who improved their interview skills with InterviewAI. Start for free today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup" id="cta-signup-btn" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-primary-700 rounded-xl font-bold hover:bg-blue-50 transition-all duration-200 shadow-lg">
                Start Free <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 border border-white/30 text-white rounded-xl font-bold hover:bg-white/20 transition-all duration-200">
                Already have an account?
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
