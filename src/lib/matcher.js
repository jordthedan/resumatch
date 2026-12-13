const STOPWORDS = new Set(
  (
    'a about above after again against all am an and any are as at be because been before ' +
    'being below between both but by could did do does doing down during each few for from ' +
    'further had has have having he her here hers herself him himself his how i if in into is ' +
    'it its itself just me more most my myself no nor not now of off on once only or other our ' +
    'ours ourselves out over own same she should so some such than that the their theirs them ' +
    'themselves then there these they this those through to too under until up very was we were ' +
    'what when where which while who whom why will with you your yours yourself yourselves ' +
    'will work working job role team years experience strong ability skills using use used able ' +
    'etc including include includes within across per via also may must will plus year including'
  ).split(/\s+/)
);

export function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 2 && !STOPWORDS.has(w) && !/^\d+$/.test(w));
}

export function keywordSet(text) {
  return new Set(tokenize(text));
}

export function scoreMatch(resumeText, jobText) {
  const resumeWords = keywordSet(resumeText);
  const jobWords = Array.from(keywordSet(jobText));
  if (jobWords.length === 0) {
    return { score: 0, matched: [], missing: [] };
  }
  const matched = jobWords.filter((w) => resumeWords.has(w));
  const missing = jobWords.filter((w) => !resumeWords.has(w));

  const counts = {};
  jobWords.forEach((w) => {
    counts[w] = (counts[w] || 0) + 1;
  });
  const uniqueJobWords = Object.keys(counts);
  const uniqueMatched = uniqueJobWords.filter((w) => resumeWords.has(w));
  const score = uniqueJobWords.length
    ? Math.round((uniqueMatched.length / uniqueJobWords.length) * 100)
    : 0;

  const topMissing = [...new Set(missing)]
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, 12);
  const topMatched = [...new Set(matched)]
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, 12);

  return { score, matched: topMatched, missing: topMissing };
}
