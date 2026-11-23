// client/src/components/Footer.jsx — Site footer
import { Link } from 'react-router-dom';
import { Brain, Globe, MessageCircle, Link2, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200/50 dark:border-white/5 bg-gray-50 dark:bg-dark-800/50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="gradient-text">InterviewAI</span>
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed">
              Ace your next interview with personalized AI coaching. Practice, improve, and land your dream job.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a href="#" aria-label="GitHub" className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-500 dark:text-gray-400 transition-colors">
                <Globe className="w-5 h-5" />
              </a>
              <a href="#" aria-label="Twitter" className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-500 dark:text-gray-400 transition-colors">
                <MessageCircle className="w-5 h-5" />
              </a>
              <a href="#" aria-label="LinkedIn" className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-500 dark:text-gray-400 transition-colors">
                <Link2 className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-4">Product</h4>
            <ul className="space-y-2">
              {['Features', 'Pricing', 'Dashboard', 'Resume Upload'].map(item => (
                <li key={item}>
                  <a href="#" className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-4">Legal</h4>
            <ul className="space-y-2">
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(item => (
                <li key={item}>
                  <a href="#" className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-200/50 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-400 dark:text-gray-500">
          <p>© {new Date().getFullYear()} InterviewAI. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" /> for job seekers everywhere
          </p>
        </div>
      </div>
    </footer>
  );
}
