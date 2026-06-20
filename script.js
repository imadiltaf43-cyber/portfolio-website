// ═══════════════════════════════════════
//  DATA LAYER — Supabase persistence (with localStorage offline fallback)
// ═══════════════════════════════════════

const ADMIN_USER = 'imad';
const ADMIN_PASS = 'imad@2026';

// ── Supabase setup ──
const SUPABASE_URL = 'https://xddvxbomrzqszdmexlzn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhkZHZ4Ym9tcnpxc3pkbWV4bHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5MzA5MTYsImV4cCI6MjA5NzUwNjkxNn0.e5iofVBPRkZO6XDCR2f02KDMYYw5aHUaRT91rkclUYQ';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const DEFAULT_PROJECTS = [
    {
        id: 'p1', name: 'COMSATS GPT', category: 'mobile',
        desc: 'AI-powered mobile app using RAG architecture with Gemini LLM integration for university-related queries. Features real-time Q&A, document retrieval, and smart campus assistance.',
        tags: ['Flutter', 'AI / RAG', 'Gemini'],
        date: 'Jan 2026', color: 'from-indigo-500 to-purple-600', link: '', github: '', image: ''
    },
    {
        id: 'p2', name: 'InstalMate (Web)', category: 'web',
        desc: 'Full-stack installment-based e-commerce system with role-based access (admin / buyer / seller), automated WhatsApp notifications, installment tracking, and MVC architecture in Laravel.',
        tags: ['Laravel', 'MVC', 'PHP'],
        date: 'Dec 2025', color: 'from-pink-500 to-orange-600', link: '', github: '', image: ''
    },
    {
        id: 'p3', name: 'Fitness Tracker', category: 'mobile',
        desc: 'Cross-platform fitness application with Supabase authentication, Provider state management, workout logging, progress charts, and a clean Material 3 UI.',
        tags: ['Flutter', 'Supabase', 'Provider'],
        date: 'Oct 2025', color: 'from-cyan-500 to-blue-600', link: '', github: '', image: ''
    },
    {
        id: 'p4', name: 'Mobile App Designs', category: 'design',
        desc: 'Collection of UI/UX prototypes designed at Fursan Studio — e-commerce, health apps, food delivery — with full Figma design systems, component libraries, and interactive prototypes.',
        tags: ['Figma', 'UI/UX', 'Prototyping'],
        date: 'Aug 2025', color: 'from-purple-500 to-pink-600', link: '', github: '', image: ''
    },
    {
        id: 'p5', name: 'Brand Identity Projects', category: 'design',
        desc: 'Brand identity work for multiple clients including logo design, visual systems, typography guidelines, color palettes, stationery mockups, and marketing collateral using Illustrator & Photoshop.',
        tags: ['Illustrator', 'Branding', 'Photoshop'],
        date: '2024–2025', color: 'from-yellow-500 to-orange-600', link: '', github: '', image: ''
    },
    {
        id: 'p6', name: 'Verses', category: 'mobile',
        desc: 'A complete social media platform for poetry publishing built in Flutter — features a scrollable poetry feed, like/comment/share, follow system, user profiles, story-style highlights, DMs, push notifications, and Firebase real-time backend. Behaves like a fully-fledged social network tailored for poets.',
        tags: ['Flutter', 'Firebase', 'Social App'],
        date: 'Mar 2026', color: 'from-rose-500 to-fuchsia-600', link: '', github: '', image: ''
    },
    {
        id: 'p7', name: 'InstalMate (Mobile)', category: 'mobile',
        desc: 'Flutter mobile app version of InstalMate — full installment-based shopping experience with buyer/seller/admin roles, product listing, installment plan selection, payment tracking, push notifications, and a clean modern UI mirroring the web platform.',
        tags: ['Flutter', 'Firebase', 'E-Commerce'],
        date: 'Feb 2026', color: 'from-amber-500 to-orange-600', link: '', github: '', image: ''
    },
    {
        id: 'p8', name: 'ShopElite', category: 'web',
        desc: 'A complete e-commerce website built with HTML, CSS & JavaScript — features admin and user roles, full shopping cart flow, product management dashboard, order processing, payment gateway integration (Stripe/PayPal), inventory management, order history, and responsive design.',
        tags: ['HTML/CSS/JS', 'E-Commerce', 'Admin Panel'],
        date: 'Apr 2026', color: 'from-emerald-500 to-teal-600', link: '', github: '', image: ''
    }
];

const DEFAULT_PROFILE = {
    name: 'Syed Imad Iltaf',
    title: 'Creative Technologist',
    bio: 'Flutter Developer · UI/UX Designer · Full-Stack Engineer crafting experiences that feel alive.',
    email: 'imadiltaf43@gmail.com',
    phone: '+92 325 9019 519',
    github: 'https://github.com/imadiltaf43-cyber',
    linkedin: '',
    photo: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=700&auto=format&fit=crop&q=80'
};

// ── localStorage helpers — used only as an offline fallback cache ──
function getLocalCache(key, def) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch { return def; }
}
function setLocalCache(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) { console.warn('Local cache error', e); }
}

// ── Supabase read/write — every visitor reads/writes the same shared rows ──
async function fetchFromSupabase(key, def) {
    try {
        const { data, error } = await supabaseClient
            .from('portfolio_data')
            .select('value')
            .eq('key', key)
            .maybeSingle();
        if (error) throw error;
        if (data && data.value) {
            setLocalCache('portfolio_' + key, data.value); // keep an offline copy
            return data.value;
        }
        // No row yet for this key — seed it with defaults so future visitors get the same baseline
        await supabaseClient.from('portfolio_data').upsert({ key, value: def });
        setLocalCache('portfolio_' + key, def);
        return def;
    } catch (e) {
        console.warn('Supabase fetch failed, using local/offline data for "' + key + '":', e);
        return getLocalCache('portfolio_' + key, def);
    }
}

async function saveToSupabase(key, val) {
    setLocalCache('portfolio_' + key, val); // update local cache immediately for snappy UI
    try {
        const { error } = await supabaseClient
            .from('portfolio_data')
            .upsert({ key, value: val, updated_at: new Date().toISOString() });
        if (error) throw error;
        return true;
    } catch (e) {
        console.warn('Supabase save failed for "' + key + '" — saved locally only:', e);
        showToast('⚠️ Saved locally, but could not sync online. Check your connection.');
        return false;
    }
}

let projects = getLocalCache('portfolio_projects', DEFAULT_PROJECTS); // populated for real after loadAllData()
let profile  = getLocalCache('portfolio_profile', DEFAULT_PROFILE);

async function loadAllData() {
    projects = await fetchFromSupabase('projects', DEFAULT_PROJECTS);
    profile  = await fetchFromSupabase('profile', DEFAULT_PROFILE);
}

// ═══════════════════════════════════════
//  PROJECT CARD RENDERER
// ═══════════════════════════════════════

const TAG_COLORS = {
    'Flutter': 'badge-flutter', 'Dart': 'badge-dart', 'Firebase': 'badge-firebase',
    'Laravel': 'badge-laravel', 'PHP': 'badge-laravel', 'HTML/CSS/JS': 'badge-web',
    'Figma': 'badge-figma', 'UI/UX': 'badge-figma', 'AI / RAG': 'badge-ai',
    'Gemini': 'badge-ai', 'Supabase': 'badge-dart', 'Provider': 'badge-flutter',
    'MVC': 'badge-laravel', 'Social App': 'badge-flutter', 'E-Commerce': 'badge-ecom',
    'Admin Panel': 'badge-web', 'Prototyping': 'badge-figma', 'Illustrator': 'badge-figma',
    'Branding': 'badge-figma', 'Photoshop': 'badge-figma', 'React': 'badge-react'
};

const PROJ_SVG = {
    mobile: `<svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>`,
    web: `<svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>`,
    design: `<svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path></svg>`
};

function renderProjects(filter = 'all') {
    const grid = document.getElementById('projectsGrid');
    const toShow = filter === 'all' ? projects : projects.filter(p => p.category === filter);
    grid.innerHTML = toShow.map(p => {
        const tags = (p.tags || []).map(t => `<span class="px-3 py-1 ${TAG_COLORS[t] || 'badge-web'} text-xs rounded-full font-medium">${t}</span>`).join('');
        const imgContent = p.image
            ? `<img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover" onerror="this.style.display='none'">`
            : `<div class="proj-img-icon bg-gradient-to-br ${p.color || 'from-indigo-500 to-purple-600'}">${PROJ_SVG[p.category] || PROJ_SVG.mobile}</div>`;
        const bg = p.image ? '' : `bg-gradient-to-br ${(p.color||'from-indigo-500 to-purple-600').replace('from-','from-').split(' ').map(c => c + '/20').join(' ')}`;

        // Primary click target: GitHub > live link > nothing
        const primaryUrl = p.github || p.link || '';
        const hasLink = !!primaryUrl;
        const cardTag  = hasLink ? `a href="${primaryUrl}" target="_blank" rel="noopener"` : 'div';
        const cardClose = hasLink ? 'a' : 'div';

        const githubIcon = `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>`;
        const eyeIcon   = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>`;
        const codeIcon  = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 7.5L4.5 12.5l5.25 5M14.25 7.5l5.25 5-5.25 5"></path></svg>`;

        return `
        <${cardTag} class="project-card group reveal-section block" data-category="${p.category}" data-id="${p.id}" style="${hasLink ? 'cursor:pointer;text-decoration:none;color:inherit;' : ''}">
            <div class="proj-img ${bg}">
                ${imgContent}
                <div class="proj-hover-overlay">
                    ${p.github
                        ? `<div class="proj-action-btn" title="View source on GitHub">${codeIcon}</div>`
                        : p.link
                        ? `<div class="proj-action-btn" title="Live Preview">${eyeIcon}</div>`
                        : `<div class="proj-action-btn" style="opacity:.45;cursor:default" title="No repo linked yet">${codeIcon}</div>`
                    }
                    ${p.github && p.link ? `<a href="${p.link}" target="_blank" rel="noopener" onclick="event.stopPropagation()" class="proj-action-btn" title="Live Preview">${eyeIcon}</a>` : ''}
                </div>
            </div>
            <div class="p-6">
                <div class="flex flex-wrap items-center gap-2 mb-3">${tags}</div>
                <h4 class="text-xl font-bold mb-2 group-hover:text-indigo-400 transition-colors flex items-center gap-2">
                    ${p.name}
                    ${hasLink ? `<span class="text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity text-base">↗</span>` : ''}
                </h4>
                <p class="text-gray-400 text-sm mb-4 line-clamp-3">${p.desc}</p>
                <div class="flex items-center justify-between">
                    <span class="text-xs px-3 py-1 rounded-full capitalize ${p.category==='mobile'?'bg-indigo-600/20 text-indigo-300':p.category==='web'?'bg-pink-600/20 text-pink-300':'bg-purple-600/20 text-purple-300'}">${p.category}</span>
                    <span class="text-sm text-gray-500 flex items-center gap-1">
                        ${p.github ? `<svg class="w-3.5 h-3.5 opacity-50" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>` : ''}
                        ${p.date}
                    </span>
                </div>
            </div>
        </${cardClose}>`;
    }).join('');

    // Trigger reveal for new cards
    setTimeout(() => {
        document.querySelectorAll('.reveal-section').forEach(el => {
            el.classList.add('visible');
        });
    }, 100);
}

// ═══════════════════════════════════════
//  SKILL BAR RENDERER
// ═══════════════════════════════════════
function renderSkillBars() {
    document.querySelectorAll('.skill-bar-item').forEach(item => {
        const skill = item.dataset.skill;
        const pct   = item.dataset.pct;
        const color = item.dataset.color;
        item.innerHTML = `
            <div class="flex justify-between mb-2">
                <span class="font-medium text-sm">${skill}</span>
                <span class="text-indigo-400 text-sm">${pct}%</span>
            </div>
            <div class="h-2 bg-white/10 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r ${color} rounded-full skill-bar-fill" style="width:0%;" data-target="${pct}%"></div>
            </div>`;
    });
}
renderSkillBars();

// ═══════════════════════════════════════
//  PROFILE APPLY
// ═══════════════════════════════════════
function applyProfile() {
    const p = profile;
    document.getElementById('heroName3').textContent = p.name;
    document.getElementById('heroBio').textContent = p.bio;
    document.getElementById('heroTagline').textContent = p.title;
    document.getElementById('heroNameCard').textContent = p.name;
    document.getElementById('aboutBio').textContent = `I'm ${p.name} — a Software Engineering student at COMSATS University Islamabad, passionate about crafting beautiful digital experiences. I live at the intersection of Flutter development, UI/UX design, and modern web engineering.`;
    if (p.photo) document.getElementById('heroPhoto').src = p.photo;
    if (p.email) {
        document.getElementById('heroEmailBtn').href = 'mailto:' + p.email;
        document.getElementById('avatarEmailBtn').href = 'mailto:' + p.email;
        document.getElementById('avatarEmailBtn').textContent = p.email;
        document.getElementById('contactEmail').href = 'mailto:' + p.email;
        document.getElementById('contactEmailText').textContent = p.email;
    }
    if (p.phone) {
        document.getElementById('contactPhone').href = 'tel:' + p.phone.replace(/\s/g,'');
        document.getElementById('contactPhoneText').textContent = p.phone;
    }
    if (p.github) document.getElementById('contactGithub').href = p.github;

    // Nav profile picture
    const navPic = document.getElementById('navProfilePic');
    if (navPic && p.photo) navPic.src = p.photo;

    // Profile modal
    const mPhoto = document.getElementById('profileModalPhoto');
    if (mPhoto && p.photo) mPhoto.src = p.photo;
    document.getElementById('profileModalName').textContent = p.name;
    document.getElementById('profileModalTitle').textContent = p.title;
    document.getElementById('profileModalBio').textContent = p.bio;
    if (p.email) {
        document.getElementById('profileModalEmail').href = 'mailto:' + p.email;
        document.getElementById('profileModalEmailText').textContent = p.email;
    }
    if (p.phone) {
        document.getElementById('profileModalPhone').href = 'tel:' + p.phone.replace(/\s/g,'');
        document.getElementById('profileModalPhoneText').textContent = p.phone;
    }
    const mGithub = document.getElementById('profileModalGithub');
    if (p.github) {
        mGithub.href = p.github;
        mGithub.style.display = '';
    } else {
        mGithub.style.display = 'none';
    }
    const mLinkedin = document.getElementById('profileModalLinkedin');
    if (p.linkedin) {
        mLinkedin.href = p.linkedin;
        mLinkedin.style.display = '';
    } else {
        mLinkedin.style.display = 'none';
    }
}
applyProfile();

// ═══════════════════════════════════════
//  PUBLIC PROFILE MODAL
// ═══════════════════════════════════════
function openProfile() {
    document.getElementById('profileModalOverlay').style.display = 'flex';
}
function closeProfile() {
    document.getElementById('profileModalOverlay').style.display = 'none';
}
document.getElementById('profileModalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'profileModalOverlay') closeProfile();
});

// ═══════════════════════════════════════
//  ADMIN CREDENTIALS
// ═══════════════════════════════════════
function openAdminLogin() { document.getElementById('adminLoginOverlay').classList.add('open'); }
function closeAdminLogin() {
    document.getElementById('adminLoginOverlay').classList.remove('open');
    document.getElementById('loginError').classList.add('hidden');
    document.getElementById('adminUser').value = '';
    document.getElementById('adminPass').value = '';
}
function doAdminLogin() {
    const u = document.getElementById('adminUser').value.trim();
    const p = document.getElementById('adminPass').value.trim();
    if (u === ADMIN_USER && p === ADMIN_PASS) {
        closeAdminLogin();
        openAdmin();
    } else {
        document.getElementById('loginError').classList.remove('hidden');
    }
}
document.getElementById('adminPass').addEventListener('keydown', e => { if (e.key === 'Enter') doAdminLogin(); });

// ═══════════════════════════════════════
//  ADMIN PANEL
// ═══════════════════════════════════════
async function openAdmin() {
    document.getElementById('adminPanel').classList.add('open');
    await loadAllData(); // pull the freshest data in case it changed elsewhere since page load
    renderAdminProjects();
    loadProfileForm();
}
function closeAdmin() { document.getElementById('adminPanel').classList.remove('open'); }

function switchAdminTab(tab, btn) {
    document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    document.getElementById('admin-' + tab).classList.add('active');
}

// --- Projects CRUD ---
function renderAdminProjects() {
    const list = document.getElementById('projectsList');
    if (!projects.length) { list.innerHTML = '<p class="text-gray-500 text-sm mb-4">No projects yet.</p>'; return; }
    list.innerHTML = projects.map(p => `
        <div class="project-row">
            <div class="w-10 h-10 rounded-lg bg-gradient-to-br ${p.color || 'from-indigo-500 to-purple-600'} flex items-center justify-center text-white text-sm flex-shrink-0">
                ${p.category === 'mobile' ? '📱' : p.category === 'web' ? '🌐' : '🎨'}
            </div>
            <div class="flex-1 min-w-0">
                <div class="font-semibold text-sm truncate">${p.name}</div>
                <div class="text-gray-400 text-xs capitalize">${p.category} · ${p.date}</div>
            </div>
            <div class="flex gap-2">
                <button onclick="editProject('${p.id}')" class="admin-btn admin-btn-secondary text-xs">✏️ Edit</button>
                <button onclick="deleteProject('${p.id}')" class="admin-btn admin-btn-danger text-xs">🗑</button>
            </div>
        </div>`).join('');
}

function editProject(id) {
    const p = projects.find(x => x.id === id);
    if (!p) return;
    document.getElementById('editProjectId').value = p.id;
    document.getElementById('pName').value     = p.name;
    document.getElementById('pCategory').value = p.category;
    document.getElementById('pDesc').value     = p.desc;
    document.getElementById('pTags').value     = (p.tags||[]).join(', ');
    document.getElementById('pDate').value     = p.date;
    document.getElementById('pColor').value    = p.color || '';
    document.getElementById('pLink').value     = p.link || '';
    document.getElementById('pGithub').value   = p.github || '';
    document.getElementById('pImageUrl').value = p.image || '';
    document.getElementById('formTitle').textContent = 'Edit Project';
    document.getElementById('cancelEditBtn').style.display = '';
    document.getElementById('pName').focus();
}

function cancelEdit() {
    document.getElementById('editProjectId').value = '';
    ['pName','pCategory','pDesc','pTags','pDate','pColor','pLink','pGithub','pImageUrl'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('formTitle').textContent = 'Add New Project';
    document.getElementById('cancelEditBtn').style.display = 'none';
}

async function saveProject() {
    const name = document.getElementById('pName').value.trim();
    if (!name) { showToast('⚠️ Project name is required.'); return; }
    const cat  = document.getElementById('pCategory').value.trim() || 'web';
    const desc = document.getElementById('pDesc').value.trim();
    const tags = document.getElementById('pTags').value.split(',').map(t=>t.trim()).filter(Boolean);
    const date = document.getElementById('pDate').value.trim();
    const color= document.getElementById('pColor').value.trim();
    const link = document.getElementById('pLink').value.trim();
    const github=document.getElementById('pGithub').value.trim();
    const imgUrl=document.getElementById('pImageUrl').value.trim();
    const imgFile=document.getElementById('pImageFile').files[0];

    const editId = document.getElementById('editProjectId').value;

    const finish = async (imageData) => {
        if (editId) {
            const idx = projects.findIndex(p => p.id === editId);
            if (idx > -1) projects[idx] = { ...projects[idx], name, category: cat, desc, tags, date, color, link, github, image: imageData || projects[idx].image };
        } else {
            projects.push({ id: 'p' + Date.now(), name, category: cat, desc, tags, date, color, link, github, image: imageData || '' });
        }
        showToast('💾 Saving...');
        await saveToSupabase('projects', projects);
        renderAdminProjects();
        renderProjects(currentFilter);
        cancelEdit();
        showToast('✅ Project saved and live for all visitors!');
    };

    if (imgFile) {
        const reader = new FileReader();
        reader.onload = e => finish(e.target.result);
        reader.readAsDataURL(imgFile);
    } else {
        finish(imgUrl || null);
    }
}

async function deleteProject(id) {
    if (!confirm('Delete this project?')) return;
    projects = projects.filter(p => p.id !== id);
    showToast('🗑️ Deleting...');
    await saveToSupabase('projects', projects);
    renderAdminProjects();
    renderProjects(currentFilter);
    showToast('🗑️ Project deleted for all visitors.');
}

// --- Profile ---
function loadProfileForm() {
    document.getElementById('profName').value    = profile.name    || '';
    document.getElementById('profTitle').value   = profile.title   || '';
    document.getElementById('profBio').value     = profile.bio     || '';
    document.getElementById('profEmail').value   = profile.email   || '';
    document.getElementById('profPhone').value   = profile.phone   || '';
    document.getElementById('profGithub').value  = profile.github  || '';
    document.getElementById('profLinkedin').value= profile.linkedin|| '';
    document.getElementById('profPhotoUrl').value= profile.photo   || '';
}

async function saveProfile() {
    const imgFile = document.getElementById('profPhotoFile').files[0];
    const finish = async (photoData) => {
        profile = {
            name:     document.getElementById('profName').value.trim()    || profile.name,
            title:    document.getElementById('profTitle').value.trim()   || profile.title,
            bio:      document.getElementById('profBio').value.trim()     || profile.bio,
            email:    document.getElementById('profEmail').value.trim()   || profile.email,
            phone:    document.getElementById('profPhone').value.trim()   || profile.phone,
            github:   document.getElementById('profGithub').value.trim()  || profile.github,
            linkedin: document.getElementById('profLinkedin').value.trim(),
            photo:    photoData || document.getElementById('profPhotoUrl').value.trim() || profile.photo
        };
        showToast('💾 Saving...');
        await saveToSupabase('profile', profile);
        applyProfile();
        showToast('✅ Profile updated and live for all visitors!');
    };
    if (imgFile) {
        const reader = new FileReader();
        reader.onload = e => finish(e.target.result);
        reader.readAsDataURL(imgFile);
    } else { finish(null); }
}

// ═══════════════════════════════════════
//  SKILL TABS
// ═══════════════════════════════════════
function switchSkillTab(tab, btn) {
    document.querySelectorAll('.skill-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.skill-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('skill-' + tab).classList.add('active');
    // Animate bars
    setTimeout(() => {
        document.querySelectorAll('#skill-' + tab + ' .skill-bar-fill').forEach(bar => {
            bar.style.width = bar.dataset.target;
        });
    }, 50);
}

// ═══════════════════════════════════════
//  FILTER
// ═══════════════════════════════════════
let currentFilter = 'all';
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active','bg-white/20'));
        btn.classList.add('active','bg-white/20');
        currentFilter = btn.dataset.filter;
        renderProjects(currentFilter);
    });
});

// ═══════════════════════════════════════
//  TOAST
// ═══════════════════════════════════════
function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}

// ═══════════════════════════════════════
//  CONTACT FORM
// ═══════════════════════════════════════
function handleContact(e) {
    e.preventDefault();
    showToast('✉️ Message sent! I\'ll get back to you soon.');
    e.target.reset();
}

// ═══════════════════════════════════════
//  LOADER
// ═══════════════════════════════════════
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const progress = document.getElementById('loaderProgress');
    let w = 0;
    const iv = setInterval(() => {
        if (w >= 100) {
            clearInterval(iv);
            setTimeout(async () => {
                await loadAllData();   // pull the real shared projects/profile from Supabase
                applyProfile();        // re-apply now that real data has arrived
                gsap.to(loader, { opacity: 0, duration: .5, onComplete: () => {
                    loader.style.display = 'none';
                    renderProjects('all');
                    initAnimations();
                }});
            }, 400);
        } else {
            w += Math.random() * 30;
            if (w > 100) w = 100;
            progress.style.width = w + '%';
        }
    }, 200);
});

// ═══════════════════════════════════════
//  ANIMATIONS & INTERACTIONS
// ═══════════════════════════════════════
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Reveal sections on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal-section').forEach(el => observer.observe(el));

    // Animate first skill tab bars immediately
    document.querySelectorAll('#skill-flutter .skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.target;
    });

    // Custom cursor
    const dot = document.getElementById('cursorDot');
    const outline = document.getElementById('cursorOutline');
    window.addEventListener('mousemove', e => {
        dot.style.left = e.clientX + 'px';
        dot.style.top  = e.clientY + 'px';
        outline.animate({ left: e.clientX + 'px', top: e.clientY + 'px' }, { duration: 500, fill: 'forwards' });
    });
    document.querySelectorAll('a, button, .project-card, .skill-orb, .skill-tab').forEach(el => {
        el.addEventListener('mouseenter', () => outline.classList.add('hover'));
        el.addEventListener('mouseleave', () => outline.classList.remove('hover'));
    });

    // Scroll progress
    window.addEventListener('scroll', () => {
        const sp = document.getElementById('scrollProgress');
        const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
        sp.style.transform = 'scaleX(' + pct + ')';
    });

    // Nav scroll
    window.addEventListener('scroll', () => {
        document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
    });

    // Scramble hero text
    const heroText = document.getElementById('heroText');
    const phrases = ['Bridging the gap between design and code', 'Creating digital experiences', 'Flutter Developer & UI/UX Designer', 'Building things that matter'];
    let pi = 0;
    setInterval(() => { pi = (pi + 1) % phrases.length; scrambleText(heroText, phrases[pi]); }, 3500);

    // 3D tilt avatar — apply to avatar-container inner div, not the flex wrapper
    const avatarInner = document.querySelector('#avatarContainer .avatar-container');
    document.addEventListener('mousemove', e => {
        if (window.innerWidth > 768 && avatarInner) {
            const xAxis = (window.innerWidth/2 - e.pageX) / 28;
            const yAxis = (window.innerHeight/2 - e.pageY) / 28;
            avatarInner.style.transform = `perspective(1000px) rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        }
    });

    // Tilt cards
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const rx = (e.clientY - r.top  - r.height/2) / 12;
            const ry = (r.width/2 - (e.clientX - r.left)) / 12;
            card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        });
        card.addEventListener('mouseleave', () => card.style.transform = '');
    });

    // Magnetic buttons
    document.querySelectorAll('.magnetic-btn').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            const x = e.clientX - r.left - r.width/2;
            const y = e.clientY - r.top  - r.height/2;
            btn.style.transform = `translate(${x*.3}px,${y*.3}px)`;
        });
        btn.addEventListener('mouseleave', () => btn.style.transform = '');
    });

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            const t = document.querySelector(a.getAttribute('href'));
            if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    // Mobile menu
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        const m = document.getElementById('mobileMenu');
        m.classList.toggle('hidden'); m.classList.toggle('flex');
    });
    document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', () => {
        const m = document.getElementById('mobileMenu');
        m.classList.add('hidden'); m.classList.remove('flex');
    }));

    // Parallax
    window.addEventListener('scroll', () => {
        const sy = window.pageYOffset;
        document.querySelectorAll('.floating-shape').forEach((s, i) => {
            s.style.transform = `translateY(${sy * (.5 + i*.2)}px)`;
        });
    });
}

// ═══════════════════════════════════════
//  TEXT SCRAMBLE
// ═══════════════════════════════════════
function scrambleText(el, final) {
    const chars = '!<>-_\\/[]{}—=+*^?#';
    let iter = 0;
    const iv = setInterval(() => {
        el.innerText = final.split('').map((ch, i) => {
            if (i < iter) return final[i];
            return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        if (iter >= final.length) clearInterval(iv);
        iter += 1/3;
    }, 30);
}

// ═══════════════════════════════════════
//  EXPOSE FUNCTIONS TO WINDOW
//  This file runs as an ES module (needed for the Three.js robot import
//  below). Functions inside a module are scoped to the module and are
//  NOT automatically global — so inline onclick="..." attributes in the
//  HTML can't find them unless we attach them to window explicitly.
// ═══════════════════════════════════════
window.openProfile      = openProfile;
window.closeProfile     = closeProfile;
window.openAdminLogin   = openAdminLogin;
window.closeAdminLogin  = closeAdminLogin;
window.doAdminLogin     = doAdminLogin;
window.closeAdmin       = closeAdmin;
window.switchAdminTab   = switchAdminTab;
window.editProject      = editProject;
window.cancelEdit       = cancelEdit;
window.saveProject      = saveProject;
window.deleteProject    = deleteProject;
window.saveProfile      = saveProfile;
window.switchSkillTab   = switchSkillTab;

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function initRobotHero() {
    const wrap = document.getElementById('robotCanvasWrap');
    if (!wrap) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, wrap.clientWidth / wrap.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 9);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    wrap.appendChild(renderer.domElement);

    // Lighting — matches the indigo/pink/cyan palette of the rest of the site
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    const keyLight = new THREE.DirectionalLight(0x818cf8, 1.6); // indigo
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xec4899, 1.1); // pink
    rimLight.position.set(-5, 2, -4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x22d3ee, 0.6); // cyan
    fillLight.position.set(0, -4, 3);
    scene.add(fillLight);

    const root = new THREE.Group();
    scene.add(root);

    let robot = null;
    let targetRotX = 0, targetRotY = 0;
    let currentRotX = 0, currentRotY = 0;
    const baseRotY = Math.PI * 0.15; // slight default turn so it doesn't face dead-on

    const loader = new GLTFLoader();

    function placeRobot(gltf) {
        robot = gltf.scene;

        // Normalize size & center the model
        const box = new THREE.Box3().setFromObject(robot);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 4.2 / maxDim;

        robot.scale.setScalar(scale);
        robot.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
        robot.rotation.y = baseRotY;

        robot.traverse((node) => {
            if (node.isMesh) {
                node.castShadow = false;
                node.receiveShadow = false;
                if (node.material) node.material.envMapIntensity = 1;
            }
        });

        root.add(robot);

        const overlay = document.getElementById('robotLoadingOverlay');
        if (overlay) overlay.classList.add('hidden');
    }

    function showRobotError(reason) {
        console.warn('Robot model failed to load:', reason);
        const overlay = document.getElementById('robotLoadingOverlay');
        if (!overlay) return;
        const isFileProtocol = window.location.protocol === 'file:';
        if (isFileProtocol) {
            overlay.innerHTML = '<p class="text-gray-500 text-xs text-center px-4 leading-relaxed">Can\'t load local files this way.<br>Serve this folder with a local server<br>(e.g. <code class="text-indigo-400">python3 -m http.server</code>)<br>then open via http://localhost</p>';
        } else {
            overlay.innerHTML = `<p class="text-gray-500 text-xs text-center px-4">Could not load 3D model.<br>${reason || 'Make sure robot.gltf is in the same folder.'}</p>`;
        }
    }

    // Fetch manually first — gives a precise reason (404 / network / CORS) before handing
    // raw bytes to GLTFLoader.parse(), which avoids MIME-type quirks on some static hosts.
    fetch('robot.gltf')
        .then((res) => {
            if (!res.ok) throw new Error('HTTP ' + res.status + ' fetching robot.gltf');
            return res.text();
        })
        .then((text) => {
            loader.parse(
                text,
                '', // resourcePath — base64 buffer is embedded, no external assets needed
                placeRobot,
                (err) => showRobotError(err && err.message ? err.message : 'Failed to parse model.')
            );
        })
        .catch((err) => showRobotError(err && err.message ? err.message : 'Network error.'));

    // ── Mouse reactivity — same spirit as the original card tilt ──
    function onPointerMove(e) {
        const rect = wrap.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (window.innerWidth / 2);
        const dy = (e.clientY - cy) / (window.innerHeight / 2);
        targetRotY = baseRotY + dx * 0.9;
        targetRotX = dy * 0.55;
    }
    window.addEventListener('mousemove', onPointerMove);

    // Touch support
    window.addEventListener('touchmove', (e) => {
        if (!e.touches.length) return;
        const t = e.touches[0];
        onPointerMove({ clientX: t.clientX, clientY: t.clientY });
    }, { passive: true });

    // ── Resize handling ──
    function handleResize() {
        const w = wrap.clientWidth, h = wrap.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', handleResize);

    // ── Render loop ──
    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        if (robot) {
            // Smooth follow toward mouse target
            currentRotY += (targetRotY - currentRotY) * 0.14;
            currentRotX += (targetRotX - currentRotX) * 0.14;
            robot.rotation.y = currentRotY;
            robot.rotation.x = currentRotX;

            // Idle float — slightly quicker, livelier ambient motion
            root.position.y = Math.sin(t * 1.6) * 0.18;
            root.rotation.z = Math.sin(t * 0.9) * 0.025;
        }

        renderer.render(scene, camera);
    }
    animate();
}

if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(initRobotHero, 0);
} else {
    window.addEventListener('DOMContentLoaded', initRobotHero);
}
