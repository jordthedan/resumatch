function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html || '';
  return div.textContent || div.innerText || '';
}

export const SOURCES = [
  { id: 'remotive', label: 'Remotive (remote jobs)' },
  { id: 'arbeitnow', label: 'Arbeitnow' },
  { id: 'muse', label: 'The Muse' },
  { id: 'adzuna_au', label: 'Adzuna — Australia', requiresKey: 'adzuna' },
];

async function fetchRemotive(query) {
  const url = new URL('https://remotive.com/api/remote-jobs');
  if (query) url.searchParams.set('search', query);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Remotive: ${res.status}`);
  const data = await res.json();
  return (data.jobs || []).map((j) => ({
    id: `remotive-${j.id}`,
    source: 'remotive',
    title: j.title,
    company: j.company_name,
    location: j.candidate_required_location,
    url: j.url,
    postedAt: j.publication_date,
    description: stripHtml(j.description),
  }));
}

async function fetchArbeitnow(query) {
  const res = await fetch('https://www.arbeitnow.com/api/job-board-api');
  if (!res.ok) throw new Error(`Arbeitnow: ${res.status}`);
  const data = await res.json();
  let jobs = data.data || [];
  if (query) {
    const q = query.toLowerCase();
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        (j.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }
  return jobs.map((j) => ({
    id: `arbeitnow-${j.slug}`,
    source: 'arbeitnow',
    title: j.title,
    company: j.company_name,
    location: j.location || (j.remote ? 'Remote' : ''),
    url: j.url,
    postedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : '',
    description: stripHtml(j.description),
  }));
}

async function fetchMuse(query) {
  const url = new URL('https://www.themuse.com/api/public/jobs');
  url.searchParams.set('page', '0');
  if (query) url.searchParams.set('category', query);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`The Muse: ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((j) => ({
    id: `muse-${j.id}`,
    source: 'muse',
    title: j.name,
    company: j.company?.name || '',
    location: (j.locations || []).map((l) => l.name).join(', '),
    url: j.refs?.landing_page || '',
    postedAt: j.publication_date,
    description: stripHtml(j.contents),
  }));
}

async function fetchAdzunaAu(query, creds) {
  if (!creds?.appId || !creds?.appKey) {
    throw new Error('Add your free Adzuna App ID + App Key in Settings to search Australian listings');
  }
  const url = new URL('https://api.adzuna.com/v1/api/jobs/au/search/1');
  url.searchParams.set('app_id', creds.appId);
  url.searchParams.set('app_key', creds.appKey);
  url.searchParams.set('results_per_page', '50');
  url.searchParams.set('content-type', 'application/json');
  if (query) url.searchParams.set('what', query);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Adzuna AU: ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((j) => ({
    id: `adzuna_au-${j.id}`,
    source: 'adzuna_au',
    title: j.title,
    company: j.company?.display_name || '',
    location: j.location?.display_name || '',
    url: j.redirect_url,
    postedAt: j.created,
    description: stripHtml(j.description),
  }));
}

const FETCHERS = {
  remotive: (query) => fetchRemotive(query),
  arbeitnow: (query) => fetchArbeitnow(query),
  muse: (query) => fetchMuse(query),
  adzuna_au: (query, creds) => fetchAdzunaAu(query, creds?.adzuna),
};

export async function fetchJobs(sourceIds, query, creds) {
  const results = await Promise.allSettled(
    sourceIds.map((id) => FETCHERS[id](query, creds))
  );
  const jobs = [];
  const errors = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') jobs.push(...r.value);
    else errors.push({ source: sourceIds[i], error: r.reason?.message || String(r.reason) });
  });
  const seen = new Set();
  const deduped = jobs.filter((j) => {
    if (seen.has(j.id)) return false;
    seen.add(j.id);
    return true;
  });
  return { jobs: deduped, errors };
}
