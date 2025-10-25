// SmartTask App - JavaScript
class SmartTaskApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.updateCurrentDate();
        this.displayTodayTasks();
        this.setupEventListeners();
        this.checkRemindersOnLoad();
    }

    // Load tasks from localStorage
    loadTasks() {
        const tasks = localStorage.getItem('smartTask_tasks');
        return tasks ? JSON.parse(tasks) : [];
    }

    // Save tasks to localStorage
    saveTasks() {
        localStorage.setItem('smartTask_tasks', JSON.stringify(this.tasks));
    }

    // Update current date display
    updateCurrentDate() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
    }

    // Display today's tasks
    displayTodayTasks() {
        const today = new Date().toDateString();
        const todayTasks = this.tasks.filter(task => {
            const taskDate = new Date(task.date + ' ' + task.time).toDateString();
            return taskDate === today;
        });

        const todayTasksList = document.getElementById('todayTasksList');
        
        if (todayTasks.length === 0) {
            todayTasksList.innerHTML = '<p style="color: #666; text-align: center; padding: 20px;">No tasks for today. Great job!</p>';
        } else {
            todayTasksList.innerHTML = todayTasks.map(task => `
                <div class="task-item ${task.priority}">
                    <div class="task-info">
                        <h4>${task.title}</h4>
                        <p>${task.description || 'No description'}</p>
                    </div>
                    <div class="task-time">${this.formatTime(task.time)}</div>
                </div>
            `).join('');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Add task form submission
        document.getElementById('addTaskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Set default date to today
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('taskDate').value = tomorrow.toISOString().split('T')[0];
    }

    // Show add task form
    showAddTaskForm() {
        document.getElementById('addTaskModal').style.display = 'block';
        document.getElementById('taskTitle').focus();
    }

    // Add new task
    addTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const date = document.getElementById('taskDate').value;
        const time = document.getElementById('taskTime').value;
        const priority = document.getElementById('taskPriority').value;

        if (!title || !date || !time) {
            alert('Please fill in all required fields.');
            return;
        }

        const newTask = {
            id: Date.now(),
            title,
            description,
            date,
            time,
            priority,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.saveTasks();
        this.displayTodayTasks();
        this.closeModal('addTaskModal');
        this.resetForm();
        this.showNotification('Task Added Successfully!', 'success');
    }

    // Reset form
    resetForm() {
        document.getElementById('addTaskForm').reset();
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('taskDate').value = tomorrow.toISOString().split('T')[0];
    }

    // Show calendar
    showCalendar() {
        document.getElementById('calendarModal').style.display = 'block';
        this.displayCalendarTasks();
    }

    // Display calendar tasks
    displayCalendarTasks() {
        const tasksCalendar = document.getElementById('tasksCalendar');
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            tasksCalendar.innerHTML = '<p style="color: #666; text-align: center; padding: 40px;">No tasks found. Add some tasks to get started!</p>';
            return;
        }

        // Sort tasks by date and time
        const sortedTasks = filteredTasks.sort((a, b) => {
            const dateA = new Date(a.date + ' ' + a.time);
            const dateB = new Date(b.date + ' ' + b.time);
            return dateA - dateB;
        });

        tasksCalendar.innerHTML = sortedTasks.map(task => `
            <div class="calendar-task ${task.priority}">
                <div class="task-header">
                    <div>
                        <div class="task-title">${task.title}</div>
                        <div class="task-priority priority-${task.priority}">${task.priority.toUpperCase()}</div>
                    </div>
                    <div class="task-datetime">${this.formatDateTime(task.date, task.time)}</div>
                </div>
                ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                <div class="task-actions">
                    <button class="btn btn-edit" onclick="app.editTask(${task.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger" onclick="app.deleteTask(${task.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Get filtered tasks
    getFilteredTasks() {
        if (this.currentFilter === 'all') {
            return this.tasks;
        }
        return this.tasks.filter(task => task.priority === this.currentFilter);
    }

    // Filter tasks
    filterTasks(filter) {
        this.currentFilter = filter;
        
        // Update filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.displayCalendarTasks();
    }

    // Edit task
    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const newTitle = prompt('Edit task title:', task.title);
        if (newTitle === null) return;

        const newDescription = prompt('Edit task description:', task.description || '');
        if (newDescription === null) return;

        const newDate = prompt('Edit due date (YYYY-MM-DD):', task.date);
        if (newDate === null) return;

        const newTime = prompt('Edit due time (HH:MM):', task.time);
        if (newTime === null) return;

        const newPriority = prompt('Edit priority (high/medium/low):', task.priority);
        if (newPriority === null) return;

        // Validate inputs
        if (!newTitle.trim() || !newDate || !newTime) {
            alert('Please provide valid inputs.');
            return;
        }

        if (!['high', 'medium', 'low'].includes(newPriority.toLowerCase())) {
            alert('Priority must be high, medium, or low.');
            return;
        }

        // Update task
        task.title = newTitle.trim();
        task.description = newDescription.trim();
        task.date = newDate;
        task.time = newTime;
        task.priority = newPriority.toLowerCase();

        this.saveTasks();
        this.displayTodayTasks();
        this.displayCalendarTasks();
        this.showNotification('Task updated successfully!', 'success');
    }

    // Delete task
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.displayTodayTasks();
            this.displayCalendarTasks();
            this.showNotification('Task deleted successfully!', 'success');
        }
    }

    // Check reminders
    checkReminders() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(23, 59, 59, 999);

        const upcomingTasks = this.tasks.filter(task => {
            const taskDate = new Date(task.date + ' ' + task.time);
            return taskDate >= now && taskDate <= tomorrow;
        });

        const remindersContent = document.getElementById('remindersContent');
        
        if (upcomingTasks.length === 0) {
            remindersContent.innerHTML = '<p style="color: #666; text-align: center; padding: 40px;">No upcoming tasks in the next 24 hours. You\'re all caught up!</p>';
        } else {
            remindersContent.innerHTML = upcomingTasks.map(task => `
                <div class="reminder-item">
                    <h4>${task.title}</h4>
                    <p><strong>Due:</strong> ${this.formatDateTime(task.date, task.time)}</p>
                    <p><strong>Priority:</strong> ${task.priority.toUpperCase()}</p>
                    ${task.description ? `<p><strong>Description:</strong> ${task.description}</p>` : ''}
                </div>
            `).join('');
        }

        document.getElementById('remindersModal').style.display = 'block';
    }

    // Check reminders on page load
    checkRemindersOnLoad() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(23, 59, 59, 999);

        const upcomingTasks = this.tasks.filter(task => {
            const taskDate = new Date(task.date + ' ' + task.time);
            return taskDate >= now && taskDate <= tomorrow;
        });

        if (upcomingTasks.length > 0) {
            // Show browser notification if supported
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('SmartTask Reminder', {
                    body: `You have ${upcomingTasks.length} task(s) due in the next 24 hours!`,
                    icon: '/favicon.ico'
                });
            }
        }
    }

    // Sync schedule (simulation)
    syncSchedule() {
        document.getElementById('syncModal').style.display = 'block';
        
        // Simulate sync process
        setTimeout(() => {
            document.getElementById('syncStatus').textContent = 'Sync Successful! Your schedules, assignments, and exams have been imported.';
            
            // Add sample tasks
            const sampleTasks = [
                {
                    id: Date.now() + 1,
                    title: 'Math Exam',
                    description: 'Final exam for Calculus II',
                    date: this.getDateString(7), // 7 days from now
                    time: '09:00',
                    priority: 'high',
                    createdAt: new Date().toISOString()
                },
                {
                    id: Date.now() + 2,
                    title: 'Physics Assignment',
                    description: 'Problem set on quantum mechanics',
                    date: this.getDateString(3), // 3 days from now
                    time: '14:00',
                    priority: 'medium',
                    createdAt: new Date().toISOString()
                },
                {
                    id: Date.now() + 3,
                    title: 'Literature Essay',
                    description: 'Analysis of Shakespeare\'s Hamlet',
                    date: this.getDateString(5), // 5 days from now
                    time: '16:30',
                    priority: 'medium',
                    createdAt: new Date().toISOString()
                },
                {
                    id: Date.now() + 4,
                    title: 'Study Group Meeting',
                    description: 'Review session for upcoming exams',
                    date: this.getDateString(2), // 2 days from now
                    time: '19:00',
                    priority: 'low',
                    createdAt: new Date().toISOString()
                }
            ];

            // Add sample tasks to existing tasks
            this.tasks.push(...sampleTasks);
            this.saveTasks();
            this.displayTodayTasks();

            setTimeout(() => {
                this.closeModal('syncModal');
                this.showNotification('Schedule synced successfully! Sample tasks have been added.', 'success');
            }, 2000);
        }, 3000);
    }

    // Get date string for sample tasks
    getDateString(daysFromNow) {
        const date = new Date();
        date.setDate(date.getDate() + daysFromNow);
        return date.toISOString().split('T')[0];
    }

    // Close modal
    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#2ecc71' : '#3498db'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            font-weight: 600;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;
        
        // Add animation keyframes
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Format time
    formatTime(time) {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    }

    // Format date and time
    formatDateTime(date, time) {
        const taskDate = new Date(date + ' ' + time);
        const now = new Date();
        const diffTime = taskDate - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let dateStr;
        if (diffDays === 0) {
            dateStr = 'Today';
        } else if (diffDays === 1) {
            dateStr = 'Tomorrow';
        } else if (diffDays < 7) {
            dateStr = taskDate.toLocaleDateString('en-US', { weekday: 'long' });
        } else {
            dateStr = taskDate.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            });
        }
        
        return `${dateStr} at ${this.formatTime(time)}`;
    }
}

// Global functions for onclick handlers
function showAddTaskForm() {
    app.showAddTaskForm();
}

function showCalendar() {
    app.showCalendar();
}

function checkReminders() {
    app.checkReminders();
}

function syncSchedule() {
    app.syncSchedule();
}

function closeModal(modalId) {
    app.closeModal(modalId);
}

function filterTasks(filter) {
    app.filterTasks(filter);
}

// Initialize app when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new SmartTaskApp();
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
});
