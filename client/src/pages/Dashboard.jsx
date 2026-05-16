import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const ScoreBadge = ({ score }) => {
  const color =
    score >= 75 ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
    : score >= 50 ? 'bg-amber-50 text-amber-700 border-amber-100'
    : 'bg-red-50 text-red-600 border-red-100';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-semibold border ${color}`}>
      {score}%
    </span>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/resume/history');
        setAnalyses(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const avgScore = analyses.length
    ? Math.round(analyses.reduce((sum, a) => sum + a.atsScore, 0) / analyses.length)
    : 0;

  const bestScore = analyses.length ? Math.max(...analyses.map((a) => a.atsScore)) : 0;

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      {/* Greeting */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hello, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-slate-500 text-sm mt-1">Here's a summary of your resume analyses</p>
        </div>
        <Link to="/analyze" className="btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Analysis
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Analyses', value: analyses.length, suffix: '' },
          { label: 'Average ATS Score', value: avgScore, suffix: '%' },
          { label: 'Best Score', value: bestScore, suffix: '%' },
        ].map((stat) => (
          <div key={stat.label} className="card p-5">
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">
              {stat.value}<span className="text-lg text-slate-400">{stat.suffix}</span>
            </p>
          </div>
        ))}
      </div>

      {/* Analysis History */}
      <div className="card">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Analysis History</h2>
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          </div>
        ) : analyses.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-slate-500 font-medium">No analyses yet</p>
            <p className="text-slate-400 text-sm mt-1">Upload your resume to get started</p>
            <Link to="/analyze" className="btn-primary inline-flex mt-4">
              Analyze Your Resume
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {analyses.map((a) => (
              <Link
                key={a._id}
                to={`/results/${a._id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate">{a.jobTitle || 'Untitled Analysis'}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-400">
                      {new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-xs text-emerald-600">{a.matchedSkills?.length || 0} matched</span>
                    <span className="text-xs text-red-500">{a.missingSkills?.length || 0} missing</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <ScoreBadge score={a.atsScore} />
                  <svg className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
