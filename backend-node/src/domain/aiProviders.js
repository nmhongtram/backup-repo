import fs from "node:fs";
import path from "node:path";
import { config } from "../config/config.js";

const IMAGE_MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

const providerConfigs = {
  openai: {
    envKey: "OPENAI_API_KEY",
    baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
    model: process.env.OPENAI_MODEL || process.env.DEFAULT_MODEL || "gpt-4o-mini",
    kind: "openai-compatible",
  },
  azure_openai: {
    envKey: "AZURE_OPENAI_API_KEY",
    baseUrl: process.env.AZURE_OPENAI_ENDPOINT || "",
    model: process.env.AZURE_OPENAI_DEPLOYMENT || process.env.AZURE_OPENAI_MODEL || "gpt-4o-mini",
    kind: "azure-openai",
  },
  anthropic: {
    envKey: "ANTHROPIC_API_KEY",
    baseUrl: process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com/v1",
    model: process.env.ANTHROPIC_MODEL || process.env.DEFAULT_MODEL || "claude-3-5-sonnet-latest",
    kind: "anthropic",
  },
  google: {
    envKey: "GOOGLE_AI_API_KEY",
    baseUrl: process.env.GOOGLE_AI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta",
    model: process.env.GOOGLE_AI_MODEL || "gemini-1.5-pro",
    kind: "google",
  },
  gemini: {
    envKey: "GEMINI_API_KEY",
    baseUrl: process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta",
    model: process.env.GEMINI_MODEL || process.env.GOOGLE_AI_MODEL || "gemini-1.5-pro",
    kind: "google",
  },
  mistral: {
    envKey: "MISTRAL_API_KEY",
    baseUrl: process.env.MISTRAL_BASE_URL || "https://api.mistral.ai/v1",
    model: process.env.MISTRAL_MODEL || "pixtral-large-latest",
    kind: "openai-compatible",
  },
  groq: {
    envKey: "GROQ_API_KEY",
    baseUrl: process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1",
    model: process.env.GROQ_MODEL || "llama-3.2-90b-vision-preview",
    kind: "openai-compatible",
  },
  cohere: {
    envKey: "COHERE_API_KEY",
    baseUrl: process.env.COHERE_BASE_URL || "https://api.cohere.com/v2",
    model: process.env.COHERE_MODEL || "command-r-plus",
    kind: "cohere",
  },
  deepseek: {
    envKey: "DEEPSEEK_API_KEY",
    baseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
    model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    kind: "openai-compatible",
  },
  openrouter: {
    envKey: "OPENROUTER_API_KEY",
    baseUrl: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
    model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
    kind: "openai-compatible",
  },
  together: {
    envKey: "TOGETHER_API_KEY",
    baseUrl: process.env.TOGETHER_BASE_URL || "https://api.together.xyz/v1",
    model: process.env.TOGETHER_MODEL || "meta-llama/Llama-3.2-90B-Vision-Instruct-Turbo",
    kind: "openai-compatible",
  },
};

function imageParts(imagePaths) {
  return imagePaths
    .map((filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      const mime = IMAGE_MIME_BY_EXT[ext];
      if (!mime || !fs.existsSync(filePath)) return null;
      return {
        mime,
        base64: fs.readFileSync(filePath).toString("base64"),
        name: path.basename(filePath),
      };
    })
    .filter(Boolean)
    .slice(0, 6);
}

function rubricForPrompt(rubric, exam) {
  const criteria = rubric?.criteria?.length
    ? rubric.criteria
    : [{ id: "total", content: "Tong bai", maxScore: Number(exam?.maxScore || 10) }];
  return criteria.map((criterion, index) => ({
    id: criterion.id || `criteria_${index + 1}`,
    content: criterion.content || criterion.name || `Tieu chi ${index + 1}`,
    maxScore: Number(criterion.maxScore || criterion.max_score || 0),
  }));
}

function promptPayload({ submission, exam, rubric }) {
  return {
    task: "OCR and grade a Vietnamese math submission.",
    outputContract: {
      ocrText: "string",
      ocrConfidence: "number from 0 to 1",
      gradingConfidence: "number from 0 to 1",
      scores: [
        {
          criteriaId: "must match one rubric criterion id",
          score: "number, clamped between 0 and maxScore",
          maxScore: "number",
          feedback: "short Vietnamese feedback",
          confidence: "high | medium | low",
        },
      ],
      overallFeedback: "short Vietnamese feedback for the student",
    },
    gradingRules: [
      "Return valid JSON only, no markdown.",
      "Use exactly the provided rubric criteria ids.",
      "Never exceed maxScore for any criterion.",
      "If the image is unreadable, set low confidence and explain what teacher must review.",
    ],
    exam: {
      id: exam?.id,
      title: exam?.title || exam?.name,
      maxScore: Number(exam?.maxScore || exam?.total_score || 10),
      duration: exam?.duration,
    },
    submission: {
      id: submission.id,
      imageCount: submission.images?.length || 0,
    },
    rubric: rubricForPrompt(rubric, exam),
  };
}

function extractJson(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) throw new Error("AI provider returned an empty response");
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("AI provider did not return JSON");
    return JSON.parse(match[0]);
  }
}

function apiKey(provider) {
  const providerConfig = providerConfigs[provider];
  return providerConfig ? process.env[providerConfig.envKey] || "" : "";
}

function providerSummary(provider, providerConfig, images) {
  return {
    mode: "real",
    provider,
    model: providerConfig.model,
    imageCount: images.length,
  };
}

function openAiContent(payload, images) {
  return [
    { type: "text", text: JSON.stringify(payload, null, 2) },
    ...images.map((image) => ({
      type: "image_url",
      image_url: { url: `data:${image.mime};base64,${image.base64}` },
    })),
  ];
}

async function callOpenAiCompatible(provider, input, providerConfig) {
  const key = apiKey(provider);
  if (!key) throw new Error(`${providerConfig.envKey} is missing`);
  const payload = promptPayload(input);
  const images = imageParts(input.imagePaths || []);
  const response = await fetch(`${providerConfig.baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(provider === "openrouter"
        ? {
            "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "http://localhost:3000",
            "X-Title": process.env.OPENROUTER_APP_NAME || "GradeMind MVP",
          }
        : {}),
    },
    body: JSON.stringify({
      model: providerConfig.model,
      response_format: { type: "json_object" },
      temperature: 0.1,
      messages: [
        {
          role: "system",
          content:
            "You are an OCR and grading engine for Vietnamese math teachers. Return only strict JSON matching the requested contract.",
        },
        { role: "user", content: openAiContent(payload, images) },
      ],
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || `${provider} request failed with ${response.status}`);
  return {
    provider: providerSummary(provider, providerConfig, images),
    result: extractJson(body?.choices?.[0]?.message?.content),
  };
}

async function callAzureOpenAi(provider, input, providerConfig) {
  const key = apiKey(provider);
  if (!key) throw new Error(`${providerConfig.envKey} is missing`);
  if (!providerConfig.baseUrl) throw new Error("AZURE_OPENAI_ENDPOINT is missing");
  const payload = promptPayload(input);
  const images = imageParts(input.imagePaths || []);
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || "2024-02-15-preview";
  const url = `${providerConfig.baseUrl.replace(/\/$/, "")}/openai/deployments/${providerConfig.model}/chat/completions?api-version=${apiVersion}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "api-key": key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      response_format: { type: "json_object" },
      temperature: 0.1,
      messages: [
        { role: "system", content: "Return only strict JSON matching the requested OCR and grading contract." },
        { role: "user", content: openAiContent(payload, images) },
      ],
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || `Azure OpenAI request failed with ${response.status}`);
  return {
    provider: providerSummary(provider, providerConfig, images),
    result: extractJson(body?.choices?.[0]?.message?.content),
  };
}

async function callAnthropic(provider, input, providerConfig) {
  const key = apiKey(provider);
  if (!key) throw new Error(`${providerConfig.envKey} is missing`);
  const payload = promptPayload(input);
  const images = imageParts(input.imagePaths || []);
  const content = [
    { type: "text", text: JSON.stringify(payload, null, 2) },
    ...images.map((image) => ({
      type: "image",
      source: { type: "base64", media_type: image.mime, data: image.base64 },
    })),
  ];
  const response = await fetch(`${providerConfig.baseUrl.replace(/\/$/, "")}/messages`, {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": process.env.ANTHROPIC_VERSION || "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: providerConfig.model,
      max_tokens: 2500,
      temperature: 0.1,
      system: "Return only strict JSON matching the requested OCR and grading contract.",
      messages: [{ role: "user", content }],
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || `Anthropic request failed with ${response.status}`);
  const text = (body?.content || []).filter((part) => part.type === "text").map((part) => part.text).join("\n");
  return {
    provider: providerSummary(provider, providerConfig, images),
    result: extractJson(text),
  };
}

async function callGoogle(provider, input, providerConfig) {
  const key = apiKey(provider);
  if (!key) throw new Error(`${providerConfig.envKey} is missing`);
  const payload = promptPayload(input);
  const images = imageParts(input.imagePaths || []);
  const parts = [
    { text: `Return only strict JSON.\n${JSON.stringify(payload, null, 2)}` },
    ...images.map((image) => ({ inlineData: { mimeType: image.mime, data: image.base64 } })),
  ];
  const url = `${providerConfig.baseUrl.replace(/\/$/, "")}/models/${providerConfig.model}:generateContent?key=${key}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
      contents: [{ role: "user", parts }],
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || `${provider} request failed with ${response.status}`);
  const text = body?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("\n");
  return {
    provider: providerSummary(provider, providerConfig, images),
    result: extractJson(text),
  };
}

async function callCohere(provider, input, providerConfig) {
  const key = apiKey(provider);
  if (!key) throw new Error(`${providerConfig.envKey} is missing`);
  const payload = promptPayload(input);
  const images = imageParts(input.imagePaths || []);
  const response = await fetch(`${providerConfig.baseUrl.replace(/\/$/, "")}/chat`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: providerConfig.model,
      temperature: 0.1,
      messages: [
        {
          role: "user",
          content: `Return only strict JSON for this OCR/grading task. Images are not sent to Cohere adapter in MVP.\n${JSON.stringify(payload, null, 2)}`,
        },
      ],
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.message || `Cohere request failed with ${response.status}`);
  const text = body?.message?.content?.map((part) => part.text || "").join("\n") || body?.text || "";
  return {
    provider: providerSummary(provider, providerConfig, images),
    result: extractJson(text),
  };
}

const providerCallers = {
  "openai-compatible": callOpenAiCompatible,
  "azure-openai": callAzureOpenAi,
  anthropic: callAnthropic,
  google: callGoogle,
  cohere: callCohere,
};

function preferredProviders() {
  if (config.aiProvider && config.aiProvider !== "auto") return [config.aiProvider];
  return ["openai", "anthropic", "google", "gemini", "azure_openai", "mistral", "groq", "deepseek", "openrouter", "together", "cohere"];
}

export function configuredAiProviders() {
  return Object.fromEntries(
    Object.entries(providerConfigs).map(([provider, providerConfig]) => [
      provider,
      {
        configured: Boolean(apiKey(provider)),
        model: providerConfig.model,
        kind: providerConfig.kind,
        envKey: providerConfig.envKey,
      },
    ]),
  );
}

export function realAiAvailable() {
  return config.enableRealAi && preferredProviders().some((provider) => Boolean(providerConfigs[provider] && apiKey(provider)));
}

export async function callRealAiPipeline(input) {
  if (!realAiAvailable()) return null;
  const errors = [];
  for (const provider of preferredProviders()) {
    const providerConfig = providerConfigs[provider];
    if (!providerConfig || !apiKey(provider)) continue;
    try {
      return await providerCallers[providerConfig.kind](provider, input, providerConfig);
    } catch (err) {
      errors.push(`${provider}: ${err.message}`);
      if (config.aiProvider && config.aiProvider !== "auto") throw err;
    }
  }
  throw new Error(`All configured AI providers failed: ${errors.join("; ")}`);
}
