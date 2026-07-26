import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Credential } from '../models';
import { decrypt } from '../utils/encryption';

export interface WorkflowGraphJSON {
  nodes: {
    id: string;
    type: string;
    position: { x: number; y: number };
    data: { label: string; [key: string]: any };
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    sourceHandle?: string;
    targetHandle?: string;
    type?: string;
    animated?: boolean;
  }[];
}

/**
 * Get Gemini API Key dynamically from .env or Secret Vault
 */
async function getGeminiApiKey(ownerId?: string): Promise<string> {
  // Always try reading directly from server/.env file first for 100% freshness
  try {
    const envPath = path.join(__dirname, '../../.env');
    if (fs.existsSync(envPath)) {
      const envParsed = dotenv.parse(fs.readFileSync(envPath));
      if (envParsed.GEMINI_API_KEY && envParsed.GEMINI_API_KEY !== 'your_gemini_api_key_here' && envParsed.GEMINI_API_KEY.length > 5) {
        const fileKey = envParsed.GEMINI_API_KEY.trim();
        console.log(`[AI Key Source] Freshly loaded API Key from server/.env (Key prefix: ${fileKey.substring(0, 5)}...)`);
        return fileKey;
      }
    }
  } catch (e) {
    // Ignore file read error, fallback to process.env
  }

  const envKey = process.env.GEMINI_API_KEY?.trim();
  if (envKey && envKey !== 'your_gemini_api_key_here' && envKey.length > 5) {
    console.log(`[AI Key Source] Using API Key from process.env (Key prefix: ${envKey.substring(0, 5)}...)`);
    return envKey;
  }

  if (ownerId) {
    const cred = await Credential.findOne({
      where: { key: 'GEMINI_API_KEY' },
    });
    if (cred) {
      const dbKey = decrypt(cred.encryptedValue, cred.iv, cred.authTag).trim();
      console.log(`[AI Key Source] Using API Key from Secret Vault DB (Key prefix: ${dbKey.substring(0, 5)}...)`);
      return dbKey;
    }
  }

  throw new Error('Kunci API AI Gemini belum dikonfigurasi. Silakan tambahkan GEMINI_API_KEY pada Secret Vault atau file .env server.');
}

/**
 * Call Gemini AI Service with Dual-Try Fallback:
 * 1. Tries Gateway or Native Google Gemini API.
 * 2. If one fails, automatically falls back to the other before giving up.
 */
export async function generateWorkflowWithGemini(
  userPrompt: string,
  ownerId?: string
): Promise<WorkflowGraphJSON> {
  const apiKey = (await getGeminiApiKey(ownerId)).trim();
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const baseUrl = process.env.GEMINI_BASE_URL?.replace(/\/+$/, '').trim();

  const systemInstruction = `You are an expert AI Workflow Architect for a visual drag-and-drop workflow automation engine.
Your goal is to convert user natural language instructions into a valid React Flow graph structure.

Valid node types available in this platform:
- "trigger": Webhook, schedule, or manual trigger
- "action": HTTP request, email sending, DB query
- "condition": Logic branch (if/else true/false handles)
- "transform": Data formatting or JSON transformation
- "delay": Time delay or pause
- "notification": Slack, Email, or system notification
- "code": Custom JavaScript execution
- "schedule_timer": Cron or interval timer

Rules for output graph:
1. Always start with a "trigger" node at position {x: 100, y: 150}.
2. Space subsequent nodes cleanly to the right with 250px-300px horizontal intervals (e.g. x: 380, x: 660).
3. Connect nodes with logical edge IDs ("e1-2", "e2-3", etc.) with "type": "custom" and "animated": true.
4. Return strictly VALID JSON with "nodes" array and "edges" array. Example: {"nodes": [...], "edges": [...]}`;

  let rawText = '';
  const errors: string[] = [];

  // Strategy A: Native Google Gemini API
  const tryNativeGoogleAPI = async (): Promise<boolean> => {
    try {
      const nativeModel = model.includes('2.5') ? 'gemini-1.5-flash' : model;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${nativeModel}:generateContent?key=${apiKey}`;
      console.log(`[AI] Attempting Native Google Gemini API (${nativeModel})...`);

      const payload = {
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemInstruction}\n\nUser Prompt: ${userPrompt}` }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const result = await response.json();
        rawText = result.candidates?.[0]?.content?.parts?.[0]?.text || '';
        return true;
      } else {
        const errText = await response.text();
        errors.push(`Native Google API [${response.status}]: ${errText}`);
        console.warn(`[AI] Native Google API returned ${response.status}.`);
      }
    } catch (e: any) {
      errors.push(`Native Google API connection error: ${e.message}`);
    }
    return false;
  };

  // Strategy B: Custom Gateway (OpenAI-compatible / LiteLLM Proxy)
  const tryGatewayAPI = async (): Promise<boolean> => {
    if (!baseUrl || baseUrl.length < 5) return false;
    try {
      const endpoint = `${baseUrl}/chat/completions`;
      console.log(`[AI] Attempting Gateway (${endpoint}) using model: ${model}`);

      const payload = {
        model,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'api-key': apiKey,
          'x-api-key': apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const result = await response.json();
        rawText = result.choices?.[0]?.message?.content || '';
        return true;
      } else {
        const errText = await response.text();
        errors.push(`Gateway (${baseUrl}) [${response.status}]: ${errText}`);
        console.warn(`[AI] Gateway returned ${response.status}.`);
      }
    } catch (e: any) {
      errors.push(`Gateway connection error: ${e.message}`);
    }
    return false;
  };

  // Execution Flow: Try Gateway first if key starts with sk- or if baseUrl is set
  if (apiKey.startsWith('sk-') || (baseUrl && baseUrl.length > 5 && !apiKey.startsWith('AIza'))) {
    const ok = await tryGatewayAPI();
    if (!ok) {
      await tryNativeGoogleAPI();
    }
  } else {
    const ok = await tryNativeGoogleAPI();
    if (!ok) {
      await tryGatewayAPI();
    }
  }

  if (!rawText) {
    console.error('[AI] All AI providers failed. Diagnostics:', errors);
    throw new Error(`Kunci API AI Gemini belum valid atau belum diaktifkan. Silakan periksa kunci API Anda di aistudio.google.com/app/apikey atau Secret Vault.`);
  }

  try {
    const parsedGraph = JSON.parse(rawText) as WorkflowGraphJSON;
    if (!Array.isArray(parsedGraph.nodes)) {
      throw new Error('Format JSON dari AI tidak memuat daftar "nodes" yang valid');
    }
    return parsedGraph;
  } catch (err: any) {
    throw new Error(`Gagal memuat format JSON alur dari AI: ${err.message}`);
  }
}
