/**
 * Portfolio Management CMS Controller
 * Allows adding, editing, deleting projects, uploading real MP4/MOV videos and JPG/PNG images,
 * modifying profile information, replacing resume file, and exporting/importing data.
 */

class AdminManager {
  constructor() {
    this.modalEl = document.getElementById('adminModal');
    this.openBtn = document.getElementById('adminOpenBtn');
    this.closeBtn = document.getElementById('adminCloseBtn');
    this.tabBtns = document.querySelectorAll('.admin-tab-btn');
    this.tabContents = document.querySelectorAll('.admin-tab-content');

    // Forms
    this.projectForm = document.getElementById('adminProjectForm');
    this.profileForm = document.getElementById('adminProfileForm');
    this.resumeForm = document.getElementById('adminResumeForm');

    // Project table
    this.projectTableBody = document.getElementById('adminProjectTableBody');
    this.addNewProjectBtn = document.getElementById('adminAddNewProjectBtn');
    this.formModeLabel = document.getElementById('adminFormModeLabel');

    // File input elements
    this.thumbInput = document.getElementById('projectThumbFile');
    this.videoInput = document.getElementById('projectVideoFile');
    this.imagesInput = document.getElementById('projectImagesFile');
    this.avatarInput = document.getElementById('profileAvatarFile');
    this.resumeInput = document.getElementById('resumeFile');

    // Dropzones
    this.thumbDropzone = document.getElementById('thumbDropzone');
    this.videoDropzone = document.getElementById('videoDropzone');

    // Data backups
    this.exportBtn = document.getElementById('exportJsonBtn');
    this.importBtn = document.getElementById('importJsonBtn');
    this.importInput = document.getElementById('importJsonFile');

    this.editingProjectId = null;
    this.temporaryMediaBlobs = {};

    this.init();
  }

  async init() {
    this.bindEvents();
    await this.loadInitialDataIfEmpty();
  }

  async loadInitialDataIfEmpty() {
    const existingProjects = await window.PortfolioDB.getAllProjects();
    const needsRefresh = existingProjects.length === 0 || 
                         existingProjects.length !== window.InitialPortfolioData.projects.length ||
                         existingProjects.some(p => p.id === 'proj-1');
    
    if (needsRefresh && window.InitialPortfolioData) {
      await window.PortfolioDB.clearProjects();
      for (const p of window.InitialPortfolioData.projects) {
        await window.PortfolioDB.saveProject(p);
      }
      await window.PortfolioDB.saveSetting('profile_info', window.InitialPortfolioData.profile);
      await window.PortfolioDB.saveSetting('case_study', window.InitialPortfolioData.caseStudy);
      await window.PortfolioDB.saveSetting('skills_data', window.InitialPortfolioData.skills);
      await window.PortfolioDB.saveSetting('more_edits', window.InitialPortfolioData.moreEdits);
    }
  }

  bindEvents() {
    if (this.openBtn) {
      this.openBtn.addEventListener('click', () => this.open());
    }

    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.close());
    }

    // Keyboard shortcut to open admin: Ctrl + Shift + E or Ctrl + Shift + A
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'E' || e.key === 'A')) {
        e.preventDefault();
        this.toggle();
      }
    });

    // Tab switching
    this.tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        this.switchTab(targetTab);
      });
    });

    // Add new project button
    if (this.addNewProjectBtn) {
      this.addNewProjectBtn.addEventListener('click', () => {
        this.resetProjectForm();
        this.switchTab('tab-project-form');
      });
    }

    // Project Form Submit
    if (this.projectForm) {
      this.projectForm.addEventListener('submit', (e) => this.handleProjectSubmit(e));
    }

    // Profile Form Submit
    if (this.profileForm) {
      this.profileForm.addEventListener('submit', (e) => this.handleProfileSubmit(e));
    }

    // Resume Form Submit
    if (this.resumeForm) {
      this.resumeForm.addEventListener('submit', (e) => this.handleResumeSubmit(e));
    }

    // File Dropzones & Handlers
    this.setupFilePicker(this.thumbInput, this.thumbDropzone, 'thumb');
    this.setupFilePicker(this.videoInput, this.videoDropzone, 'video');

    if (this.avatarInput) {
      this.avatarInput.addEventListener('change', (e) => this.handleAvatarChange(e));
    }

    // Export / Import
    if (this.exportBtn) {
      this.exportBtn.addEventListener('click', () => this.handleExport());
    }

    if (this.importBtn && this.importInput) {
      this.importBtn.addEventListener('click', () => this.importInput.click());
      this.importInput.addEventListener('change', (e) => this.handleImport(e));
    }
  }

  setupFilePicker(inputEl, dropzoneEl, mediaType) {
    if (!inputEl || !dropzoneEl) return;

    dropzoneEl.addEventListener('click', () => inputEl.click());

    dropzoneEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzoneEl.classList.add('dragover');
    });

    dropzoneEl.addEventListener('dragleave', () => {
      dropzoneEl.classList.remove('dragover');
    });

    dropzoneEl.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzoneEl.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        inputEl.files = e.dataTransfer.files;
        this.processLocalFile(inputEl.files[0], mediaType);
      }
    });

    inputEl.addEventListener('change', () => {
      if (inputEl.files && inputEl.files[0]) {
        this.processLocalFile(inputEl.files[0], mediaType);
      }
    });
  }

  processLocalFile(file, mediaType) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      this.temporaryMediaBlobs[mediaType] = {
        dataUrl,
        file,
        name: file.name,
        type: file.type
      };

      // Update dropzone UI indicator
      const previewEl = document.getElementById(`${mediaType}PreviewTag`);
      if (previewEl) {
        previewEl.style.display = 'flex';
        previewEl.querySelector('.preview-name').textContent = file.name;
      }
    };
    reader.readAsDataURL(file);
  }

  async open() {
    if (!this.modalEl) return;
    await this.renderProjectsTable();
    await this.loadProfileIntoForm();
    this.modalEl.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    if (!this.modalEl) return;
    this.modalEl.classList.remove('active');
    document.body.style.overflow = '';
  }

  toggle() {
    if (this.modalEl && this.modalEl.classList.contains('active')) {
      this.close();
    } else {
      this.open();
    }
  }

  switchTab(tabId) {
    this.tabBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });
    this.tabContents.forEach(content => {
      content.classList.toggle('active', content.id === tabId);
    });
  }

  async renderProjectsTable() {
    if (!this.projectTableBody) return;
    const projects = await window.PortfolioDB.getAllProjects();
    this.projectTableBody.innerHTML = '';

    if (projects.length === 0) {
      this.projectTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-dim); padding: 2rem;">No projects found. Click "+ Add Project" to create one.</td></tr>`;
      return;
    }

    projects.forEach(p => {
      const tr = document.createElement('tr');
      tr.className = 'admin-project-row';
      tr.innerHTML = `
        <td>
          ${p.thumbnail 
            ? `<img class="admin-thumb-mini" src="${p.thumbnail}" alt="${p.title}" />`
            : (p.videoUrl ? `<video class="admin-thumb-mini" src="${p.videoUrl}#t=1" preload="metadata" muted></video>` : `<div class="admin-thumb-mini" style="background:#222;"></div>`)
          }
        </td>
        <td>
          <strong style="color: var(--text-main);">${p.title}</strong>
          <div style="font-size: 0.75rem; color: var(--text-dim);">${p.client || 'Personal Project'} • ${p.year || '2026'}</div>
        </td>
        <td>
          <span style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-secondary);">${p.category}</span>
          <div style="font-size: 0.72rem; color: var(--text-dim);">${p.subCategory || ''}</div>
        </td>
        <td>
          <span style="font-size: 0.75rem; color: var(--text-muted);">${Array.isArray(p.software) ? p.software.join(', ') : (p.software || '')}</span>
        </td>
        <td>
          <div class="admin-action-btns">
            <button class="btn-icon-sm btn-edit" title="Edit Project" data-id="${p.id}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon-sm btn-icon-delete btn-delete" title="Delete Project" data-id="${p.id}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </td>
      `;

      tr.querySelector('.btn-edit').addEventListener('click', () => this.editProject(p.id));
      tr.querySelector('.btn-delete').addEventListener('click', () => this.deleteProject(p.id));

      this.projectTableBody.appendChild(tr);
    });
  }

  async editProject(id) {
    const projects = await window.PortfolioDB.getAllProjects();
    const project = projects.find(p => p.id === id);
    if (!project) return;

    this.editingProjectId = id;
    this.formModeLabel.textContent = `Edit Project: ${project.title}`;

    document.getElementById('projectTitle').value = project.title || '';
    document.getElementById('projectCategory').value = project.category || 'Video Editing';
    document.getElementById('projectSubCategory').value = project.subCategory || 'Reels';
    document.getElementById('projectClient').value = project.client || '';
    document.getElementById('projectYear').value = project.year || '2026';
    document.getElementById('projectSoftware').value = Array.isArray(project.software) ? project.software.join(', ') : (project.software || '');
    document.getElementById('projectDuration').value = project.duration || '';
    document.getElementById('projectAspect').value = project.aspectRatio || (project.isVertical ? '9:16' : '16:9');
    document.getElementById('projectDesc').value = project.description || '';
    document.getElementById('projectThumbUrl').value = project.thumbnail || '';
    document.getElementById('projectVideoUrl').value = project.videoUrl || '';
    document.getElementById('projectExtUrl').value = project.externalUrl || '';

    this.switchTab('tab-project-form');
  }

  async deleteProject(id) {
    if (confirm('Are you sure you want to delete this project?')) {
      await window.PortfolioDB.deleteProject(id);
      await this.renderProjectsTable();
      if (window.appController) {
        window.appController.renderWorkGrid();
      }
    }
  }

  resetProjectForm() {
    this.editingProjectId = null;
    if (this.formModeLabel) this.formModeLabel.textContent = 'Add New Project';
    if (this.projectForm) this.projectForm.reset();
    this.temporaryMediaBlobs = {};
    
    const thumbTag = document.getElementById('thumbPreviewTag');
    if (thumbTag) thumbTag.style.display = 'none';
    const videoTag = document.getElementById('videoPreviewTag');
    if (videoTag) videoTag.style.display = 'none';
  }

  async handleProjectSubmit(e) {
    e.preventDefault();

    const title = document.getElementById('projectTitle').value.trim();
    const category = document.getElementById('projectCategory').value;
    const subCategory = document.getElementById('projectSubCategory').value;
    const client = document.getElementById('projectClient').value.trim();
    const year = document.getElementById('projectYear').value.trim();
    const softwareRaw = document.getElementById('projectSoftware').value.trim();
    const duration = document.getElementById('projectDuration').value.trim();
    const aspectRatio = document.getElementById('projectAspect').value;
    const description = document.getElementById('projectDesc').value.trim();
    const thumbUrl = document.getElementById('projectThumbUrl').value.trim();
    const videoUrl = document.getElementById('projectVideoUrl').value.trim();
    const externalUrl = document.getElementById('projectExtUrl').value.trim();

    const software = softwareRaw.split(',').map(s => s.trim()).filter(Boolean);
    const isVertical = aspectRatio === '9:16';

    const id = this.editingProjectId || `proj-${Date.now()}`;

    // Resolve final thumbnail & video (either uploaded dataUrl or external url)
    let finalThumbnail = thumbUrl;
    if (this.temporaryMediaBlobs['thumb']) {
      finalThumbnail = this.temporaryMediaBlobs['thumb'].dataUrl;
    }

    let finalVideoUrl = videoUrl;
    if (this.temporaryMediaBlobs['video']) {
      finalVideoUrl = this.temporaryMediaBlobs['video'].dataUrl;
    }

    const projectData = {
      id,
      title,
      category,
      subCategory,
      client,
      year: year || '2026',
      software,
      duration,
      aspectRatio,
      isVertical,
      description,
      thumbnail: finalThumbnail || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80',
      videoUrl: finalVideoUrl,
      externalUrl,
      updatedAt: new Date().toISOString()
    };

    await window.PortfolioDB.saveProject(projectData);
    this.resetProjectForm();
    await this.renderProjectsTable();
    this.switchTab('tab-projects');

    if (window.appController) {
      window.appController.renderWorkGrid();
    }
  }

  async loadProfileIntoForm() {
    const profile = await window.PortfolioDB.getSetting('profile_info', window.InitialPortfolioData.profile);
    if (!profile) return;

    if (document.getElementById('profileNameInput')) document.getElementById('profileNameInput').value = profile.name || '';
    if (document.getElementById('profileTitleInput')) document.getElementById('profileTitleInput').value = profile.roleTitle || '';
    if (document.getElementById('profileTaglineInput')) document.getElementById('profileTaglineInput').value = profile.tagline || '';
    if (document.getElementById('profileBioInput')) document.getElementById('profileBioInput').value = profile.bio || '';
    if (document.getElementById('profileLocationInput')) document.getElementById('profileLocationInput').value = profile.location || '';
    if (document.getElementById('profileEmailInput')) document.getElementById('profileEmailInput').value = profile.email || '';
    if (document.getElementById('profilePhoneInput')) document.getElementById('profilePhoneInput').value = profile.phone || '';
    if (document.getElementById('profileInstagramInput')) document.getElementById('profileInstagramInput').value = profile.instagram || '';
    if (document.getElementById('profileLinkedinInput')) document.getElementById('profileLinkedinInput').value = profile.linkedin || '';
    if (document.getElementById('profilePortfolioInput')) document.getElementById('profilePortfolioInput').value = profile.portfolioUrl || '';
  }

  async handleProfileSubmit(e) {
    e.preventDefault();

    const current = await window.PortfolioDB.getSetting('profile_info', window.InitialPortfolioData.profile);
    const updated = {
      ...current,
      name: document.getElementById('profileNameInput').value.trim(),
      roleTitle: document.getElementById('profileTitleInput').value.trim(),
      tagline: document.getElementById('profileTaglineInput').value.trim(),
      bio: document.getElementById('profileBioInput').value.trim(),
      location: document.getElementById('profileLocationInput').value.trim(),
      email: document.getElementById('profileEmailInput').value.trim(),
      phone: document.getElementById('profilePhoneInput').value.trim(),
      instagram: document.getElementById('profileInstagramInput').value.trim(),
      linkedin: document.getElementById('profileLinkedinInput').value.trim(),
      portfolioUrl: document.getElementById('profilePortfolioInput').value.trim()
    };

    if (this.temporaryMediaBlobs['avatar']) {
      updated.avatarUrl = this.temporaryMediaBlobs['avatar'].dataUrl;
    }

    await window.PortfolioDB.saveSetting('profile_info', updated);
    alert('Profile information updated successfully!');

    if (window.appController) {
      window.appController.renderProfileInfo();
    }
  }

  handleAvatarChange(e) {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (evt) => {
        this.temporaryMediaBlobs['avatar'] = {
          dataUrl: evt.target.result,
          name: file.name
        };
        const preview = document.getElementById('avatarPreviewImg');
        if (preview) preview.src = evt.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  async handleResumeSubmit(e) {
    e.preventDefault();
    if (this.resumeInput && this.resumeInput.files && this.resumeInput.files[0]) {
      const file = this.resumeInput.files[0];
      const reader = new FileReader();
      reader.onload = async (evt) => {
        const resumeRecord = {
          fileName: file.name,
          dataUrl: evt.target.result,
          uploadedAt: new Date().toISOString()
        };
        await window.PortfolioDB.saveSetting('resume_file', resumeRecord);
        alert(`Resume (${file.name}) updated successfully! Potential clients can now download it.`);
        if (window.appController) {
          window.appController.updateResumeDownloadLink();
        }
      };
      reader.readAsDataURL(file);
    }
  }

  async handleExport() {
    const jsonStr = await window.PortfolioDB.exportData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async handleImport(e) {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        await window.PortfolioDB.importData(evt.target.result);
        alert('Portfolio data imported successfully!');
        await this.renderProjectsTable();
        if (window.appController) {
          window.appController.init();
        }
      } catch (err) {
        alert('Failed to import JSON file. Please check file format.');
        console.error(err);
      }
    };
    reader.readAsText(file);
  }
}

// Global admin manager
window.adminManager = null;
document.addEventListener('DOMContentLoaded', () => {
  window.adminManager = new AdminManager();
});
