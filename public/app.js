const API_URL = 'http://localhost:3000';
let currentUser = null;

// ===================== INITIALIZATION =====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('App loaded');
    checkAuth();
    loadArticles();
});

// ===================== PAGE NAVIGATION =====================
function showPage(pageId) {
    console.log('Switching to page:', pageId);
    
    // Hide all pages
    document.querySelectorAll('[id^="page-"]').forEach(el => {
        el.classList.add('hidden');
    });
    
    // Show selected page
    const selectedPage = document.getElementById(`page-${pageId}`);
    if (selectedPage) {
        selectedPage.classList.remove('hidden');
        console.log('Showing page:', pageId);
    } else {
        console.error('Page not found:', pageId);
    }
    
    // Load articles if going to home
    if (pageId === 'home') {
        loadArticles();
    }
}

// ===================== AUTHENTICATION =====================
function checkAuth() {
    const token = localStorage.getItem('token');
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            currentUser = payload;
            updateAuthUI(true);
            console.log('User logged in:', currentUser.email);
        } catch (e) {
            console.error('Token error:', e);
            logout();
        }
    } else {
        updateAuthUI(false);
        console.log('No user logged in');
    }
}

function updateAuthUI(isLoggedIn) {
    const authButtons = document.getElementById('auth-buttons');
    const userInfo = document.getElementById('user-info');
    const createBtn = document.getElementById('create-btn');

    if (isLoggedIn && currentUser) {
        authButtons.classList.add('hidden');
        userInfo.classList.remove('hidden');
        document.getElementById('username-display').textContent = 
            `${currentUser.email} (${currentUser.role})`;
        if (createBtn) createBtn.classList.remove('hidden');
    } else {
        authButtons.classList.remove('hidden');
        userInfo.classList.add('hidden');
        if (createBtn) createBtn.classList.add('hidden');
    }
}

function logout() {
    localStorage.removeItem('token');
    currentUser = null;
    updateAuthUI(false);
    showPage('home');
    console.log('Logged out');
}

// ===================== AUTH HANDLERS =====================
async function handleLogin(e) {
    e.preventDefault();
    console.log('Login attempt');
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('token', data.token);
            checkAuth();
            loadArticles();
            showPage('home');
            alert('Login successful!');
            document.getElementById('login-email').value = '';
            document.getElementById('login-password').value = '';
        } else {
            alert('Login failed: ' + data.message);
        }
    } catch (err) {
        console.error('Login error:', err);
        alert('Login error: ' + err.message);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    console.log('Register attempt');
    
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('reg-role').value;

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const data = await res.json();

        if (res.ok) {
            alert('Registration successful! Please login.');
            document.getElementById('reg-email').value = '';
            document.getElementById('reg-password').value = '';
            showPage('login');
        } else {
            alert('Registration failed: ' + data.message);
        }
    } catch (err) {
        console.error('Register error:', err);
        alert('Registration error: ' + err.message);
    }
}

// ===================== ARTICLES =====================
async function loadArticles() {
    console.log('Loading articles...');
    const container = document.getElementById('articles-list');
    if (!container) {
        console.error('articles-list container not found');
        return;
    }
    
    container.innerHTML = '<p>Loading...</p>';

    try {
        const res = await fetch(`${API_URL}/articles`);
        const articles = await res.json();
        
        console.log('Articles loaded:', articles.length);
        
        container.innerHTML = '';
        
        if (!articles || articles.length === 0) {
            container.innerHTML = '<p>No articles found.</p>';
            return;
        }

        articles.forEach(article => {
            const isOwner = currentUser && article.authorId === currentUser.id;
            const isAdmin = currentUser && currentUser.role === 'admin';
            const canEdit = isOwner || isAdmin;

            let actionsHtml = '';
            if (canEdit) {
                actionsHtml = `
                    <div class="actions">
                        <button onclick="editArticle(${article.id})" class="btn" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">Edit</button>
                        <button onclick="deleteArticle(${article.id})" class="btn" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; background-color: #ef4444;">Delete</button>
                    </div>
                `;
            }

            const el = document.createElement('div');
            el.className = 'article-item';
            el.innerHTML = `
                <h3>${escapeHtml(article.title)}</h3>
                <p>${escapeHtml(article.content)}</p>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <small style="color: #6b7280;">
                        Author: <strong>${escapeHtml(article.author || 'Unknown')}</strong> | ID: ${article.id}
                    </small>
                </div>
                ${actionsHtml}
            `;
            container.appendChild(el);
        });
    } catch (err) {
        console.error('Load articles error:', err);
        container.innerHTML = '<p style="color: #ef4444;">Error loading articles.</p>';
    }
}

async function editArticle(id) {
    console.log('Edit article:', id);
    try {
        const res = await fetch(`${API_URL}/articles`);
        const articles = await res.json();
        const article = articles.find(a => a.id === id);
        
        if (article) {
            document.getElementById('article-id').value = article.id;
            document.getElementById('article-title').value = article.title;
            document.getElementById('article-content').value = article.content;
            document.getElementById('editor-title').textContent = 'Edit Article';
            showPage('create-article');
        }
    } catch (err) {
        console.error('Edit error:', err);
        alert('Error loading article');
    }
}

function prepareCreate() {
    console.log('Prepare create article');
    if (!currentUser) {
        alert('Please login first');
        return;
    }
    
    document.getElementById('article-id').value = '';
    document.getElementById('article-title').value = '';
    document.getElementById('article-content').value = '';
    document.getElementById('editor-title').textContent = 'Create New Article';
    showPage('create-article');
}

async function handleSaveArticle(e) {
    e.preventDefault();
    console.log('Save article');
    
    const id = document.getElementById('article-id').value;
    const title = document.getElementById('article-title').value;
    const content = document.getElementById('article-content').value;
    const token = localStorage.getItem('token');

    if (!token) {
        alert('Please login first');
        return;
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/articles/${id}` : `${API_URL}/articles`;

    try {
        const res = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, content })
        });

        const data = await res.json();

        if (res.ok) {
            alert(data.message);
            loadArticles();
            showPage('home');
        } else {
            alert('Error: ' + data.message);
        }
    } catch (err) {
        console.error('Save error:', err);
        alert('Operation failed: ' + err.message);
    }
}

async function deleteArticle(id) {
    if (!confirm('Are you sure you want to delete this article?')) {
        return;
    }

    console.log('Delete article:', id);
    const token = localStorage.getItem('token');
    
    if (!token) {
        alert('Please login first');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/articles/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await res.json();

        if (res.ok) {
            alert(data.message);
            loadArticles();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (err) {
        console.error('Delete error:', err);
        alert('Delete failed: ' + err.message);
    }
}

// ===================== UTILITIES =====================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


function logout() {
    localStorage.removeItem('token');
    currentUser = null;
    updateAuthUI(false);
    showPage('home');
    console.log('✅ Logged out');
}
