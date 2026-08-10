/**
 * Main Application Controller for Video Editor & Visual Designer Portfolio
 * Coordinates rendering of portfolio grids, case study, more edits strip,
 * skills cards, process steps, profile info, and interactive events.
 */

class AppController {
  constructor() {
    this.currentFilter = 'all';
    this.projects = [];
    this.profile = null;
    this.init();
  }

  async init() {
    await this.loadData();
    this.renderAll();
    this.bindEvents();
    this.startTimecodeTicker();
    this.initScrollReveal();
  }

  async loadData() {
    this.profile = window.InitialPortfolioData ? window.InitialPortfolioData.profile : {};
    this.projects = window.InitialPortfolioData ? window.InitialPortfolioData.projects : [];
  }

  renderAll() {
    this.renderProfileInfo();
    this.renderWorkGrid();
    this.renderCaseStudy();
    this.renderMoreEdits();
    this.renderDesignWork();
    this.renderSkills();
    this.renderProcess();
    this.renderServices();
    this.renderExperience();
    this.updateResumeDownloadLink();
  }

  renderProfileInfo() {
    if (!this.profile) return;

    // Header & Hero branding
    const brandName = document.getElementById('brandName');
    const heroName = document.getElementById('heroName');
    const heroTagline = document.getElementById('heroTagline');
    const aboutName = document.getElementById('aboutName');
    const aboutBio = document.getElementById('aboutBio');
    const aboutLocation = document.getElementById('aboutLocation');
    const aboutEmail = document.getElementById('aboutEmail');
    const aboutPhone = document.getElementById('aboutPhone');
    const aboutAvatar = document.getElementById('aboutAvatar');
    
    // Social & Email links
    const linkEmail = document.getElementById('linkEmail');
    const linkGmailWeb = document.getElementById('linkGmailWeb');
    const linkInstagram = document.getElementById('linkInstagram');
    const linkLinkedin = document.getElementById('linkLinkedin');
    const linkHeroEmail = document.getElementById('heroEmailBtn');

    if (brandName) brandName.textContent = this.profile.name || 'ARUMUGAM E';
    if (heroName) heroName.textContent = (this.profile.name || 'ARUMUGAM E').toUpperCase();
    if (heroTagline) heroTagline.textContent = this.profile.tagline || 'I create short-form content, promotional videos, social media reels, visual storytelling, and graphic designs that make an impact.';
    if (aboutName) aboutName.textContent = this.profile.name || 'Arumugam E';
    if (aboutBio) {
      aboutBio.innerHTML = (this.profile.bio || '')
        .split('\n\n')
        .map(paragraph => `<p>${paragraph}</p>`)
        .join('');
    }
    if (aboutLocation) aboutLocation.textContent = this.profile.location || 'Chennai / Tirunelveli';
    if (aboutEmail) {
      aboutEmail.textContent = this.profile.email || 'arumugame6114@gmail.com';
      aboutEmail.href = `mailto:${this.profile.email || 'arumugame6114@gmail.com'}`;
    }
    if (aboutPhone) aboutPhone.textContent = this.profile.phone || '+91 9025579753';
    if (aboutAvatar && this.profile.avatarUrl) aboutAvatar.src = this.profile.avatarUrl;

    const emailAddr = this.profile.email || 'arumugame6114@gmail.com';
    if (linkEmail) linkEmail.href = `mailto:${emailAddr}?subject=Project%20Inquiry%20-%20Video%20Editing`;
    if (linkGmailWeb) linkGmailWeb.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddr)}&su=${encodeURIComponent('Project Inquiry - Video Editing')}`;
    if (linkInstagram) linkInstagram.href = this.profile.instagram || '#';
    if (linkLinkedin) linkLinkedin.href = this.profile.linkedin || '#';
    if (linkHeroEmail) {
      linkHeroEmail.href = '#contact';
      linkHeroEmail.addEventListener('click', (e) => {
        e.preventDefault();
        const contactSection = document.getElementById('contact');
        if (contactSection) contactSection.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  renderWorkGrid() {
    const gridEl = document.getElementById('selectedWorkGrid');
    if (!gridEl) return;

    gridEl.innerHTML = '';

    const filtered = this.projects.filter(p => {
      if (this.currentFilter === 'all') return true;
      if (this.currentFilter === 'video') return p.category === 'Video Editing';
      if (this.currentFilter === 'design') return p.category === 'Graphic Design';
      if (this.currentFilter === 'reels') return (p.subCategory && p.subCategory.toLowerCase().includes('reel')) || p.isVertical;
      if (this.currentFilter === 'social') return (p.subCategory && p.subCategory.toLowerCase().includes('social')) || (p.client && p.client.toLowerCase().includes('goret'));
      if (this.currentFilter === 'promos') return (p.subCategory && p.subCategory.toLowerCase().includes('promo')) || (p.subCategory && p.subCategory.toLowerCase().includes('theatrical'));
      if (this.currentFilter === 'posters') return p.subCategory && p.subCategory.toLowerCase().includes('poster');
      return true;
    });

    if (filtered.length === 0) {
      gridEl.innerHTML = `<div style="grid-column: 1/-1; text-align:center; color: var(--text-dim); padding: 3rem;">No projects found in this category.</div>`;
      return;
    }

    filtered.forEach(p => {
      const card = document.createElement('div');
      const isVideo = p.category === 'Video Editing' || p.videoUrl;
      const isRotated = p.rotate === -90 || (p.videoUrl && p.videoUrl.includes('vid04'));
      const isHorizontal = !p.isVertical && isVideo;

      // Assign specific card & media ratio classes based on orientation
      let cardClass = 'project-card';
      let mediaRatioClass = 'project-media-wrap';

      if (isVideo) {
        if (isHorizontal) {
          cardClass += ' video-card horizontal';
          mediaRatioClass += ' horizontal-ratio';
        } else {
          cardClass += ' video-card vertical';
          mediaRatioClass += ' vertical-ratio';
        }
      } else {
        cardClass += ' design-card';
        mediaRatioClass += p.aspectRatio === '4:5' ? ' poster-ratio ratio-4-5' : ' poster-ratio ratio-1-1';
      }

      card.className = cardClass;

      // Build media element (image or video timestamp preview)
      let mediaMarkup = '';
      if (p.thumbnail) {
        mediaMarkup = `<img class="project-thumb" src="${p.thumbnail}" alt="${p.title}" loading="lazy" />`;
      } else if (p.videoUrl) {
        mediaMarkup = `<video class="project-thumb project-video-preview ${isRotated ? 'rotate-neg-90' : ''}" src="${p.videoUrl}#t=1" preload="metadata" muted playsinline></video>`;
      } else {
        mediaMarkup = `<div class="project-thumb placeholder-preview">Visual Preview</div>`;
      }

      card.innerHTML = `
        <div class="${mediaRatioClass}" data-id="${p.id}">
          ${mediaMarkup}
          <div class="media-hover-overlay">
            <div class="play-action-btn" title="${isVideo ? 'Play Video' : 'View Image'}">
              ${isVideo 
                ? `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`
                : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`
              }
            </div>
          </div>
          <div class="media-type-badge">
            ${isVideo 
              ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg> ${p.subCategory || (isHorizontal ? '16:9 Video' : '9:16 Reel')}`
              : `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> ${p.subCategory || 'Poster'}`
            }
          </div>
          ${p.duration ? `<div class="media-duration">${p.duration}</div>` : ''}
        </div>
        <div class="project-details">
          <div class="project-meta-row">
            <span class="project-client-name">${p.client || 'Client Work'}</span>
            <span>${p.year || '2026'}</span>
          </div>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-description">${p.description || ''}</p>
          <div class="project-tools-row">
            ${(Array.isArray(p.software) ? p.software : [p.software]).filter(Boolean).map(tool => `<span class="tool-chip">${tool}</span>`).join('')}
          </div>
        </div>
      `;

      // Video hover preview interaction
      const previewVideo = card.querySelector('.project-video-preview');
      if (previewVideo) {
        card.addEventListener('mouseenter', () => {
          previewVideo.currentTime = 0;
          previewVideo.play().catch(() => {});
        });
        card.addEventListener('mouseleave', () => {
          previewVideo.pause();
          previewVideo.currentTime = 1;
        });
      }

      // Trigger viewer on media wrap click
      const mediaWrap = card.querySelector('.project-media-wrap');
      if (mediaWrap) {
        mediaWrap.addEventListener('click', () => {
          if (isVideo) {
            window.mediaViewer.openVideo(p);
          } else {
            window.mediaViewer.openImage(p);
          }
        });
      }

      gridEl.appendChild(card);
    });
  }

  renderCaseStudy() {
    const cs = window.InitialPortfolioData ? window.InitialPortfolioData.caseStudy : null;
    if (!cs) return;

    const csThumbEl = document.getElementById('csPrimaryThumb');
    const csVideoTrigger = document.getElementById('csVideoTrigger');
    const csStrip = document.getElementById('csThumbnailsStrip');

    if (csThumbEl) csThumbEl.src = cs.primaryThumb || 'assets/images/img05.png';

    if (csVideoTrigger) {
      csVideoTrigger.onclick = () => {
        window.mediaViewer.openVideo({
          title: cs.title,
          category: cs.type,
          description: cs.description,
          software: cs.software,
          videoUrl: cs.videoUrl,
          aspectRatio: cs.aspectRatio || '16:9',
          isVertical: false
        });
      };
    }

    if (csStrip && Array.isArray(cs.gallery)) {
      csStrip.innerHTML = '';
      cs.gallery.forEach((item) => {
        const thumbDiv = document.createElement('div');
        thumbDiv.className = 'cs-thumb-item';
        thumbDiv.innerHTML = `<img src="${item.thumb}" alt="${item.title}" loading="lazy" />`;
        thumbDiv.addEventListener('click', () => {
          window.mediaViewer.openImage({
            title: `${cs.client} — ${item.title}`,
            category: item.type,
            description: `Creative showcase piece for ${cs.client}.`,
            software: cs.software
          }, item.thumb);
        });
        csStrip.appendChild(thumbDiv);
      });
    }
  }

  renderMoreEdits() {
    const editsContainer = document.getElementById('moreEditsContainer');
    if (!editsContainer) return;

    const moreEdits = (window.InitialPortfolioData && window.InitialPortfolioData.moreEdits) || [];
    editsContainer.innerHTML = '';

    moreEdits.forEach(edit => {
      const card = document.createElement('div');
      const isHorizontal = !edit.isVertical;
      card.className = `reel-card ${isHorizontal ? 'horizontal' : 'vertical'}`;
      const isRotated = edit.rotate === -90 || (edit.videoUrl && edit.videoUrl.includes('vid04'));
      
      let mediaMarkup = '';
      if (edit.thumbnail) {
        mediaMarkup = `<img class="reel-thumb" src="${edit.thumbnail}" alt="${edit.title}" loading="lazy" />`;
      } else if (edit.videoUrl) {
        mediaMarkup = `<video class="reel-thumb project-video-preview ${isRotated ? 'rotate-neg-90' : ''}" src="${edit.videoUrl}#t=1" preload="metadata" muted playsinline></video>`;
      }

      card.innerHTML = `
        <div class="reel-media-wrap ${isHorizontal ? 'aspect-16-9' : 'aspect-9-16'}">
          ${mediaMarkup}
          <div class="media-hover-overlay">
            <div class="play-action-btn">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            </div>
          </div>
          <div class="media-duration">${edit.duration}</div>
        </div>
        <div class="reel-info">
          <h4 class="reel-title">${edit.title}</h4>
          <span class="reel-category">${edit.category}</span>
        </div>
      `;

      // Hover preview
      const previewVideo = card.querySelector('.project-video-preview');
      if (previewVideo) {
        card.addEventListener('mouseenter', () => {
          previewVideo.currentTime = 0;
          previewVideo.play().catch(() => {});
        });
        card.addEventListener('mouseleave', () => {
          previewVideo.pause();
          previewVideo.currentTime = 1;
        });
      }

      card.querySelector('.reel-media-wrap').addEventListener('click', () => {
        window.mediaViewer.openVideo({
          title: edit.title,
          category: edit.category,
          description: `Video editing showcase cut (${edit.duration}).`,
          software: ['Premiere Pro', 'CapCut'],
          videoUrl: edit.videoUrl,
          aspectRatio: edit.isVertical ? '9:16' : '16:9',
          isVertical: edit.isVertical,
          rotate: edit.rotate || (edit.videoUrl && edit.videoUrl.includes('vid04') ? -90 : 0)
        });
      });

      editsContainer.appendChild(card);
    });
  }

  renderDesignWork() {
    const masonryEl = document.getElementById('designMasonryGrid');
    if (!masonryEl) return;

    const designItems = this.projects.filter(p => p.category === 'Graphic Design');
    masonryEl.innerHTML = '';

    designItems.forEach(item => {
      const designDiv = document.createElement('div');
      designDiv.className = 'design-item';
      designDiv.innerHTML = `
        <img src="${item.thumbnail || (item.images && item.images[0])}" alt="${item.title}" loading="lazy" />
        <div class="design-overlay">
          <h4 class="design-item-title">${item.title}</h4>
          <span class="design-item-type">${item.subCategory || 'Graphic Design'}</span>
        </div>
      `;

      designDiv.addEventListener('click', () => {
        window.mediaViewer.openImage(item);
      });

      masonryEl.appendChild(designDiv);
    });
  }

  renderSkills() {
    const skillsData = window.InitialPortfolioData ? window.InitialPortfolioData.skills : null;
    if (!skillsData) return;

    const renderCategory = (list, containerId) => {
      const container = document.getElementById(containerId);
      if (!container) return;
      container.innerHTML = '';
      list.forEach(skill => {
        const item = document.createElement('div');
        item.className = 'skill-item';
        
        let tierClass = 'tier-basic';
        if (skill.tier === 'Comfortable') tierClass = 'tier-comfortable';
        else if (skill.tier === 'Working Knowledge') tierClass = 'tier-working';

        item.innerHTML = `
          <span class="skill-name">${skill.name}</span>
          <span class="tier-badge ${tierClass}">${skill.tier}</span>
        `;
        container.appendChild(item);
      });
    };

    renderCategory(skillsData.videoEditing, 'skillsVideoList');
    renderCategory(skillsData.graphicDesign, 'skillsDesignList');
    renderCategory(skillsData.uiVisual, 'skillsUiList');
  }

  renderProcess() {
    const processSteps = window.InitialPortfolioData ? window.InitialPortfolioData.processSteps : [];
    const container = document.getElementById('processGrid');
    if (!container) return;

    container.innerHTML = '';
    processSteps.forEach(step => {
      const card = document.createElement('div');
      card.className = 'process-step-card';
      card.innerHTML = `
        <div class="step-number">${step.num} — PROCESS</div>
        <h3 class="step-name">${step.name}</h3>
        <p class="step-desc">${step.desc}</p>
      `;
      container.appendChild(card);
    });
  }

  renderServices() {
    const services = window.InitialPortfolioData ? window.InitialPortfolioData.services : [];
    const container = document.getElementById('servicesGrid');
    if (!container) return;

    container.innerHTML = '';
    services.forEach(srv => {
      const card = document.createElement('div');
      card.className = 'service-card';
      card.innerHTML = `
        <h3 class="service-title">${srv.title}</h3>
        <p class="service-desc">${srv.desc}</p>
      `;
      container.appendChild(card);
    });
  }

  renderExperience() {
    const expList = window.InitialPortfolioData ? window.InitialPortfolioData.experience : [];
    const container = document.getElementById('experienceContainer');
    if (!container) return;

    container.innerHTML = '';
    expList.forEach(exp => {
      const block = document.createElement('div');
      block.className = 'experience-block';
      block.innerHTML = `
        <div class="exp-card-header">
          <div>
            <h4 class="exp-role-title">${exp.role}</h4>
            <div class="exp-company">${exp.client}</div>
          </div>
          <span class="exp-period">${exp.period}</span>
        </div>
        <ul class="exp-bullets">
          ${exp.bullets.map(b => `<li>${b}</li>`).join('')}
        </ul>
      `;
      container.appendChild(block);
    });
  }

  updateResumeDownloadLink() {
    const resumeBtn = document.getElementById('downloadResumeBtn');
    const headerResumeBtn = document.getElementById('headerResumeBtn');
    const resumeUrl = 'assets/Arumugam_E_Resume_VideoEditor_GraphicDesigner. (2).pdf';
    const resumeName = 'Arumugam_E_Resume_VideoEditor_GraphicDesigner.pdf';

    const setupBtn = (btn) => {
      if (!btn) return;
      btn.href = resumeUrl;
      btn.download = resumeName;
      btn.target = '_blank';
    };

    setupBtn(resumeBtn);
    setupBtn(headerResumeBtn);
  }

  bindEvents() {
    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentFilter = btn.getAttribute('data-filter');
        this.renderWorkGrid();
      });
    });

    // Mobile nav toggle
    const menuBtn = document.getElementById('mobileMenuBtn');
    const navDrawer = document.getElementById('mobileNavDrawer');
    if (menuBtn && navDrawer) {
      menuBtn.addEventListener('click', () => {
        navDrawer.classList.toggle('open');
      });
      navDrawer.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          navDrawer.classList.remove('open');
        });
      });
    }

    // Copy Email to Clipboard helper buttons
    const emailAddr = (this.profile && this.profile.email) || 'arumugame6114@gmail.com';
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(emailAddr).then(() => {
          this.showToast(`Email copied: ${emailAddr}`);
        }).catch(() => {
          this.showToast(`Email: ${emailAddr}`);
        });
      });
    }

    const aboutEmailEl = document.getElementById('aboutEmail');
    if (aboutEmailEl) {
      aboutEmailEl.addEventListener('click', (e) => {
        navigator.clipboard.writeText(emailAddr);
        this.showToast(`Email copied: ${emailAddr}`);
      });
    }

    const linkEmailEl = document.getElementById('linkEmail');
    if (linkEmailEl) {
      linkEmailEl.addEventListener('click', (e) => {
        navigator.clipboard.writeText(emailAddr);
        this.showToast(`Email copied: ${emailAddr}`);
      });
    }

    // Contact form validation & submission feedback
    const contactForm = document.getElementById('contactForm');
    const feedbackAlert = document.getElementById('contactFeedback');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('contactName').value.trim();
        const email = document.getElementById('contactEmail').value.trim();
        const type = document.getElementById('contactType').value;
        const msg = document.getElementById('contactMsg').value.trim();

        if (!name || !email || !msg) {
          alert('Please complete all required fields.');
          return;
        }

        const recipient = (this.profile && this.profile.email) || 'arumugame6114@gmail.com';
        const subject = `Project Inquiry from ${name} [${type}]`;
        const body = `Name: ${name}\nEmail: ${email}\nProject Type: ${type}\n\nProject Details:\n${msg}`;
        
        const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        if (feedbackAlert) {
          feedbackAlert.className = 'form-feedback-alert success';
          feedbackAlert.innerHTML = `
            <div style="font-weight: 600; margin-bottom: 0.4rem; display: flex; align-items: center; gap: 0.5rem; color: #34d399;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              <span>Inquiry Prepared for ${recipient}</span>
            </div>
            <p style="font-size: 0.84rem; margin-bottom: 0.75rem; color: var(--text-main);">
              Thank you, <strong>${name}</strong>! Choose an option below to send your inquiry:
            </p>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <a href="${mailtoUrl}" class="btn btn-primary" style="font-size: 0.76rem; padding: 0.4rem 0.8rem;">
                <span>Open Default Mail App</span>
              </a>
              <a href="${gmailUrl}" target="_blank" rel="noopener" class="btn btn-secondary" style="font-size: 0.76rem; padding: 0.4rem 0.8rem;">
                <span>Compose in Gmail Web</span>
              </a>
              <button type="button" class="btn btn-secondary" id="copyInquiryTextBtn" style="font-size: 0.76rem; padding: 0.4rem 0.8rem;">
                <span>Copy Inquiry Text</span>
              </button>
            </div>
          `;
          feedbackAlert.scrollIntoView({ behavior: 'smooth' });

          const copyInquiryBtn = document.getElementById('copyInquiryTextBtn');
          if (copyInquiryBtn) {
            copyInquiryBtn.addEventListener('click', () => {
              navigator.clipboard.writeText(`To: ${recipient}\nSubject: ${subject}\n\n${body}`).then(() => {
                this.showToast('Inquiry text copied to clipboard!');
              });
            });
          }
        }

        // Safely trigger local mailto without opening blank tabs
        window.location.href = mailtoUrl;

        this.showToast('Inquiry drafted successfully!');
        contactForm.reset();
      });
    }
  }

  showToast(message) {
    const toast = document.getElementById('copyToast');
    const toastMsg = document.getElementById('toastMessage');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  startTimecodeTicker() {
    const timecodeEl = document.getElementById('heroTimecode');
    if (!timecodeEl) return;

    let frames = 0;
    let seconds = 14;
    let minutes = 2;
    let hours = 1;

    setInterval(() => {
      frames++;
      if (frames >= 24) {
        frames = 0;
        seconds++;
        if (seconds >= 60) {
          seconds = 0;
          minutes++;
          if (minutes >= 60) {
            minutes = 0;
            hours++;
          }
        }
      }

      const pad = (n) => (n < 10 ? '0' + n : n);
      timecodeEl.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
    }, 1000 / 24);
  }

  initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, { threshold: 0.05 });

    document.querySelectorAll('.section-padding, .project-card, .case-study-card').forEach(el => {
      observer.observe(el);
    });
  }
}

// Global App instance
window.appController = null;
document.addEventListener('DOMContentLoaded', () => {
  window.appController = new AppController();
});
