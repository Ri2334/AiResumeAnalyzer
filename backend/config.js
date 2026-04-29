// Configuration for API providers and app settings
module.exports = {
  API_PROVIDERS: {
    GEMINI: 'gemini',
    OPENROUTER: 'openrouter',
  },
  CURRENT_PROVIDER: process.env.AI_PROVIDER || 'gemini',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  
  // Constraints
  MAX_RESUME_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_JD_SIZE: 1 * 1024 * 1024, // 1MB
  
  // API timeouts
  API_TIMEOUT: 60000, // 60 seconds
  
  // Ports
  BACKEND_PORT: 5000,
};
