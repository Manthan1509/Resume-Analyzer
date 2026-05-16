import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import ScoreGauge from '../components/ScoreGauge';

export default function Results() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const res = await api.get(`/resume/${id}`);
        setAnalysis(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load analysis');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Delete this analysis?')) return;
    try {
      await api.delete(`/resume/${id}`);
      navigate('/dashboard');
    } catch {
      alert('Failed to delete');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          <p className="text-slate-500 text-sm">Loading results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="card p-8 text-center">
          <p className="text-red-500">{error}</p>
          <Link to="/dashboard" className="btn-primary mt-4 inline-flex">← Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const { jobTitle, atsScore, summary, matchedSkills, missingSkills, suggestions, optimizedKeywords, createdAt } = analysis;

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <Link to="/dashboard" className="text-sm text-slate-400 hover:text-slate-700 transition-colors inline-flex items-center gap-1 mb-2">
            ← Back
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">{jobTitle || 'Analysis Results'}</h1>
          <p className="text-slate-400 text-sm mt-1">
            {new Date(createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button onClick={handleDelete} className="text-sm text-slate-400 hover:text-red-500 transition-colors">
          Delete
        </button>
      </div>

      {/* ATS Score + Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="card p-6 flex flex-col items-center justify-center">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">ATS Score</p>
          <ScoreGauge score={atsScore} />
        </div>

        <div className="card p-6 md:col-span-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">AI Assessment</p>
          <p className="text-slate-700 leading-relaxed text-sm">{summary}</p>

          <div className="grid grid-cols-2 gap-4 mt-5 pt-5 border-t border-slate-100">
            <div>
              <p className="text-2xl font-bold text-emerald-600">{matchedSkills.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Matched Skills</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-500">{missingSkills.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Missing Skills</p>
            </div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {/* Matched Skills */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <p className="text-sm font-semibold text-slate-700">Matched Skills</p>
          </div>
          {matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {matchedSkills.map((skill, i) => (
                <span key={i} className="skill-tag-green">{skill}</span>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">No matching skills found</p>
          )}
        </div>

        {/* Missing Skills */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <p className="text-sm font-semibold text-slate-700">Missing Skills</p>
          </div>
          {missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {missingSkills.map((skill, i) => (
                <span key={i} className="skill-tag-red">{skill}</span>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">Great! No critical skills missing</p>
          )}
        </div>
      </div>

      {/* AI Suggestions */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <p className="text-sm font-semibold text-slate-700">AI Improvement Suggestions</p>
        </div>
        <ol className="space-y-3">
          {suggestions.map((suggestion, i) => (
            <li key={i} className="flex gap-3 items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <p className="text-slate-700 text-sm leading-relaxed">{suggestion}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Keywords to Add */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-violet-500" />
          <p className="text-sm font-semibold text-slate-700">Keywords to Add to Your Resume</p>
          <span className="text-xs text-slate-400 ml-auto">Add these to improve ATS ranking</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {optimizedKeywords.map((kw, i) => (
            <span key={i} className="skill-tag-blue">{kw}</span>
          ))}
        </div>
      </div>

      {/* Action */}
      <div className="mt-8 text-center">
        <Link to="/analyze" className="btn-primary inline-flex">
          Analyze Another Resume
        </Link>
      </div>
    </div>
  );
}
