const KEYS = {
  resumeText: 'jm_resume_text',
  resumeFileName: 'jm_resume_file_name',
  savedJobs: 'jm_saved_jobs',
  apiKey: 'jm_anthropic_api_key',
  aiEnabled: 'jm_ai_enabled',
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getResume() {
  return {
    text: localStorage.getItem(KEYS.resumeText) || '',
    fileName: localStorage.getItem(KEYS.resumeFileName) || '',
  };
}

export function setResume(text, fileName) {
  localStorage.setItem(KEYS.resumeText, text);
  localStorage.setItem(KEYS.resumeFileName, fileName || '');
}

export function clearResume() {
  localStorage.removeItem(KEYS.resumeText);
  localStorage.removeItem(KEYS.resumeFileName);
}

export function getSavedJobs() {
  return readJSON(KEYS.savedJobs, []);
}

export function setSavedJobs(jobs) {
  writeJSON(KEYS.savedJobs, jobs);
}

export function upsertSavedJob(job) {
  const jobs = getSavedJobs();
  const idx = jobs.findIndex((j) => j.id === job.id);
  if (idx >= 0) {
    jobs[idx] = { ...jobs[idx], ...job };
  } else {
    jobs.push(job);
  }
  setSavedJobs(jobs);
  return jobs;
}

export function removeSavedJob(id) {
  const jobs = getSavedJobs().filter((j) => j.id !== id);
  setSavedJobs(jobs);
  return jobs;
}

export function getApiKey() {
  return localStorage.getItem(KEYS.apiKey) || '';
}

export function setApiKey(key) {
  if (key) localStorage.setItem(KEYS.apiKey, key);
  else localStorage.removeItem(KEYS.apiKey);
}

export function getAiEnabled() {
  return localStorage.getItem(KEYS.aiEnabled) === '1';
}

export function setAiEnabled(enabled) {
  localStorage.setItem(KEYS.aiEnabled, enabled ? '1' : '0');
}
