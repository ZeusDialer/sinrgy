
import axios from "axios";

export type CallRecord = {
  id: string;
  candidateId: string;
  duration: number;
  transcript: string;
  startTime: string;
  endTime: string;
};

export type CallAnalysis = {
  score: number;
  wordsMissing: string[];
  forbiddenWordsUsed: string[];
  sentiment: { vendedor: number; cliente: number };
};

const VICIDIAL_API = process.env.VICIDIAL_API || "https://vicidial.example.com/api";

export async function getCallsForCandidate(candidateId: string): Promise<CallRecord[]> {
  // const res = await axios.get(`${VICIDIAL_API}/calls?candidateId=${candidateId}`);
  // return res.data;
  console.log(`Fetching calls for candidate ${candidateId} from ${VICIDIAL_API}`);
  await new Promise(res => setTimeout(res, 500));
  return [
    { id: 'call1', candidateId, duration: 120, transcript: 'hola gracias por llamar, estoy muy interesado', startTime: '2024-01-01T10:00:00Z', endTime: '2024-01-01T10:02:00Z'},
    { id: 'call2', candidateId, duration: 45, transcript: 'esto es malo no puedo, pero adios', startTime: '2024-01-02T11:00:00Z', endTime: '2024-01-02T11:00:45Z'},
  ];
}

export async function analyzeCall(call: CallRecord, rules: { requiredWords: string[], forbiddenWords: string[], minDuration?: number }): Promise<CallAnalysis> {
  const wordsMissing = rules.requiredWords.filter(w => !call.transcript.includes(w));
  const forbiddenWordsUsed = rules.forbiddenWords.filter(w => call.transcript.includes(w));

  const durationScore = rules.minDuration ? Math.min((call.duration / rules.minDuration) * 100, 100) : 100;
  const wordScore = 100 - (wordsMissing.length * 10 + forbiddenWordsUsed.length * 15);
  const score = Math.max(Math.min((durationScore + wordScore) / 2, 100), 0);

  const sentiment = await analyzeSentiment(call.transcript);

  return { score, wordsMissing, forbiddenWordsUsed, sentiment };
}

export async function analyzeSentiment(transcript: string): Promise<{ vendedor: number; cliente: number }> {
  return {
    vendedor: Math.floor(Math.random() * 100),
    cliente: Math.floor(Math.random() * 100)
  };
}
