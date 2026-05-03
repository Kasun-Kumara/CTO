import { createOpenAI } from "@ai-sdk/openai";

function getEnv(name: string) {
  return process.env[name]?.trim();
}

export function getFoundryModelId() {
  return getEnv("MICROSOFT_FOUNDRY_OPENAI_MODEL") || "gpt-4.1-mini";
}

export function isFoundryConfigured() {
  return Boolean(
    getEnv("MICROSOFT_FOUNDRY_OPENAI_API_KEY") && getEnv("MICROSOFT_FOUNDRY_OPENAI_BASE_URL")
  );
}

export function getAIProvider() {
  const foundryApiKey = getEnv("MICROSOFT_FOUNDRY_OPENAI_API_KEY");
  const foundryBaseUrl = getEnv("MICROSOFT_FOUNDRY_OPENAI_BASE_URL");

  if (foundryApiKey && foundryBaseUrl) {
    return createOpenAI({
      apiKey: foundryApiKey,
      baseURL: foundryBaseUrl,
      headers: {
        "api-key": foundryApiKey
      }
    });
  }

  const openAIApiKey = getEnv("OPENAI_API_KEY");

  if (openAIApiKey) {
    return createOpenAI({
      apiKey: openAIApiKey
    });
  }

  throw new Error(
    "No AI provider is configured. Set MICROSOFT_FOUNDRY_OPENAI_API_KEY and MICROSOFT_FOUNDRY_OPENAI_BASE_URL, or OPENAI_API_KEY."
  );
}

export function getConfiguredModel() {
  const provider = getAIProvider();
  return provider(getFoundryModelId());
}
