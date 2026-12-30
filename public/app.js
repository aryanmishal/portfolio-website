const apiStatusEl = document.getElementById('apiStatus');
const aboutContentEl = document.getElementById('aboutContent');
const statsListEl = document.getElementById('statsList');
const skillsGridEl = document.getElementById('skillsGrid');
const socialLinksEl = document.getElementById('socialLinks');
const filterBarEl = document.getElementById('filterBar');
const projectsGridEl = document.getElementById('projectsGrid');
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formFeedback = document.getElementById('formFeedback');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav toggle
navToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Check API health
async function loadHealth() {
  try {
    const res = await fetch('/api/health');
    const json = await res.json();
    if (json.ok) {
      apiStatusEl.textContent = 'API Online';
      apiStatusEl.classList.add('online');
    } else {
      apiStatusEl.textContent = 'API Issue';
    }
  } catch {
    apiStatusEl.textContent = 'Offline';
  }
}

// Load profile, skills, and social links
async function loadProfile() {
  try {
    const res = await fetch('/api/profile');
    const { data } = await res.json();
    if (!data) return;

    document.getElementById('heroName').textContent = data.name;
    document.getElementById('heroRole').textContent = data.role;
    document.getElementById('heroTagline').textContent = data.tagline;

    aboutContentEl.innerHTML = data.about.map((p) => `<p>${escapeHtml(p)}</p>`).join('');

    statsListEl.innerHTML = data.stats
      .map(
        (s) => `
        <div class="stat-item">
          <span class="stat-label">${escapeHtml(s.label)}</span>
          <span class="stat-value">${escapeHtml(s.value)}</span>
        </div>`
      )
      .join('');

    skillsGridEl.innerHTML = Object.entries(data.skills)
      .map(
        ([group, items]) => `
        <div class="skill-group">
          <h3>${escapeHtml(group)}</h3>
          <div class="tag-list">
            ${items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join('')}
          </div>
        </div>`
      )
      .join('');

    socialLinksEl.innerHTML = data.socials
      .map(
        (social) => `
        <a class="social-link" href="${escapeHtml(social.url)}" target="_blank" rel="noopener">
          ${escapeHtml(social.label)}
        </a>`
      )
      .join('');
  } catch (err) {
    console.error('Failed to load profile:', err);
  }
}

// Load and render projects with category filter
async function loadProjects(category = 'All') {
  try {
    const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    const res = await fetch(`/api/projects${query}`);
    const json = await res.json();

    if (json.categories && filterBarEl.children.length <= 1) {
      filterBarEl.innerHTML = json.categories
        .map(
          (cat) => `
          <button class="filter-btn ${cat === category ? 'active' : ''}" data-category="${escapeHtml(cat)}">
            ${escapeHtml(cat)}
          </button>`
        )
        .join('');

      filterBarEl.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          filterBarEl.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          loadProjects(btn.dataset.category);
        });
      });
    }

    if (!json.data || json.data.length === 0) {
      projectsGridEl.innerHTML = '<p class="project-card">No projects in this category yet.</p>';
      return;
    }

    projectsGridEl.innerHTML = json.data
      .map(
        (project) => `
        <article class="project-card">
          <div class="project-meta">
            <span>${escapeHtml(project.category)}</span>
            <span>${escapeHtml(project.year)}</span>
          </div>
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.summary)}</p>
          <div class="tag-list">
            ${project.tech.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="project-links">
            <a href="${escapeHtml(project.liveUrl)}">Live Demo &rarr;</a>
            <a href="${escapeHtml(project.repoUrl)}">Source Code &rarr;</a>
          </div>
        </article>`
      )
      .join('');
  } catch (err) {
    console.error('Failed to load projects:', err);
    projectsGridEl.innerHTML = '<p class="project-card">Could not load projects from the API.</p>';
  }
}

// Handle contact form submission
contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  formFeedback.textContent = '';
  formFeedback.className = 'form-feedback';
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  const payload = {
    name: contactForm.name.value.trim(),
    email: contactForm.email.value.trim(),
    message: contactForm.message.value.trim()
  };

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();

    if (res.ok && json.ok) {
      formFeedback.textContent = json.message;
      formFeedback.classList.add('success');
      contactForm.reset();
    } else {
      formFeedback.textContent = json.error || 'Please check your inputs and try again.';
      formFeedback.classList.add('error');
    }
  } catch {
    formFeedback.textContent = 'Network error. Please try again.';
    formFeedback.classList.add('error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message';
  }
});

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

loadHealth();
loadProfile();
loadProjects();
