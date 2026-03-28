
// ============================================================
// CURSOR
// ============================================================
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
});
function animRing() {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    cursorRing.style.left = rx + 'px'; cursorRing.style.top = ry + 'px';
    requestAnimationFrame(animRing);
}
animRing();

// ============================================================
// PARTICLES
// ============================================================
(function () {
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];
    function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight }
    resize(); window.addEventListener('resize', resize);
    const N = 70;
    for (let i = 0; i < N; i++) particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.4 + 0.1
    });
    function draw() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
            if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(59,130,246,${p.alpha})`;
            ctx.fill();
        });
        // Connect nearby particles
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(59,130,246,${0.06 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(draw);
    }
    draw();
})();

// ============================================================
// TYPED TEXT
// ============================================================
(function () {
    const el = document.getElementById('typed-text');
    const phrases = ['Automation Engineer', 'Backend Developer', 'Python Expert', 'Systems Architect', 'Ericsson Engineer'];
    let pi = 0, ci = 0, deleting = false;
    function type() {
        const phrase = phrases[pi];
        el.textContent = deleting ? phrase.slice(0, ci--) : phrase.slice(0, ci++);
        let delay = deleting ? 60 : 90;
        if (!deleting && ci > phrase.length) { delay = 2000; deleting = true }
        else if (deleting && ci < 0) { deleting = false; pi = (pi + 1) % phrases.length; ci = 0; delay = 400 }
        setTimeout(type, delay);
    }
    type();
})();

// ============================================================
// SCROLL ANIMATIONS + COUNTUP
// ============================================================
const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            // CountUp
            const nums = e.target.querySelectorAll('.stat-num[data-target]');
            nums.forEach(num => {
                if (num.dataset.animated) return;
                num.dataset.animated = 1;
                const target = +num.dataset.target;
                const dur = 1500;
                const start = performance.now();
                function step(now) {
                    const progress = Math.min((now - start) / dur, 1);
                    const ease = 1 - Math.pow(1 - progress, 3);
                    num.textContent = Math.floor(ease * target);
                    if (progress < 1) requestAnimationFrame(step);
                    else num.textContent = target;
                }
                requestAnimationFrame(step);
            });
            // Skill bars
            const fills = e.target.querySelectorAll('.skill-fill');
            fills.forEach((f, i) => {
                setTimeout(() => {
                    const w = parseFloat(f.dataset.width || 0);
                    f.style.transform = `scaleX(${w})`;
                }, i * 80);
            });
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll('.fade-up,.stat-item').forEach(el => io.observe(el));
// Also observe skill cards individually
document.querySelectorAll('.skill-cat-card').forEach(el => io.observe(el));

// ============================================================
// NAV SCROLL + ACTIVE
// ============================================================
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    navbar.style.background = window.scrollY > 50 ? 'rgba(6,9,18,0.95)' : 'rgba(6,9,18,0.7)';
    // Active link
    const sections = ['hero', 'about', 'projects', 'skills', 'contact'];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const link = document.querySelector(`.nav-links a[href="#${id}"]`);
        if (link) link.classList.toggle('active', rect.top <= 100 && rect.bottom > 100);
    });
});

// ============================================================
// PROJECT FILTER
// ============================================================
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.project-card').forEach(card => {
      const cats = card.dataset.category || '';
      // Check if filter is in categories OR if filter is 'all'
      card.style.display = (filter === 'all' || cats.includes(filter)) ? 'flex' : 'none';
    });
  });
});

// ============================================================
// CONTACT FORM
// ============================================================
function handleFormSubmit() {
    const name = document.getElementById('f-name').value.trim();
    const email = document.getElementById('f-email').value.trim();
    const subject = document.getElementById('f-subject').value.trim();
    const message = document.getElementById('f-message').value.trim();
    if (!name || !email || !subject || !message) {
        alert('Please fill in all fields.');
        return;
    }
    // Simulate submission
    document.getElementById('form-fields').style.display = 'none';
    document.getElementById('form-success').classList.add('show');
}

// ============================================================
// HAMBURGER MENU
// ============================================================
document.getElementById('hamburger').addEventListener('click', () => {
    const nl = document.getElementById('nav-links');
    nl.style.display = nl.style.display === 'flex' ? 'none' : 'flex';
    nl.style.flexDirection = 'column';
    nl.style.position = 'absolute';
    nl.style.top = '72px';
    nl.style.left = '0';
    nl.style.right = '0';
    nl.style.background = 'rgba(6,9,18,0.98)';
    nl.style.padding = '20px';
    nl.style.borderBottom = '1px solid rgba(255,255,255,0.08)';
});

// ============================================================
// RESUME DOWNLOAD (opens mailto as fallback)
// ============================================================
document.getElementById('resume-btn').addEventListener('click', e => {
    e.preventDefault();
    alert('Resume download: Please add your resume PDF to this project and update this link. For now, reach out via email at aditya.prakash7665@gmail.com');
});

// Observe stats section
const statsSection = document.getElementById('stats');
if (statsSection) io.observe(statsSection);


// ============================================================================
// CASE STUDY MODAL LOGIC
// ============================================================================

// Project data for dynamic content
const projectData = {
    'gdr-tool': {
        title: 'GDR Tool — The Corruption Killer',
        tagline: 'Re-architected Excel data management to PostgreSQL-backed ACID solution',
        category: 'Full Stack + Automation',
        duration: '2024 · 3 Months',
        stats: [
            { value: '100%', label: 'Data Integrity', color: 'var(--green)' },
            { value: '0', label: 'Corruption Events', color: 'var(--blue)' },
            { value: '2.4K', label: 'Records Processed', color: 'var(--purple)' },
            { value: '3 mo', label: 'Development', color: 'var(--amber)' }
        ],
        problems: [
            'Excel files on shared drives caused frequent <strong>file corruption</strong> during concurrent access',
            'No audit trail — impossible to track who changed what and when',
            'Manual validation led to <strong>human errors</strong> in critical inventory records',
            'Zero rollback capability — one bad save could lose hours of work'
        ],
        solutions: [
            {
                title: '🗄️ PostgreSQL Backend',
                desc: 'Migrated from file-based storage to ACID-compliant PostgreSQL with proper indexing, foreign keys, and transaction isolation.',
                tags: ['ACID Transactions', 'Row-Level Locking', 'Automated Backups'],
                color: 'var(--blue)'
            },
            {
                title: '🌐 Flask Web Interface',
                desc: 'Built familiar Excel-like UI with Flask + Bootstrap so users needed zero retraining. Added real-time validation and auto-save.',
                tags: ['Zero Training Required', 'Auto-Save Every 30s', 'Real-time Validation'],
                color: 'var(--purple)'
            },
            {
                title: '🔐 Audit & Rollback',
                desc: 'Every change logged with user, timestamp, and before/after values. One-click rollback to any previous state.',
                tags: ['Full Audit Trail', 'Point-in-Time Recovery', 'Change Diff Viewer'],
                color: 'var(--green)'
            }
        ],
        results: [
            { value: '100%', desc: 'Eliminated data corruption incidents — zero file losses since launch', color: 'var(--green)' },
            { value: '3.2x', desc: 'Faster data processing — batch operations now complete in seconds, not minutes', color: 'var(--blue)' },
            { value: '0 hrs', desc: 'Training time — users adopted new system immediately due to familiar UI', color: 'var(--purple)' }
        ],
        tech: ['🐍 Python 3.11', '🌐 Flask 3.0', '🗄️ PostgreSQL 15', '🔗 SQLAlchemy 2.0', '🎨 Bootstrap 5', '⚡ jQuery 3.7', '🔐 JWT Auth', '📊 Pandas'],
        lessons: [
            '<strong>User familiarity > Technical perfection</strong> — Keeping the Excel-like UI was critical for adoption',
            '<strong>Audit trails are non-negotiable</strong> for business-critical data systems',
            '<strong>Test transactions at scale early</strong> — what works for 100 rows may fail at 10K'
        ]
    },
    'bulk-ticket': {
        title: 'Bulk Ticket Manager — The Workflow Accelerator',
        tagline: 'Full-stack Flask app with RBAC for engineering support ticket management',
        category: 'Full Stack',
        duration: '2024 · 2 Months',
        stats: [
            { value: '70%', label: 'Time Saved', color: 'var(--green)' },
            { value: 'RBAC', label: 'Role-Based Access', color: 'var(--blue)' },
            { value: '500+', label: 'Tickets/Month', color: 'var(--purple)' },
            { value: '2 mo', label: 'Development', color: 'var(--amber)' }
        ],
        problems: [
            'Manual ticket creation was <strong>time-consuming</strong> — 15+ minutes per ticket',
            'No visibility into team progress — managers couldn\'t track workload distribution',
            'Duplicate tickets flooded the system due to lack of validation',
            'No role-based permissions — everyone could modify any ticket'
        ],
        solutions: [
            {
                title: '⚡ Bulk Operations API',
                desc: 'REST API endpoints for creating, updating, and tracking 100+ tickets in single request. CSV import with validation.',
                tags: ['Bulk Create', 'CSV Import', 'Auto-Validation'],
                color: 'var(--blue)'
            },
            {
                title: '👥 RBAC System',
                desc: '4-level role hierarchy (Admin, Manager, User, Viewer) with granular permissions per ticket status and field.',
                tags: ['4 Role Levels', 'Field-Level Permissions', 'Status-Based Access'],
                color: 'var(--purple)'
            },
            {
                title: '📊 Real-Time Dashboard',
                desc: 'Live progress tracking with filters, search, and export. Managers see team workload at a glance.',
                tags: ['Live Updates', 'Advanced Filters', 'Excel Export'],
                color: 'var(--green)'
            }
        ],
        results: [
            { value: '70%', desc: 'Reduced ticket creation time from 15 min to 4 min average', color: 'var(--green)' },
            { value: '95%', desc: 'Duplicate ticket reduction through smart validation rules', color: 'var(--blue)' },
            { value: '4x', desc: 'Faster resolution time with better visibility and assignment', color: 'var(--purple)' }
        ],
        tech: ['🐍 Python 3.11', '🌐 Flask 3.0', '🗄️ PostgreSQL 15', '🔗 REST API', '🎨 Bootstrap 5', '⚡ jQuery 3.7', '🔐 JWT Auth', '📊 Chart.js'],
        lessons: [
            '<strong>Bulk operations need idempotency</strong> — same CSV uploaded twice shouldn\'t create duplicates',
            '<strong>RBAC complexity grows fast</strong> — plan permission matrix before coding',
            '<strong>Real-time updates require polling or WebSockets</strong> — chose polling for simplicity'
        ]
    },

    // ============================================================================
    // PROJECT 3: TELECOM AUTOMATION SUITE
    // ============================================================================
    'telecom-automation': {
        title: 'Telecom Automation Suite — The Network Modernizer',
        tagline: 'Python scripts for IPv4→IPv6 migration with Pexpect device automation',
        category: 'Automation + DevOps',
        duration: '2023 · 4 Months',
        stats: [
            { value: '0', label: 'Human Errors', color: 'var(--green)' },
            { value: 'IPv6', label: 'Migration Ready', color: 'var(--blue)' },
            { value: '10K+', label: 'Configs Processed', color: 'var(--purple)' },
            { value: '4 mo', label: 'Development', color: 'var(--amber)' }
        ],
        problems: [
            'Manual IPv4→IPv6 conversion was <strong>error-prone</strong> — one wrong digit breaks connectivity',
            'Legacy network devices required <strong>CLI access</strong> — no API available',
            'XML config files were complex and nested — manual parsing took hours',
            'No validation before deployment — mistakes discovered only after outages'
        ],
        solutions: [
            {
                title: '🔍 XML Parser Engine',
                desc: 'Custom Python parser for telecom XML configs with schema validation and IPv4 extraction.',
                tags: ['XML Schema Validation', 'Regex Extraction', 'Error Reporting'],
                color: 'var(--blue)'
            },
            {
                title: '🔄 IPv6 Generator',
                desc: 'Algorithm to generate validated IPv6 equivalents from IPv4 addresses with subnet calculations.',
                tags: ['Subnet Calculation', 'Validation Rules', 'Conflict Detection'],
                color: 'var(--purple)'
            },
            {
                title: '🤖 Pexpect Automation',
                desc: 'Live device interaction via SSH with automated command execution and response parsing.',
                tags: ['SSH Automation', 'Command Queuing', 'Response Validation'],
                color: 'var(--green)'
            }
        ],
        results: [
            { value: '100%', desc: 'Eliminated manual configuration errors in IPv6 migration', color: 'var(--green)' },
            { value: '10x', desc: 'Faster config processing — hours reduced to minutes', color: 'var(--blue)' },
            { value: '0', desc: 'Network outages due to configuration mistakes post-deployment', color: 'var(--purple)' }
        ],
        tech: ['🐍 Python 3.9', '📄 XML Parsing', '🤖 Pexpect', '🐧 Linux', '📝 Shell Scripting', '🔐 SSH', '📊 Regex', '🔧 Cron Jobs'],
        lessons: [
            '<strong>Network automation needs rollback plans</strong> — always test in staging first',
            '<strong>Device responses vary</strong> — handle timeout and unexpected output gracefully',
            '<strong>IPv6 validation is complex</strong> — use established libraries, don\'t reinvent'
        ]
    },

    // ============================================================================
    // PROJECT 4: ONE STOP INVENTORY
    // ============================================================================
    'one-stop-inventory': {
        title: 'One Stop Inventory — Multi-Domain Management',
        tagline: 'Enterprise Django system with RBAC, Excel import/export, email notifications',
        category: 'Full Stack + Enterprise',
        duration: '2024 · 5 Months',
        stats: [
            { value: 'RBAC', label: 'Role-Based Access', color: 'var(--green)' },
            { value: '✓', label: 'ACID Compliant', color: 'var(--blue)' },
            { value: 'Multi', label: 'Domain Support', color: 'var(--purple)' },
            { value: '5 mo', label: 'Development', color: 'var(--amber)' }
        ],
        problems: [
            'Multiple teams needed <strong>different access levels</strong> to same data — no unified system',
            'Excel-based workflows caused <strong>version conflicts</strong> and data inconsistencies',
            'No audit trail for data changes — compliance requirements not met',
            'Manual email notifications were missed — team coordination suffered'
        ],
        solutions: [
            {
                title: '🏢 Multi-Domain Architecture',
                desc: 'Single codebase serving multiple domains/teams with isolated data views and custom column mappings per team.',
                tags: ['Domain Isolation', 'Custom Columns', 'Team-Specific Views'],
                color: 'var(--blue)'
            },
            {
                title: '🔐 Advanced RBAC + Approval',
                desc: '5-level role system (View, Add, Update, Delete, Edit) with admin approval workflow for access requests.',
                tags: ['5 Role Levels', 'Approval Workflow', 'Access Requests'],
                color: 'var(--purple)'
            },
            {
                title: '📧 Automated Notifications',
                desc: 'HTML email notifications on data upload with attachment, recipient filtering, and action steps.',
                tags: ['HTML Emails', 'File Attachments', 'Smart Filtering'],
                color: 'var(--green)'
            }
        ],
        results: [
            { value: '5+', desc: 'Teams managed on single platform with isolated access', color: 'var(--green)' },
            { value: '100%', desc: 'Audit compliance achieved with full change tracking', color: 'var(--blue)' },
            { value: '90%', desc: 'Reduction in coordination emails through automated notifications', color: 'var(--purple)' }
        ],
        tech: ['🐍 Python 3.11', '🌐 Django 4.2', '🗄️ PostgreSQL 15', '📊 Pandas', '📧 SMTP', '📝 openpyxl', '🎨 Bootstrap 5', '⚡ jQuery 3.7'],
        lessons: [
            '<strong>Multi-tenancy adds complexity</strong> — plan data isolation strategy early',
            '<strong>Email deliverability matters</strong> — use proper headers, SPF, DKIM in production',
            '<strong>Approval workflows need reminders</strong> — implement notification escalation'
        ]
    }
};

// Open case study with project ID
function openCaseStudy(projectId) {
    const modal = document.getElementById('caseStudyModal');
    const data = projectData[projectId];

    if (!data) {
        console.error('Project not found:', projectId);
        return;
    }

    // Populate content dynamically
    document.querySelector('.case-title').textContent = data.title.split('—')[0].trim();
    document.querySelector('.case-tagline').textContent = data.tagline;
    document.querySelector('.project-cat-tag').textContent = data.category;
    document.querySelector('.case-header span:last-child').textContent = data.duration;

    // Update stats
    const statCards = document.querySelectorAll('.stat-card');
    data.stats.forEach((stat, i) => {
        if (statCards[i]) {
            statCards[i].querySelector('div:first-child').textContent = stat.value;
            statCards[i].querySelector('div:last-child').textContent = stat.label;
            statCards[i].querySelector('div:first-child').style.color = stat.color;
        }
    });

    // Show modal with animation
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scroll

    // Trigger fade-up animations
    setTimeout(() => {
        modal.querySelectorAll('.fade-up').forEach((el, i) => {
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, i * 100);
        });
    }, 50);

    // Initialize modal particles
    initModalParticles();
}

// Close case study
function closeCaseStudy() {
    const modal = document.getElementById('caseStudyModal');
    modal.style.display = 'none';
    document.body.style.overflow = '';

    // Reset animations for next open
    modal.querySelectorAll('.fade-up').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
    });
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCaseStudy();
    }
});

// Close on backdrop click
document.getElementById('caseStudyModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'caseStudyModal') {
        closeCaseStudy();
    }
});

// ============================================================================
// MODAL PARTICLES (Simplified version of hero particles)
// ============================================================================
function initModalParticles() {
    const canvas = document.getElementById('modal-particles');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const N = 40; // Fewer particles for modal
    for (let i = 0; i < N; i++) {
        particles.push({
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.2,
            vy: (Math.random() - 0.5) * 0.2,
            r: Math.random() * 1.2 + 0.3,
            alpha: Math.random() * 0.3 + 0.1
        });
    }

    function draw() {
        if (document.getElementById('caseStudyModal').style.display === 'none') return;

        ctx.clearRect(0, 0, W, H);

        particles.forEach(p => {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
            if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(59,130,246,${p.alpha})`;
            ctx.fill();
        });

        // Connect nearby
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(59,130,246,${0.04 * (1 - dist / 100)})`;
                    ctx.lineWidth = 0.3;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(draw);
    }
    draw();
}

// Project card click handler
document.querySelectorAll('.proj-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const card = e.target.closest('.project-card');
        const projectId = card?.dataset.projectId;
        if (projectId && typeof openCaseStudy === 'function') {
            openCaseStudy(projectId);
        }
    });
});

// if (window.location.href.includes('formsubmit.co')) {
//     setTimeout(() => {
//         window.location.href = '/#contact';
//     }, 2000);
// }

// Form Submit Handler with FormSubmit.co
document.getElementById('contactForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const form = this;
    const submitBtn = document.getElementById('submitBtn');
    const originalBtnText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.3);border-radius:50%;border-top-color:white;animation:spin 1s linear infinite;margin-right:8px"></span> Sending...';
    
    try {
        const formData = new FormData(form);
        
        const response = await fetch(form.action, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            // Show success message
            document.getElementById('form-fields').style.display = 'none';
            document.getElementById('form-success').style.display = 'block';
            
            // Reset form
            form.reset();
            
            // Scroll to success message
            document.getElementById('form-success').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        } else {
            throw new Error('Form submission failed');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Something went wrong. Please try again or email me directly at aditya.prakash7665@gmail.com');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
    }
});

// Reset form function
function resetForm() {
    document.getElementById('form-fields').style.display = 'block';
    document.getElementById('form-success').style.display = 'none';
    document.getElementById('contactForm').reset();
}

// Add spin animation
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);