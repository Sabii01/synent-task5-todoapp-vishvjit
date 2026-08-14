const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = 75;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.radius = Math.random() * 2 + 0.8;
    this.speedX = (Math.random() - 0.5) * 0.4;
    this.speedY = (Math.random() - 0.5) * 0.4;
    this.alpha = Math.random() * 0.4 + 0.1;
    this.fadeSpeed = (Math.random() * 0.005) + 0.002;
    this.isGrowing = Math.random() > 0.5;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;

    if (this.isGrowing) {
      this.alpha += this.fadeSpeed;
      if (this.alpha >= 0.55) this.isGrowing = false;
    } else {
      this.alpha -= this.fadeSpeed;
      if (this.alpha <= 0.05) this.isGrowing = true;
    }

    if (this.x < 0) this.x = canvas.width;
    if (this.x > canvas.width) this.x = 0;
    if (this.y < 0) this.y = canvas.height;
    if (this.y > canvas.height) this.y = 0;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(225, 29, 72, ${this.alpha})`;
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(225, 29, 72, 0.8)';
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

for (let i = 0; i < particleCount; i++) {
  particles.push(new Particle());
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();

// --- Time Greeting Logic ---
function updateGreeting() {
  const greetingEl = document.getElementById('greeting-text');
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    greetingEl.textContent = 'Good Morning';
  } else if (hour >= 12 && hour < 17) {
    greetingEl.textContent = 'Good Afternoon';
  } else {
    greetingEl.textContent = 'Good Evening';
  }
}
updateGreeting();

// --- Task Management & Progress Bar Logic ---
const todoForm = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const progressBar = document.getElementById('progress-bar');
const progressPercent = document.getElementById('progress-percent');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function updateProgress() {
  if (tasks.length === 0) {
    progressBar.style.width = '0%';
    progressPercent.textContent = '0%';
    return;
  }
  const completed = tasks.filter(t => t.completed).length;
  const percentage = Math.round((completed / tasks.length) * 100);
  progressBar.style.width = `${percentage}%`;
  progressPercent.textContent = `${percentage}%`;
}

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.innerHTML = `
      <div class="task-content">
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
        <span class="task-text">${task.text}</span>
      </div>
      <button class="delete-btn" data-id="${task.id}">✕</button>
    `;
    taskList.appendChild(li);
  });

  const active = tasks.filter(t => !t.completed).length;
  taskCount.textContent = `${active} ${active === 1 ? 'task' : 'tasks'} left`;
  updateProgress();
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text, completed: false });
  taskInput.value = '';
  saveTasks();
  renderTasks();
});

taskList.addEventListener('click', (e) => {
  const id = Number(e.target.getAttribute('data-id'));
  if (e.target.classList.contains('task-checkbox')) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks();
    renderTasks();
  }
  if (e.target.classList.contains('delete-btn')) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  }
});

clearCompletedBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  renderTasks();
});

renderTasks();