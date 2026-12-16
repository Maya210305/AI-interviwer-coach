// client/src/pages/ResumeUpload.jsx — PDF resume upload and parsing page
import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import {
  Upload, FileText, CheckCircle, AlertCircle,
  User, Briefcase, GraduationCap, Code, ArrowRight, Trash2, RefreshCw
} from 'lucide-react';
import { uploadResume, getResume, deleteResume } from '../services/api';
import { useInterview } from '../contexts/InterviewContext';
import Navbar from '../components/Navbar';
import { InlineSpinner } from '../components/LoadingSpinner';

export default function ResumeUpload() {
  const navigate = useNavigate();
  const { actions } = useInterview();

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getResume()
      .then((res) => {
        if (res?.resume) {
          setResult(res.resume);
          actions.setSetup({ resumeText: res.resume.rawText || '' });
        }
      })
      .catch(() => {});
  }, []);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    if (rejectedFiles.length > 0) {
      setError('Only PDF files are accepted (max 10MB).');
      return;
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await uploadResume(file);
      setResult(res);
      // Store resume text in interview context for personalized questions
      // Server returns rawText at top level (res.rawText), not inside res.parsed
      actions.setSetup({ resumeText: res.rawText || '' });
    } catch (err) {
      setError(err.message || 'Failed to parse resume. Please try a different PDF.');
    } finally {
      setUploading(false);
    }
  };

  const handleReset = async () => {
    if (result) {
      await deleteResume().catch(() => {});
      actions.setSetup({ resumeText: '' });
    }
    setFile(null);
    setResult(null);
    setError('');
  };

  const sections = [
    { key: 'name', icon: User, label: 'Name' },
    { key: 'summary', icon: FileText, label: 'Summary / Objective' },
    { key: 'experience', icon: Briefcase, label: 'Experience' },
    { key: 'education', icon: GraduationCap, label: 'Education' },
    { key: 'skills', icon: Code, label: 'Skills' },
    { key: 'projects', icon: Code, label: 'Projects' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 md:px-8 pt-24 pb-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
            Upload Your Resume
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Our AI will analyze your resume to create personalized interview questions tailored to your experience.
          </p>
        </motion.div>

        {/* Dropzone */}
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div
                {...getRootProps()}
                id="resume-dropzone"
                className={`glass-card border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-200 ${
                  isDragActive
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 scale-[1.01]'
                    : 'border-gray-300 dark:border-white/10 hover:border-primary-400 dark:hover:border-primary-600'
                }`}
              >
                <input {...getInputProps()} id="resume-file-input" />

                <motion.div
                  animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-glow-blue"
                >
                  <Upload className="w-8 h-8 text-white" />
                </motion.div>

                {isDragActive ? (
                  <p className="text-primary-600 dark:text-primary-400 font-semibold">
                    Drop your PDF here!
                  </p>
                ) : (
                  <>
                    <p className="text-gray-700 dark:text-gray-200 font-semibold text-lg mb-1">
                      Drop your resume here
                    </p>
                    <p className="text-gray-400 text-sm mb-4">
                      or click to browse — PDF only, max 10MB
                    </p>
                    <span className="btn-secondary text-sm py-2 px-4 inline-flex">
                      Browse File
                    </span>
                  </>
                )}
              </div>

              {/* Selected file preview */}
              <AnimatePresence>
                {file && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-4 glass-card p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-red-500" />
                      </div>
                      <div>
                        <div className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate max-w-[200px]">
                          {file.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {(file.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleReset}
                        id="remove-file-btn"
                        className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-colors"
                        aria-label="Remove file"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleUpload}
                        disabled={uploading}
                        id="upload-btn"
                        className="btn-primary text-sm py-2"
                      >
                        {uploading ? (
                          <><InlineSpinner className="w-4 h-4" /> Parsing...</>
                        ) : (
                          <>Parse Resume</>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-600 dark:text-red-400"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </motion.div>
              )}

              {/* Skip option */}
              <div className="mt-6 text-center">
                <p className="text-xs text-gray-400 mb-2">Don't have your resume handy?</p>
                <button
                  onClick={() => navigate('/setup')}
                  id="skip-resume-btn"
                  className="text-primary-600 dark:text-primary-400 text-sm font-semibold hover:underline"
                >
                  Skip and use job role only →
                </button>
              </div>
            </motion.div>
          ) : (
            /* ── Parsed Result ─────────────────────────────────────────────────── */
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Success banner */}
              <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl mb-6">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-green-700 dark:text-green-400">
                    Resume parsed successfully!
                  </div>
                  <div className="text-xs text-green-600 dark:text-green-500">
                    {result.charCount.toLocaleString()} characters extracted from {result.fileName}
                  </div>
                </div>
              </div>

              {/* Parsed sections */}
              <div className="space-y-4">
                {sections.map(({ key, icon: Icon, label }) =>
                  result.parsed?.[key] ? (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="glass-card p-5"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                          <Icon className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{label}</span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">
                        {result.parsed[key]}
                      </p>
                    </motion.div>
                  ) : null
                )}
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleReset}
                  id="reupload-btn"
                  className="btn-secondary flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" /> Upload Different Resume
                </button>
                <button
                  onClick={() => navigate('/setup')}
                  id="continue-to-setup-btn"
                  className="btn-primary flex-1 sm:flex-none"
                >
                  Continue to Interview Setup
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
