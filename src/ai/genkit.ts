import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import * as dotenv from 'dotenv';

function initializeGenkit() {
  dotenv.config();

  const aiInstance = genkit({
    plugins: [googleAI({apiKey: process.env.GEMINI_API_KEY})],
    // The model property here is a default, but we will specify it in each flow.
  });
  
  return aiInstance;
}

export const ai = initializeGenkit();
