// src/api/config.js

const API_BASE_URL =
  import.meta.env.VITE_API_BASE ;


const API_ENDPOINTS = {
  GENERATE_DENOVO: `${API_BASE_URL}/api/generate-denovo`, // Launch molecule generation job
  CUSTOM_PROPERTIES: `${API_BASE_URL}/api/custom-properties`, // Manage custom objectives
  DOCK_MOLECULE: `${API_BASE_URL}/api/dock-molecule`, // Perform molecular docking
  SAVE_CONFIG: `${API_BASE_URL}/api/save-config`, // Save model configuration
  GENERATION_STATUS: `${API_BASE_URL}/api/generation-status/{result_id}`, // Check job progress
  EXPORT_RESULTS: `${API_BASE_URL}/api/export-results/{result_id}`, // Download results
  HEALTH: `${API_BASE_URL}/health`, // Health check endpoint
  VALIDATE_SMILES:`${API_BASE_URL}/api/validate-smiles`,
  DOCKING_TARGETS:`${API_BASE_URL}/docking-targets`  
};

export { API_BASE_URL, API_ENDPOINTS };
