/**
 * Cinematic Video Player & Image Lightbox Modal Controller
 * Provides customized playback controls, scrubber timecode sync,
 * vertical (9:16) vs horizontal (16:9) frame adaptations, and keyboard shortcuts.
 */

class MediaViewer {
  constructor() {
    this.modalEl = document.getElementById('mediaModal');
    this.containerEl = document.getElementById('modalDialogContainer');
    this.videoEl = document.getElementById('modalVideo');
    this.imageEl = document.getElementById('modalImage');
    this.titleEl = document.getElementById('modalProjectTitle');
    this.badgeEl = document.getElementById('modalBadge');
    this.descEl = document.getElementById('modalDesc');
    this.tagsContainer = document.getElementById('modalTags');
    this.controlsEl = document.getElementById('modalCustomControls');
    
    // Control elements
    this.playBtn = document.getElementById('modalPlayBtn');
    this.muteBtn = document.getElementById('modalMuteBtn');
    this.scrubberBar = document.getElementById('modalScrubberBar');
    this.scrubberFill = document.getElementById('modalScrubberFill');
    this.timeDisplay = document.getElementById('modalTimeDisplay');
    this.fullscreenBtn = document.getElementById('modalFullscreenBtn');
    this.aspectToggleBtn = document.getElementById('modalAspectToggleBtn');
    this.closeBtn = document.getElementById('modalCloseBtn');

    this.currentProject = null;
    this.isScrubbing = false;

    this.initEvents();
  }

  initEvents() {
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.close());
    }

    if (this.modalEl) {
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });
    }

    if (this.playBtn && this.videoEl) {
      this.playBtn.addEventListener('click', () => this.togglePlay());
    }

    if (this.muteBtn && this.videoEl) {
      this.muteBtn.addEventListener('click', () => this.toggleMute());
    }

    if (this.fullscreenBtn && this.videoEl) {
      this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
    }

    if (this.aspectToggleBtn) {
      this.aspectToggleBtn.addEventListener('click', () => this.toggleAspectMode());
    }

    if (this.videoEl) {
      this.videoEl.addEventListener('timeupdate', () => this.updateProgress());
      this.videoEl.addEventListener('ended', () => {
        this.updatePlayBtnState(false);
      });
      this.videoEl.addEventListener('click', () => this.togglePlay());
    }

    if (this.scrubberBar) {
      this.scrubberBar.addEventListener('click', (e) => this.seek(e));
    }

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (!this.modalEl || !this.modalEl.classList.contains('active')) return;

      if (e.key === 'Escape') {
        this.close();
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        this.togglePlay();
      } else if (e.key === 'm' || e.key === 'M') {
        this.toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        this.toggleFullscreen();
      }
    });
  }

  openVideo(project) {
    this.currentProject = project;
    if (!this.modalEl) return;

    // Reset media
    this.imageEl.style.display = 'none';
    this.videoEl.style.display = 'block';
    this.controlsEl.style.display = 'flex';

    // Populate info
    this.titleEl.textContent = project.title || 'Video Preview';
    this.badgeEl.textContent = project.category || 'Video Editing';
    this.descEl.textContent = project.description || '';

    // Render tags
    this.tagsContainer.innerHTML = '';
    const softwareList = Array.isArray(project.software) ? project.software : (project.software ? [project.software] : []);
    softwareList.forEach(tool => {
      const chip = document.createElement('span');
      chip.className = 'tool-chip';
      chip.textContent = tool;
      this.tagsContainer.appendChild(chip);
    });

    // Set aspect ratio frame and rotation
    const isRotated = project.rotate === -90 || (project.videoUrl && project.videoUrl.includes('vid04'));
    if (project.isVertical || project.aspectRatio === '9:16' || isRotated) {
      this.containerEl.classList.add('vertical-mode');
    } else {
      this.containerEl.classList.remove('vertical-mode');
    }

    if (isRotated) {
      this.videoEl.classList.add('rotate-neg-90');
    } else {
      this.videoEl.classList.remove('rotate-neg-90');
    }

    // Set video source
    this.videoEl.src = project.videoUrl || '';
    this.videoEl.currentTime = 0;

    this.modalEl.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Auto-play
    this.videoEl.play().then(() => {
      this.updatePlayBtnState(true);
    }).catch(() => {
      this.updatePlayBtnState(false);
    });
  }

  openImage(project, imageSrc = null) {
    this.currentProject = project;
    if (!this.modalEl) return;

    // Switch to image mode
    this.videoEl.pause();
    this.videoEl.classList.remove('rotate-neg-90');
    this.videoEl.style.display = 'none';
    this.controlsEl.style.display = 'none';
    this.imageEl.style.display = 'block';
    this.containerEl.classList.remove('vertical-mode');

    // Populate details
    this.titleEl.textContent = project.title || 'Design Work';
    this.badgeEl.textContent = project.category || 'Graphic Design';
    this.descEl.textContent = project.description || '';

    this.imageEl.src = imageSrc || project.thumbnail || (project.images && project.images[0]) || '';

    // Render tags
    this.tagsContainer.innerHTML = '';
    const softwareList = Array.isArray(project.software) ? project.software : (project.software ? [project.software] : []);
    softwareList.forEach(tool => {
      const chip = document.createElement('span');
      chip.className = 'tool-chip';
      chip.textContent = tool;
      this.tagsContainer.appendChild(chip);
    });

    this.modalEl.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    if (!this.modalEl) return;
    this.modalEl.classList.remove('active');
    document.body.style.overflow = '';
    if (this.videoEl) {
      this.videoEl.pause();
      this.videoEl.src = '';
    }
  }

  togglePlay() {
    if (!this.videoEl) return;
    if (this.videoEl.paused) {
      this.videoEl.play();
      this.updatePlayBtnState(true);
    } else {
      this.videoEl.pause();
      this.updatePlayBtnState(false);
    }
  }

  updatePlayBtnState(isPlaying) {
    if (!this.playBtn) return;
    this.playBtn.innerHTML = isPlaying 
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
  }

  toggleMute() {
    if (!this.videoEl) return;
    this.videoEl.muted = !this.videoEl.muted;
    if (this.muteBtn) {
      this.muteBtn.innerHTML = this.videoEl.muted
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
    }
  }

  toggleFullscreen() {
    if (!this.videoEl) return;
    if (!document.fullscreenElement) {
      if (this.containerEl.requestFullscreen) {
        this.containerEl.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  toggleAspectMode() {
    if (!this.containerEl) return;
    this.containerEl.classList.toggle('vertical-mode');
  }

  seek(event) {
    if (!this.videoEl || !this.scrubberBar) return;
    const rect = this.scrubberBar.getBoundingClientRect();
    const pos = (event.clientX - rect.left) / rect.width;
    this.videoEl.currentTime = pos * this.videoEl.duration;
  }

  updateProgress() {
    if (!this.videoEl || !this.scrubberFill || !this.timeDisplay) return;
    const cur = this.videoEl.currentTime || 0;
    const dur = this.videoEl.duration || 0;
    const pct = dur > 0 ? (cur / dur) * 100 : 0;

    this.scrubberFill.style.width = `${pct}%`;
    this.timeDisplay.textContent = `${this.formatTime(cur)} / ${this.formatTime(dur)}`;
  }

  formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }
}

// Global viewer instance initialized on DOM load
window.mediaViewer = null;
document.addEventListener('DOMContentLoaded', () => {
  window.mediaViewer = new MediaViewer();
});
