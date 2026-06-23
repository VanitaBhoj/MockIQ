import type { LiveInterview } from '@/features/live-interview/types/live-interview.types';

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[character] ?? character);

export function downloadInterviewReport(interview: LiveInterview) {
  const scored = interview.questions.filter((question) => question.finalScore !== null);
  const strengths = [...scored].sort((a, b) => (b.finalScore ?? 0) - (a.finalScore ?? 0)).slice(0, 3);
  const weakAreas = [...scored].sort((a, b) => (a.finalScore ?? 0) - (b.finalScore ?? 0)).slice(0, 3);
  const rows = scored.map((question, index) => `<section><h3>${index + 1}. ${escapeHtml(question.question)}</h3><p><b>Score:</b> ${question.finalScore}/100 · Confidence ${question.confidenceScore}/100 · Communication ${question.communicationScore}/100 · Correctness ${question.correctnessScore}/100</p><p><b>Answer:</b> ${escapeHtml(question.answer ?? '')}</p><p><b>Feedback:</b> ${escapeHtml(question.feedback ?? '')}</p></section>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>InterviewIQ Report</title><style>body{font-family:Arial,sans-serif;color:#0f172a;max-width:900px;margin:40px auto;padding:0 24px;line-height:1.6}header{border-bottom:2px solid #4f46e5;padding-bottom:24px}h1{margin:0}h2{margin-top:32px}section{padding:18px 0;border-bottom:1px solid #e2e8f0}.score{font-size:42px;font-weight:800;color:#4f46e5}.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px}.muted{color:#64748b}@media print{body{margin:0}}</style></head><body><header><p class="muted">InterviewIQ · Performance report</p><h1>${escapeHtml(interview.role)} Interview</h1><p>${escapeHtml(interview.mode)} · ${escapeHtml(interview.experience)} · ${new Date(interview.updatedAt).toLocaleDateString()}</p><div class="score">${interview.finalScore}/100</div></header><div class="grid"><div><h2>Strengths</h2>${strengths.map((q) => `<p>${escapeHtml(q.question)} <b>(${q.finalScore}/100)</b></p>`).join('')}</div><div><h2>Priority improvements</h2>${weakAreas.map((q) => `<p>${escapeHtml(q.feedback ?? '')}</p>`).join('')}</div></div><h2>Question-by-question feedback</h2>${rows}<p class="muted">Generated from persisted InterviewIQ evaluation data.</p></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `InterviewIQ-${interview.role.replace(/[^a-z0-9]+/gi, '-')}-report.html`;
  anchor.click();
  URL.revokeObjectURL(url);
}
