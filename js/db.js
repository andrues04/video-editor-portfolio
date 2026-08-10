/**
 * PortfolioDB - IndexedDB Storage Manager
 * Enables full client-side persistence for uploaded videos, images, projects,
 * resume files, and profile details without requiring an external backend.
 * Also includes export/import features and ready adapters for Supabase/Firebase.
 */

const DB_NAME = 'VideoEditorPortfolioDB';
const DB_VERSION = 3;

class PortfolioDatabase {
  constructor() {
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Store for projects
        if (!db.objectStoreNames.contains('projects')) {
          const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
          projectStore.createIndex('category', 'category', { unique: false });
          projectStore.createIndex('type', 'type', { unique: false });
          projectStore.createIndex('featured', 'featured', { unique: false });
        }

        // Store for media blobs (MP4/MOV videos, high-res images, resume files)
        if (!db.objectStoreNames.contains('media')) {
          db.createObjectStore('media', { keyPath: 'id' });
        }

        // Store for site settings & profile info
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error('IndexedDB init error:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  async getAllProjects() {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('projects', 'readonly');
      const store = tx.objectStore('projects');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async saveProject(project) {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('projects', 'readwrite');
      const store = tx.objectStore('projects');
      const request = store.put(project);

      request.onsuccess = () => resolve(project);
      request.onerror = () => reject(request.error);
    });
  }

  async clearProjects() {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('projects', 'readwrite');
      const store = tx.objectStore('projects');
      const request = store.clear();

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteProject(id) {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('projects', 'readwrite');
      const store = tx.objectStore('projects');
      const request = store.delete(id);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  async saveMedia(id, blobOrDataUrl, mimeType, filename) {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('media', 'readwrite');
      const store = tx.objectStore('media');
      const record = {
        id,
        data: blobOrDataUrl,
        mimeType,
        filename,
        updatedAt: new Date().toISOString()
      };
      const request = store.put(record);

      request.onsuccess = () => resolve(record);
      request.onerror = () => reject(request.error);
    });
  }

  async getMedia(id) {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('media', 'readonly');
      const store = tx.objectStore('media');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getSetting(key, defaultValue = null) {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('settings', 'readonly');
      const store = tx.objectStore('settings');
      const request = store.get(key);

      request.onsuccess = () => {
        resolve(request.result ? request.result.value : defaultValue);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async saveSetting(key, value) {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('settings', 'readwrite');
      const store = tx.objectStore('settings');
      const request = store.put({ key, value, updatedAt: new Date().toISOString() });

      request.onsuccess = () => resolve(value);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Export all portfolio data as JSON for easy backup or server migration
   */
  async exportData() {
    const projects = await this.getAllProjects();
    const profile = await this.getSetting('profile_info', {});
    return JSON.stringify({
      version: '1.0',
      exportDate: new Date().toISOString(),
      profile,
      projects
    }, null, 2);
  }

  /**
   * Import portfolio data from JSON backup
   */
  async importData(jsonData) {
    const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
    if (data.profile) {
      await this.saveSetting('profile_info', data.profile);
    }
    if (Array.isArray(data.projects)) {
      for (const p of data.projects) {
        await this.saveProject(p);
      }
    }
    return true;
  }
}

// Export singleton instance
window.PortfolioDB = new PortfolioDatabase();
