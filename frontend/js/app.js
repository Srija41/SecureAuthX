document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements - Auth
    const authView = document.getElementById('auth-view');
    const dashboardView = document.getElementById('dashboard-view');
    const authForm = document.getElementById('auth-form');
    const authTitle = document.getElementById('auth-title');
    const authBtnText = document.querySelector('#auth-btn span');
    const toggleAuth = document.getElementById('toggle-auth');
    const footerText = document.getElementById('footer-text');
    const authError = document.getElementById('auth-error');

    // DOM Elements - Dashboard
    const tasksGrid = document.getElementById('tasks-grid');
    const userEmail = document.getElementById('user-email');
    const userRole = document.getElementById('user-role');
    const logoutBtn = document.getElementById('logout-btn');
    const showAddBtn = document.getElementById('show-add-btn');
    const taskModal = document.getElementById('task-modal');
    const closeModal = document.getElementById('close-modal');
    const taskForm = document.getElementById('task-form');

    let isLogin = true;

    // --- State Initialization ---
    const checkAuth = () => {
        const user = storage.getUser();
        if (user) {
            showDashboard(user);
        } else {
            showAuth();
        }
    };

    // --- UI Logic ---
    const showAuth = () => {
        authView.classList.remove('hidden');
        dashboardView.classList.add('hidden');
        lucide.createIcons();
    };

    const showDashboard = (user) => {
        authView.classList.add('hidden');
        dashboardView.classList.remove('hidden');
        userEmail.textContent = user.email;
        userRole.textContent = user.role;
        loadTasks();
        lucide.createIcons();
    };

    const switchAuthMode = () => {
        isLogin = !isLogin;
        authTitle.textContent = isLogin ? 'Welcome Back' : 'Join PrimeTrade';
        authBtnText.textContent = isLogin ? 'Login' : 'Create Account';
        footerText.textContent = isLogin ? "Don't have an account?" : "Already have an account?";
        toggleAuth.textContent = isLogin ? 'Create one' : 'Login';
        authError.textContent = '';
        lucide.createIcons();
    };

    // --- Actions ---
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        authError.textContent = '';

        try {
            if (isLogin) {
                const data = await api.auth.login({ email, password });
                storage.setToken(data.token);
                storage.setUser(data.user);
                showDashboard(data.user);
            } else {
                await api.auth.register({ email, password });
                alert('Account created! Please login.');
                switchAuthMode();
            }
        } catch (err) {
            authError.textContent = err.message;
        }
    });

    logoutBtn.addEventListener('click', () => {
        storage.clear();
        location.reload();
    });

    // Task Management
    const loadTasks = async () => {
        tasksGrid.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Syncing...</p></div>';
        try {
            const tasks = await api.tasks.getAll();
            renderTasks(tasks);
        } catch (err) {
            tasksGrid.innerHTML = `<p class="error-msg">Failed to load tasks: ${err.message}</p>`;
        }
    };

    const renderTasks = (tasks) => {
        if (tasks.length === 0) {
            tasksGrid.innerHTML = '<div class="loading-state"><p>No tasks yet. Create one to get started!</p></div>';
            return;
        }

        tasksGrid.innerHTML = '';
        tasks.forEach(task => {
            const card = document.createElement('div');
            card.className = 'task-card glass';
            card.innerHTML = `
                <div class="task-status">
                    <span class="status-pill ${task.status}">${task.status}</span>
                    <button class="icon-btn delete-btn" data-id="${task.id}"><i data-lucide="trash-2"></i></button>
                </div>
                <h3 class="task-title">${task.title}</h3>
                <p class="task-desc">${task.description || 'No description provided'}</p>
                <div class="task-meta">
                    <button class="icon-btn toggle-btn" data-id="${task.id}" data-status="${task.status}">
                        <i data-lucide="${task.status === 'COMPLETED' ? 'rotate-ccw' : 'check-circle-2'}"></i>
                        <span>${task.status === 'COMPLETED' ? 'Reopen' : 'Complete'}</span>
                    </button>
                    ${task.user ? `<span class="owner-info">Owner: ${task.user.email}</span>` : ''}
                </div>
            `;
            tasksGrid.appendChild(card);
        });
        lucide.createIcons();
        attachTaskListeners();
    };

    const attachTaskListeners = () => {
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.onclick = async () => {
                if (confirm('Permanently delete this task?')) {
                    await api.tasks.delete(btn.dataset.id);
                    loadTasks();
                }
            };
        });

        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.onclick = async () => {
                const newStatus = btn.dataset.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
                await api.tasks.update(btn.dataset.id, { status: newStatus });
                loadTasks();
            };
        });
    };

    // Modal Logic
    showAddBtn.addEventListener('click', () => taskModal.classList.remove('hidden'));
    closeModal.addEventListener('click', () => taskModal.classList.add('hidden'));

    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-desc').value;

        try {
            await api.tasks.create({ title, description });
            taskModal.classList.add('hidden');
            taskForm.reset();
            loadTasks();
        } catch (err) {
            alert(err.message);
        }
    });

    toggleAuth.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthMode();
    });

    checkAuth();
});
