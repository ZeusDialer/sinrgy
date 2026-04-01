import axios from 'axios';
const API_BASE = '/api';

export async function fetchCandidateResults(candidateId) {
  const r = await axios.get(`${API_BASE}/candidates/${candidateId}/results`);
  return r.data;
}
export async function fetchCandidateSummary(candidateId) {
  const r = await axios.get(`${API_BASE}/candidates/${candidateId}/summary`);
  return r.data;
}
export async function fetchTestTemplateList() {
  const r = await axios.get(`${API_BASE}/test-templates`);
  return r.data;
}
export async function fetchCandidateTestAnswers(candidateTestId) {
  const r = await axios.get(`${API_BASE}/candidate-test/${candidateTestId}/answers`);
  return r.data;
}
