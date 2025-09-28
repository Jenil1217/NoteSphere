import { config } from 'dotenv';
config();

import '@/ai/flows/grammar-checking.ts';
import '@/ai/flows/ai-tag-suggestions.ts';
import '@/ai/flows/ai-summarization-flow.ts';
import '@/ai/flows/auto-glossary-highlighting.ts';