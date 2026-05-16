import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | strong | moderate | weak

  useEffect(() => {
    if (user?.role !== 'recruiter') {
      navigate('/dashboard');
      return;
    }
    const fetchCandidates = async () => {
      try {
        const res = await api.get('/resume/recruiter/all');
        setCandidates(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCandidates();
  }, [user, navigate]);

  const getScoreInfo = (score) => {
    if (score >= 75) return { label: 'Strong', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' };
    if (score >= 50) return { label: 'Moderate', color: 'bg-amber-50 text-amber-700 border-amber-100' };
    return { label: 'Weak', color: 'bg-red-50 text-red-600 border-red-100' };
  };

  const filtered = candidates.filter((c) => {
    const matchSearch =
      !search ||
      c.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.jobTitle?.toLowerCase().includes(search.toLowerCase());

    const matchFilter =
      filter === 'all' ||
      (filter === 'strong' && c.atsScore >= 75) ||
      (filter === 'moderate' && c.atsScore >= 50 && c.atsScore < 75) ||
      (filter === 'weak' && c.atsScore < 50);

    return matchSearch && matchFilter;
  });

  const totalCandidates = candidates.length;
  const strongCandidates = candidates.filter((c) => c.atsScore >= 75).length;
  const avgScore = candidates.length
    ? Math.round(candidates.reduce((sum, c) => sum + c.atsScore, 0) / candidates.length)
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Candidate Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">All candidates ranked by ATS score</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Applicants', value: totalCandidates },
          { label: 'Strong Matches (75+)', value: strongCandidates },
          { label: 'Average ATS Score', value: `${avgScore}%` },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-sm text-slate-400">{s.label}</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          type="text"
          placeholder="Search by name or job title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
        <div className="flex gap-2">
          {['all', 'strong', 'moderate', 'weak'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all capitalize ${
                filter === f
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'border-slate-200 text-slate-600 hover:border-slate-400'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Candidates Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400">No candidates found</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Candidate
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Job Title
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    ATS Score
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Match
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Skills Matched
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((c, index) => {
                  const scoreInfo = getScoreInfo(c.atsScore);
                  return (
                    <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="text-sm font-mono font-medium text-slate-400">#{index + 1}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center">
                            {c.userId?.name?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">{c.userId?.name || 'Unknown'}</p>
                            <p className="text-xs text-slate-400">{c.userId?.email || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-700 max-w-[160px] truncate">{c.jobTitle || '—'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-100 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full bg-slate-800"
                              style={{ width: `${c.atsScore}%` }}
                            />
                          </div>
                          <span className="text-sm font-semibold text-slate-900">{c.atsScore}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${scoreInfo.color}`}>
                          {scoreInfo.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-600">
                          {c.matchedSkills?.length || 0} / {(c.matchedSkills?.length || 0) + (c.missingSkills?.length || 0)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-400">
                          {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
