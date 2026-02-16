
const inputTaskBox = document.getElementById('inputTaskBox');
const inputTaskBtn = document.getElementById('inputTaskBtn');
const taskRemainingCounter = document.getElementById('taskRemainingCounter');
const taskListContainer = document.getElementById('taskListContainer');
const emptyState = document.getElementById('emptyState');

let tasks = [];
let currentFilter = 0;

function init() {
  console.log('App initializing...');
  
  loadTasksFromStorage();
  renderTasks();
  updateCounter();
  
  inputTaskBtn.addEventListener('click', addTask);
  inputTaskBox.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });
  
  setupFilterButtons();
  
  console.log('App initialized successfully!');
}

function loadTasksFromStorage() {
  const savedTasks = localStorage.getItem('tasks');
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
    console.log('Tasks loaded from localStorage:', tasks);
  } else {
    console.log('No saved tasks found');
  }
}

function saveTasksToStorage() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  console.log('Tasks saved to localStorage');
}

function addTask() {
  const taskText = inputTaskBox.value.trim();
  
  if (taskText === '') {
    alert('Please enter a task');
    return;
  }
  
  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false,
    category: 'Personal',
    createdAt: new Date().toISOString()
  };
  
  console.log('Adding task:', newTask);
  
  tasks.unshift(newTask);
  inputTaskBox.value = '';
  
  saveTasksToStorage();
  renderTasks();
  updateCounter();
}
function deleteTask(id) {
  console.log('Deleting task:', id);
  
  tasks = tasks.filter(task => task.id !== id);
  saveTasksToStorage();
  renderTasks();
  updateCounter();
}

function toggleTask(id) {
  const task = tasks.find(task => task.id === id);
  if (task) {
    task.completed = !task.completed;
    console.log('Toggling task:', id, 'to', task.completed);
    
    saveTasksToStorage();
    renderTasks();
    updateCounter();
  }
}

function editTask(id) {
  const task = tasks.find(task => task.id === id);
  if (task) {
    const newText = prompt('Edit task:', task.text);
    if (newText !== null && newText.trim() !== '') {
      task.text = newText.trim();
      console.log('Editing task:', id);
      
      saveTasksToStorage();
      renderTasks();
    }
  }
}

function updateCounter() {
  const remainingTasks = tasks.filter(task => !task.completed).length;
  const itemWord = remainingTasks === 1 ? 'item' : 'items';
  taskRemainingCounter.textContent = `${remainingTasks} ${itemWord} remaining`;
}

function renderTasks() {
  console.log('Rendering tasks...');
  
  const existingTasks = taskListContainer.querySelectorAll('.task-item');
  existingTasks.forEach(task => task.remove());
  
  let filteredTasks = tasks;
  if (currentFilter === 1) {
    filteredTasks = tasks.filter(task => !task.completed);
  } else if (currentFilter === 2) {
    filteredTasks = tasks.filter(task => task.completed);
  }
  
  console.log('Filtered tasks:', filteredTasks.length);
  
  if (filteredTasks.length === 0) {
    emptyState.classList.remove('hidden');
    emptyState.classList.add('flex');
  } else {
    emptyState.classList.add('hidden');
    emptyState.classList.remove('flex');
    
    filteredTasks.forEach(task => {
      const taskElement = createTaskElement(task);
      taskListContainer.insertBefore(taskElement, emptyState);
    });
  }
}

function createTaskElement(task) {
  const taskDiv = document.createElement('div');
  taskDiv.id = `task-${task.id}`;
  taskDiv.className = task.completed
    ? 'task-item group bg-slate-50/50 dark:bg-slate-900/50 p-5 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center gap-4'
    : 'task-item group bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center gap-4 hover:shadow-md transition-shadow';
  taskDiv.dataset.taskId = task.id;
  
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.className = 'w-6 h-6 rounded border-2 border-slate-300 dark:border-slate-700 text-primary focus:ring-primary cursor-pointer';
  checkbox.addEventListener('change', () => toggleTask(task.id));
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'flex-grow';
  
  const taskText = document.createElement('p');
  taskText.className = task.completed 
    ? 'text-lg font-medium text-slate-400 line-through'
    : 'text-lg font-medium text-slate-800 dark:text-slate-200';
  taskText.textContent = task.text;
  
  const metaDiv = document.createElement('div');
  metaDiv.className = 'flex items-center gap-2 mt-1';
  
  const categorySpan = document.createElement('span');
  categorySpan.className = task.completed
    ? 'text-xs font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
    : 'text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300';
  categorySpan.textContent = task.category;
  metaDiv.appendChild(categorySpan);
  
  contentDiv.appendChild(taskText);
  contentDiv.appendChild(metaDiv);
  
  const actionsDiv = document.createElement('div');
  actionsDiv.className = task.completed
    ? 'flex items-center gap-2 opacity-100 transition-opacity'
    : 'flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity';
  
  if (!task.completed) {
    const editBtn = document.createElement('button');
    editBtn.className = 'p-2 text-slate-400 hover:text-blue-600 transition-colors';
    editBtn.innerHTML = '<span class="material-icons text-xl">edit</span>';
    editBtn.addEventListener('click', () => editTask(task.id));
    actionsDiv.appendChild(editBtn);
  }
  
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'p-2 text-slate-400 hover:text-red-500 transition-colors';
  deleteBtn.innerHTML = '<span class="material-icons text-xl">delete</span>';
  deleteBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(task.id);
    }
  });
  actionsDiv.appendChild(deleteBtn);
  
  taskDiv.appendChild(checkbox);
  taskDiv.appendChild(contentDiv);
  taskDiv.appendChild(actionsDiv);
  
  return taskDiv;
}

function setupFilterButtons() {
  const filterButtons = document.querySelectorAll('section.flex button');
  filterButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      console.log('Filter changed to:', index);
      
      filterButtons.forEach(b => {
        b.className = 'px-4 py-2 rounded-full bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors';
      });
      btn.className = 'px-4 py-2 rounded-full bg-accent-blue text-white font-semibold text-sm';
      
      currentFilter = index;
      renderTasks();
    });
  });
}

document.addEventListener('DOMContentLoaded', init);