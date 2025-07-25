// Simple Dashboard JavaScript
class SimpleDashboard {
    constructor() {
        this.currentSection = 'overview';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDashboardData();
        this.showSection('overview');
    }

    setupEventListeners() {
        // Navigation menu items
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.showSection(section);
                this.setActiveMenuItem(item);
            });
        });

        // Service form
        const serviceForm = document.getElementById('service-form');
        if (serviceForm) {
            serviceForm.addEventListener('submit', this.handleServiceSubmit.bind(this));
        }

        // Project form
        const projectForm = document.getElementById('project-form');
        if (projectForm) {
            projectForm.addEventListener('submit', this.handleProjectSubmit.bind(this));
        }

        // Client form
        const clientForm = document.getElementById('client-form');
        if (clientForm) {
            clientForm.addEventListener('submit', this.handleClientSubmit.bind(this));
        }

        // File upload
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.addEventListener('change', this.handleFileUpload.bind(this));
        }

        // Modal close buttons
        const closeButtons = document.querySelectorAll('.close-modal');
        closeButtons.forEach(button => {
            button.addEventListener('click', this.closeAllModals.bind(this));
        });

        // Add buttons
        const addServiceBtn = document.getElementById('add-service-btn');
        if (addServiceBtn) {
            addServiceBtn.addEventListener('click', () => this.openModal('service-modal'));
        }

        const addProjectBtn = document.getElementById('add-project-btn');
        if (addProjectBtn) {
            addProjectBtn.addEventListener('click', () => this.openModal('project-modal'));
        }

        const addClientBtn = document.getElementById('add-client-btn');
        if (addClientBtn) {
            addClientBtn.addEventListener('click', () => this.openModal('client-modal'));
        }

        const uploadBtn = document.getElementById('upload-btn');
        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => this.openModal('upload-modal'));
        }
    }

    showSection(sectionName) {
        // Hide all sections
        const sections = document.querySelectorAll('.dashboard-section');
        sections.forEach(section => {
            section.style.display = 'none';
        });

        // Show selected section
        const targetSection = document.getElementById(sectionName + '-section');
        if (targetSection) {
            targetSection.style.display = 'block';
            this.currentSection = sectionName;
        }

        // Load section data
        this.loadSectionData(sectionName);
    }

    setActiveMenuItem(activeItem) {
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.classList.remove('active');
        });
        activeItem.classList.add('active');
    }

    async loadDashboardData() {
        try {
            // Load stats
            const statsResponse = await fetch('/api/dashboard/stats');
            const stats = await statsResponse.json();
            this.updateStats(stats);

            // Load recent activity
            const activityResponse = await fetch('/api/dashboard/activity');
            const activity = await activityResponse.json();
            this.updateActivity(activity);

        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    updateStats(stats) {
        const statsElements = {
            'quotes-count': stats.quotes_count || 0,
            'clients-count': stats.clients_count || 0,
            'projects-count': stats.projects_count || 0,
            'services-count': stats.services_count || 0
        };

        Object.entries(statsElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                this.animateCounter(element, value);
            }
        });
    }

    animateCounter(element, target) {
        let current = 0;
        const increment = target / 20;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current);
        }, 50);
    }

    updateActivity(activity) {
        const activityList = document.getElementById('activity-list');
        if (activityList && activity.length > 0) {
            activityList.innerHTML = activity.map(item => `
                <div class="activity-item">
                    <div class="activity-icon">📊</div>
                    <div class="activity-content">
                        <div class="activity-title">${item.title}</div>
                        <div class="activity-time">${item.time}</div>
                    </div>
                </div>
            `).join('');
        }
    }

    async loadSectionData(section) {
        switch (section) {
            case 'services':
                await this.loadServices();
                break;
            case 'projects':
                await this.loadProjects();
                break;
            case 'clients':
                await this.loadClients();
                break;
            case 'quotes':
                await this.loadQuotes();
                break;
            case 'media':
                await this.loadMedia();
                break;
        }
    }

    async loadServices() {
        try {
            const response = await fetch('/api/services');
            const services = await response.json();
            const container = document.getElementById('services-list');
            
            if (container) {
                container.innerHTML = services.map(service => `
                    <div class="item-card">
                        <img src="${service.image}" alt="${service.title}" class="item-image">
                        <div class="item-content">
                            <h3 class="item-title">${service.title}</h3>
                            <p class="item-description">${service.description}</p>
                            <div class="item-actions">
                                <button onclick="dashboard.editService(${service.id})" class="btn btn-edit">تعديل</button>
                                <button onclick="dashboard.deleteService(${service.id})" class="btn btn-delete">حذف</button>
                                <button onclick="dashboard.manageServiceImages(${service.id})" class="btn btn-gallery">معرض الصور</button>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading services:', error);
        }
    }

    async loadProjects() {
        try {
            const response = await fetch('/api/projects');
            const projects = await response.json();
            const container = document.getElementById('projects-list');
            
            if (container) {
                container.innerHTML = projects.map(project => `
                    <div class="item-card">
                        <img src="${project.image}" alt="${project.title}" class="item-image">
                        <div class="item-content">
                            <h3 class="item-title">${project.title}</h3>
                            <p class="item-description">${project.description}</p>
                            <div class="item-actions">
                                <button onclick="dashboard.editProject(${project.id})" class="btn btn-edit">تعديل</button>
                                <button onclick="dashboard.deleteProject(${project.id})" class="btn btn-delete">حذف</button>
                                <button onclick="dashboard.manageProjectImages(${project.id})" class="btn btn-gallery">معرض الصور</button>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading projects:', error);
        }
    }

    async loadClients() {
        try {
            const response = await fetch('/api/clients');
            const clients = await response.json();
            const container = document.getElementById('clients-list');
            
            if (container) {
                container.innerHTML = clients.map(client => `
                    <div class="item-card">
                        <img src="${client.logo}" alt="${client.name}" class="item-image">
                        <div class="item-content">
                            <h3 class="item-title">${client.name}</h3>
                            <p class="item-description">${client.description || 'عميل مميز'}</p>
                            <div class="item-actions">
                                <button onclick="dashboard.editClient(${client.id})" class="btn btn-edit">تعديل</button>
                                <button onclick="dashboard.deleteClient(${client.id})" class="btn btn-delete">حذف</button>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading clients:', error);
        }
    }

    async loadQuotes() {
        try {
            const response = await fetch('/api/quotes');
            const quotes = await response.json();
            const container = document.getElementById('quotes-list');
            
            if (container) {
                container.innerHTML = quotes.map(quote => `
                    <div class="item-card">
                        <div class="item-content">
                            <h3 class="item-title">${quote.name}</h3>
                            <p class="item-description">الهاتف: ${quote.phone}</p>
                            <p class="item-description">${quote.details}</p>
                            <div class="item-actions">
                                <button onclick="dashboard.deleteQuote(${quote.id})" class="btn btn-delete">حذف</button>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading quotes:', error);
        }
    }

    async loadMedia() {
        try {
            const response = await fetch('/api/media');
            const media = await response.json();
            const container = document.getElementById('media-list');
            
            if (container) {
                container.innerHTML = media.map(item => `
                    <div class="media-item">
                        <img src="${item.url}" alt="${item.filename}" class="media-image">
                        <div class="media-info">
                            <div class="media-filename">${item.filename}</div>
                            <div class="media-actions">
                                <button onclick="dashboard.copyImageUrl('${item.url}')" class="btn btn-copy">نسخ الرابط</button>
                                <button onclick="dashboard.deleteMedia(${item.id})" class="btn btn-delete">حذف</button>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading media:', error);
        }
    }

    // Form handlers
    async handleServiceSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        try {
            const response = await fetch('/api/services', {
                method: 'POST',
                body: formData
            });
            
            if (response.ok) {
                this.showNotification('تم إضافة الخدمة بنجاح', 'success');
                this.closeAllModals();
                e.target.reset();
                this.loadServices();
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء إضافة الخدمة', 'error');
        }
    }

    async handleProjectSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        try {
            const response = await fetch('/api/projects', {
                method: 'POST',
                body: formData
            });
            
            if (response.ok) {
                this.showNotification('تم إضافة المشروع بنجاح', 'success');
                this.closeAllModals();
                e.target.reset();
                this.loadProjects();
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء إضافة المشروع', 'error');
        }
    }

    async handleClientSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        try {
            const response = await fetch('/api/clients', {
                method: 'POST',
                body: formData
            });
            
            if (response.ok) {
                this.showNotification('تم إضافة العميل بنجاح', 'success');
                this.closeAllModals();
                e.target.reset();
                this.loadClients();
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء إضافة العميل', 'error');
        }
    }

    async handleFileUpload(e) {
        const files = e.target.files;
        if (files.length === 0) return;

        const formData = new FormData();
        for (let file of files) {
            formData.append('files', file);
        }

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();
                this.showNotification(`تم رفع ${result.uploaded.length} صورة بنجاح`, 'success');
                this.closeAllModals();
                this.loadMedia();
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء رفع الصور', 'error');
        }
    }

    // Utility functions
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    closeAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    copyImageUrl(url) {
        navigator.clipboard.writeText(url).then(() => {
            this.showNotification('تم نسخ الرابط', 'success');
        });
    }

    // CRUD operations
    async deleteService(id) {
        if (confirm('هل أنت متأكد من حذف هذه الخدمة؟')) {
            try {
                const response = await fetch(`/api/services/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    this.showNotification('تم حذف الخدمة بنجاح', 'success');
                    this.loadServices();
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء الحذف', 'error');
            }
        }
    }

    async deleteProject(id) {
        if (confirm('هل أنت متأكد من حذف هذا المشروع؟')) {
            try {
                const response = await fetch(`/api/projects/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    this.showNotification('تم حذف المشروع بنجاح', 'success');
                    this.loadProjects();
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء الحذف', 'error');
            }
        }
    }

    async deleteClient(id) {
        if (confirm('هل أنت متأكد من حذف هذا العميل؟')) {
            try {
                const response = await fetch(`/api/clients/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    this.showNotification('تم حذف العميل بنجاح', 'success');
                    this.loadClients();
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء الحذف', 'error');
            }
        }
    }

    async deleteQuote(id) {
        if (confirm('هل أنت متأكد من حذف هذا الطلب؟')) {
            try {
                const response = await fetch(`/api/quotes/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    this.showNotification('تم حذف الطلب بنجاح', 'success');
                    this.loadQuotes();
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء الحذف', 'error');
            }
        }
    }

    async deleteMedia(id) {
        if (confirm('هل أنت متأكد من حذف هذه الصورة؟')) {
            try {
                const response = await fetch(`/api/media/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    this.showNotification('تم حذف الصورة بنجاح', 'success');
                    this.loadMedia();
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء الحذف', 'error');
            }
        }
    }

    // Gallery management
    manageServiceImages(serviceId) {
        this.showNotification('ميزة معرض الصور قيد التطوير', 'info');
    }

    manageProjectImages(projectId) {
        this.showNotification('ميزة معرض الصور قيد التطوير', 'info');
    }

    editService(id) {
        this.showNotification('ميزة التعديل قيد التطوير', 'info');
    }

    editProject(id) {
        this.showNotification('ميزة التعديل قيد التطوير', 'info');
    }

    editClient(id) {
        this.showNotification('ميزة التعديل قيد التطوير', 'info');
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.dashboard = new SimpleDashboard();
});

