const STATUSES = ['interested', 'applied', 'interview', 'offer', 'rejected'];

export default function SavedJobs({ savedJobs, onUpdateJob, onRemoveJob }) {
  const sorted = [...savedJobs].sort((a, b) => (b.score || 0) - (a.score || 0));

  return (
    <div className="panel">
      <h2>Tracker</h2>
      {sorted.length === 0 && <p className="muted">No saved jobs yet. Save some from the Search tab.</p>}
      <div className="job-list">
        {sorted.map((job) => (
          <div className="job-card" key={job.id}>
            <div className="job-card-header">
              <div>
                <a href={job.url} target="_blank" rel="noreferrer">
                  <strong>{job.title}</strong>
                </a>
                <div className="muted">
                  {job.company} &middot; {job.location}
                </div>
              </div>
              <div className="score-badge" data-level={scoreLevel(job.score)}>
                {job.score ?? '?'}%
              </div>
            </div>
            <div className="row">
              <select
                value={job.status}
                onChange={(e) => onUpdateJob({ ...job, status: e.target.value })}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button onClick={() => onRemoveJob(job.id)}>Remove</button>
            </div>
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
