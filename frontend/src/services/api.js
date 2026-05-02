// import axios from 'axios';

// const API_BASE_URL = 'http://localhost:8000/api';

// const api = axios.create({
//     baseURL: API_BASE_URL,
//     headers: {
//         'Content-Type': 'application/json',
//     },
// });

// // Template APIs
// export const templateApi = {
//     // Get all templates
//     getAll: () => api.get('/templates/'),
    
//     // Get single template with elements
//     getById: (id) => api.get(`/templates/${id}`),
    
//     // Create new template
//     create: (data) => api.post('/templates/', data),
    
//     // Delete template
//     delete: (id) => api.delete(`/templates/${id}`),
    
//     // Add element to template
//     addElement: (data) => api.post('/templates/elements/', data),
    
//     // Update element
//     updateElement: (id, data) => api.put(`/templates/elements/${id}`, data),
    
//     // Delete element
//     deleteElement: (id) => api.delete(`/templates/elements/${id}`),
// };

// export default api;











const API_BASE = 'http://localhost:8000/api';

export const api = {
  // Templates
  async uploadTemplate(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE}/templates/upload`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Upload failed');
    }
    
    return response.json();
  },
  
  async getTemplates() {
    const response = await fetch(`${API_BASE}/templates/`);
    if (!response.ok) throw new Error('Failed to fetch templates');
    return response.json();
  },
  
  async getTemplate(id) {
    const response = await fetch(`${API_BASE}/templates/${id}`);
    if (!response.ok) throw new Error('Template not found');
    return response.json();
  },
  
  async updateTemplate(id, data) {
    const response = await fetch(`${API_BASE}/templates/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Update failed');
    return response.json();
  },
  
  async deleteTemplate(id) {
    const response = await fetch(`${API_BASE}/templates/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Delete failed');
    return response.json();
  },
  
  // Resume Extraction
  async extractResumeData(file) {
    const formData = new FormData();
    formData.append('resume', file);
    
    const response = await fetch(`${API_BASE}/resume/extract`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Extraction failed');
    }
    
    return response.json();
  },
  
  async fillTemplate(templateId, resumeFile) {
    const formData = new FormData();
    formData.append('resume', resumeFile);
    
    const response = await fetch(`${API_BASE}/resume/fill-template/${templateId}`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Fill failed');
    }
    
    return response.json();
  },
  
  // Export
  async prepareExport(data) {
    const response = await fetch(`${API_BASE}/export/prepare-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  }
};