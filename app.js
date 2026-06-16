const state = {
  auth: null
};

function basicAuthHeader(username, password) {
  const token = btoa(`${username}:${password}`);
  return { Authorization: `Basic ${token}` };
}

function setAuthFromForm(formEl) {
  const fd = new FormData(formEl);
  const username = fd.get('username');
  const password = fd.get('password');
  state.auth = basicAuthHeader(username, password);
}

async function api(url, options = {}) {
  const headers = { ...(options.headers || {}), ...(state.auth || {}) };
  const res = await fetch(url, {
    ...options,
    headers
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const authCard = document.getElementById('authCard');
const taskApp = document.getElementById('taskApp');

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const fd = new FormData(registerForm);
  const body = {
    username: fd.get('username'),
    password: fd.get('password')
  };
  await api('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).catch((err) => {
    alert(err.message);
    throw err;
  });
  alert('Registered. Now login.');
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setAuthFromForm(loginForm);

  // Test auth by fetching tasks
  try {
    await loadTasks();
    authCard.style.display = 'none';
    taskApp.style.display = 'grid';
  } catch (err) {
    alert('Login failed: ' + err.message);
  }
});

document.getElementById('btnRefresh').addEventListener('click', loadTasks);

document.getElementById('btnCancelEdit').addEventListener('click', () => {
  document.getElementById('taskId').value = '';

  document.getElementById('title').value = '';
  document.getElementById('description').value = '';
  document.getElementById('status').value = 'TODO';
  document.getElementById('dueDate').value = '';
});

const taskForm = document.getElementById('taskForm');

taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.auth) return alert('Login required');

  const id = document.getElementById('taskId').value;
  const body = {
    title: document.getElementById('title').value,
    description: document.getElementById('description').value,
    status: document.getElementById('status').value,
    dueDate: document.getElementById('dueDate').value ? document.getElementById('dueDate').value : null
  };

  try {
    if (id) {
      await api(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } else {
      await api('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    }
    await loadTasks();
    document.getElementById('btnCancelEdit').click();
  } catch (err) {
    alert(err.message);
  }
});

function pillClass(status) {
  return `pill pill-${status}`;
}

function renderTask(t) {
  const li = document.createElement('li');
  li.className = 'task-item';

  const due = t.dueDate ? `Due: ${t.dueDate}` : 'No due date';

  li.innerHTML = `
    <div class="task-head">
      <div>
        <div class="task-title">${escapeHtml(t.title)}</div>
        <div class="task-meta">${escapeHtml(due)}</div>
      </div>
      <div class="${pillClass(t.status)}">${escapeHtml(t.status)}</div>
    </div>
    <div class="task-meta">${t.description ? escapeHtml(t.description) : ''}</div>
    <div class="task-actions">
      <button class="btn" type="button">Edit</button>
      <button class="btn btn-danger" type="button">Delete</button>
    </div>
  `;

  li.querySelectorAll('button')[0].addEventListener('click', () => startEdit(t));
  li.querySelectorAll('button')[1].addEventListener('click', () => deleteTask(t.id));

  return li;
}

function startEdit(t) {
  document.getElementById('taskId').value = t.id;
  document.getElementById('title').value = t.title;
  document.getElementById('description').value = t.description || '';
  document.getElementById('status').value = t.status;
  document.getElementById('dueDate').value = t.dueDate || '';
  document.getElementById('title').focus();
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  try {
    await api(`/api/tasks/${id}`, { method: 'DELETE' });
    await loadTasks();
  } catch (err) {
    alert(err.message);
  }
}

async function loadTasks() {
  const list = document.getElementById('taskList');
  list.innerHTML = '<li class="task-item">Loading...</li>';
  const tasks = await api('/api/tasks');
  list.innerHTML = '';
  if (!tasks.length) {
    list.innerHTML = '<li class="task-item task-meta">No tasks yet.</li>';
    return;
  }
  tasks.forEach(t => list.appendChild(renderTask(t)));
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','<')
    .replaceAll('>','>')
    .replaceAll('"','"')
    .replaceAll("'",'&#039;');
}

