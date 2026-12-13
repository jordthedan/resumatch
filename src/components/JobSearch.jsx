import { useState } from 'react';
import { fetchJobs, SOURCES } from '../lib/jobSources';
import { scoreMatch } from '../lib/matcher';
import { aiScoreMatch } from '../lib/aiMatcher';

export default function JobSearch({ resume, savedJobs, onSaveJob, apiKey, aiEnabled }) {
  const [query, setQuery] = useState('');
  const [selectedSources, setSelectedSources] = useState(SOURCES.map((s) => s.id));
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const [aiResults, setAiResults] = useState({});
  const [aiLoadingId, setAiLoadingId] = useState(null);

  const savedIds = new Set(savedJobs.map((j) => j.id));

  function toggleSource(id) {
    setSelectedSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  async function handleSearch(e) {
    e.preventDefault();
    if (selectedSources.length === 0) return;
    setLoading(true);
    setErrors([]);
    try {
      const { jobs: fetched, errors: fetchErrors } = await fetchJobs(selectedSources, query.trim());
      const scored = fetched
        .map((j) => ({ ...j, match: scoreMatch(resume.text, `${j.title} ${j.description}`) }))
        .sort((a, b) => b.match.score - a.match.score);
      setJobs(scored);
      setErrors(fetchErrors);
    } catch (e) {
      setErrors([{ source: 'all', error: e.message }]);
    } finally {
      setLoading(false);
    }
  }

  async function handleAiScore(job) {
    if (!apiKey) return;
    setAiLoadingId(job.id);
    try {
      const result = await aiScoreMatch(apiKey, resume.text, job);
      setAiResults((prev) => ({ ...prev, [job.id]: result }));
    } catch (e) {
      setAiResults((prev) => ({ ...prev, [job.id]: { error: e.message } }));
    } finally {
      setAiLoadingId(null);
    }
  }

  const hasResume = resume.text.trim().length > 0;

  return (
    <div className="panel">
      <h2>Find jobs</h2>
      {!hasResume && (
        <p className="error">Add your resume on the Resume tab first to see match scores.</p>
      )}
      <form onSubmit={handleSearch} className="row">
        <input
          type="text"
          placeholder="Search term (e.g. 'frontend engineer')"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>
      <div className="row sources">
        {SOURCES.map((s) => (
          <label key={s.id} className="checkbox">
            <input
              type="checkbox"
              checked={selectedSources.includes(s.id)}
              onChange={() => toggleSource(s.id)}
            />
            {s.label}
          </label>
        ))}
      </div>
      {errors.length > 0 && (
        <ul className="error">
          {errors.map((e, i) => (
            <li key={i}>
              {e.source}: {e.error}
            </li>
          ))}
        </ul>
      )}

      <div className="job-list">
        {jobs.map((job) => (
          <div className="job-card" key={job.id}>
            <div className="job-card-header">
              <div>
                <a href={job.url} target="_blank" rel="noreferrer">
                  <strong>{job.title}</strong>
                </a>
                <div className="muted">
                  {job.company} &middot; {job.location} &middot; {job.source}
                </div>
              </div>
              <div className="score-badge" data-level={scoreLevel(job.match.score)}>
                {job.match.score}%
              </div>
            </div>
            <details>
              <summary>Why this score</summary>
              <p className="muted">
                Matched: {job.match.matched.join(', ') || 'none'}
              </p>
              <p className="muted">
                Missing from your resume: {job.match.missing.join(', ') || 'none'}
              </p>
            </details>
            <div className="row">
              <button
                onClick={() => onSaveJob({ ...job, status: 'interested', score: job.match.score })}
                disabled={savedIds.has(job.id)}
              >
                {savedIds.has(job.id) ? 'Saved' : 'Save to tracker'}
              </button>
              {aiEnabled && apiKey && (
                <button onClick={() => handleAiScore(job)} disabled={aiLoadingId === job.id}>
                  {aiLoadingId === job.id ? 'Asking AI…' : 'AI score'}
                </button>
              )}
            </div>
            {aiResults[job.id] && (
              <div className="ai-result">
                {aiResults[job.id].error ? (
                  <p className="error">AI error: {aiResults[job.id].error}</p>
                ) : (
                  <>
                    <p>
                      <strong>AI score: {aiResults[job.id].score}%</strong> &mdash;{' '}
                      {aiResults[job.id].summary}
                    </p>
                    <p className="muted">Strengths: {(aiResults[job.id].strengths || []).join(', ')}</p>
                    <p className="muted">Gaps: {(aiResults[job.id].gaps || []).join(', ')}</p>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function scoreLevel(score) {
  if (score >= 60) return 'high';
  if (score >= 30) return 'mid';
  return 'low';
}
