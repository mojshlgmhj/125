// Dashboard JavaScript
class Dashboard {
    constructor() {
        this.currentSection = 'dashboard';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDashboardData();
        this.initCharts();
    }

    setupEventListeners() {
        // Sidebar navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.currentTarget.getAttribute('href').substring(1);
                this.showSection(section);
            });
        });

        // Sidebar toggle
        document.getElementById('sidebar-toggle').addEventListener('click', () => {
            this.toggleSidebar();
        });

        // Modal controls
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeModal(btn.closest('.modal-overlay'));
            });
        });

        // Add buttons
        document.getElementById('add-service-btn')?.addEventListener('click', () => {
            this.openServiceModal();
        });

        document.getElementById('add-project-btn')?.addEventListener('click', () => {
            this.openProjectModal();
        });

        document.getElementById('add-client-btn')?.addEventListener('click', () => {
            this.openClientModal();
        });

        // Form submissions
        document.getElementById('service-form')?.addEventListener('submit', (e) => {
            this.handleServiceSubmit(e);
        });

        document.getElementById('project-form')?.addEventListener('submit', (e) => {
            this.handleProjectSubmit(e);
        });

        document.getElementById('client-form')?.addEventListener('submit', (e) => {
            this.handleClientSubmit(e);
        });

        // Image upload
        this.setupImageUpload();

        // Status filter
        document.getElementById('status-filter')?.addEventListener('change', (e) => {
            this.filterQuotes(e.target.value);
        });
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.add('hidden');
        });

        // Show selected section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.remove('hidden');
        }

        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeNav = document.querySelector(`[href="#${sectionName}"]`);
        if (activeNav) {
            activeNav.classList.add('active');
        }

        this.currentSection = sectionName;

        // Load section-specific data
        switch (sectionName) {
            case 'services':
                this.loadServices();
                break;
            case 'projects':
                this.loadProjects();
                break;
            case 'clients':
                this.loadClients();
                break;
            case 'quotes':
                this.loadQuotes();
                break;
            case 'media':
                this.loadMedia();
                break;
        }
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.getElementById('main-content');
        
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('expanded');
    }

    async loadDashboardData() {
        try {
            // Load statistics
            const stats = await this.fetchAPI('/api/dashboard/stats');
            this.updateStats(stats);

            // Load recent activity
            const activity = await this.fetchAPI('/api/dashboard/activity');
            this.updateRecentActivity(activity);

        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    updateStats(stats) {
        document.getElementById('total-projects').textContent = stats.projects || 0;
        document.getElementById('total-quotes').textContent = stats.quotes || 0;
        document.getElementById('total-services').textContent = stats.services || 0;
        document.getElementById('total-clients').textContent = stats.clients || 0;
    }

    updateRecentActivity(activities) {
        const container = document.getElementById('recent-activity');
        if (!activities || activities.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">لا توجد أنشطة حديثة</p>';
            return;
        }

        container.innerHTML = activities.map(activity => `
            <div class="flex items-center p-4 bg-gray-50 rounded-lg">
                <div class="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center ml-4">
                    <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>
                <div class="flex-1">
                    <p class="font-medium">${activity.title}</p>
                    <p class="text-sm text-gray-500">${activity.description}</p>
                </div>
                <span class="text-xs text-gray-400">${this.formatDate(activity.timestamp)}</span>
            </div>
        `).join('');
    }

    initCharts() {
        // Projects Chart
        const projectsCtx = document.getElementById('projectsChart');
        if (projectsCtx) {
            new Chart(projectsCtx, {
                type: 'line',
                data: {
                    labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
                    datasets: [{
                        label: 'المشاريع المكتملة',
                        data: [12, 19, 3, 5, 2, 3],
                        borderColor: '#dc2626',
                        backgroundColor: 'rgba(220, 38, 38, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }

        // Quotes Chart
        const quotesCtx = document.getElementById('quotesChart');
        if (quotesCtx) {
            new Chart(quotesCtx, {
                type: 'doughnut',
                data: {
                    labels: ['قيد المعالجة', 'مكتمل', 'ملغي'],
                    datasets: [{
                        data: [30, 50, 20],
                        backgroundColor: [
                            '#fbbf24',
                            '#10b981',
                            '#ef4444'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }
    }

    async loadServices() {
        try {
            const services = await this.fetchAPI('/api/services');
            this.renderServicesTable(services);
        } catch (error) {
            console.error('Error loading services:', error);
        }
    }

    renderServicesTable(services) {
        const tbody = document.getElementById('services-table-body');
        if (!services || services.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">لا توجد خدمات</td></tr>';
            return;
        }

        tbody.innerHTML = services.map(service => `
            <tr>
                <td><img src="${service.image}" alt="${service.title}" class="w-16 h-16 object-cover rounded-lg"></td>
                <td class="font-medium">${service.title}</td>
                <td class="max-w-xs truncate">${service.description}</td>
                <td>${this.formatDate(service.created_at)}</td>
                        <td>
                            <div class="flex gap-2">
                                <button onclick="dashboard.editService(${service.id})" class="neumorphic-button px-3 py-1 text-sm">تعديل</button>
                                <button onclick="dashboard.manageServiceGallery(${service.id})" class="neumorphic-button px-3 py-1 text-sm">معرض الصور</button>
                                <button onclick="dashboard.deleteService(${service.id})" class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                            </div>
                        </td>
            </tr>
        `).join('');
    }

    async loadProjects() {
        try {
            const projects = await this.fetchAPI('/api/projects');
            this.renderProjectsTable(projects);
        } catch (error) {
            console.error('Error loading projects:', error);
        }
    }

    renderProjectsTable(projects) {
        const tbody = document.getElementById('projects-table-body');
        if (!projects || projects.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500">لا توجد مشاريع</td></tr>';
            return;
        }

        tbody.innerHTML = projects.map(project => `
            <tr>
                <td><img src="${project.image}" alt="${project.title}" class="w-16 h-16 object-cover rounded-lg"></td>
                <td class="font-medium">${project.title}</td>
                <td class="max-w-xs truncate">${project.description}</td>
                <td>${project.location}</td>
                <td>${this.formatDate(project.created_at)}</td>
                        <td>
                            <div class="flex gap-2">
                                <button onclick="dashboard.editProject(${project.id})" class="neumorphic-button px-3 py-1 text-sm">تعديل</button>
                                <button onclick="dashboard.manageProjectGallery(${project.id})" class="neumorphic-button px-3 py-1 text-sm">معرض الصور</button>
                                <button onclick="dashboard.deleteProject(${project.id})" class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                            </div>
                        </td>
            </tr>
        `).join('');
    }

    async loadClients() {
        try {
            const clients = await this.fetchAPI('/api/clients');
            this.renderClientsTable(clients);
        } catch (error) {
            console.error('Error loading clients:', error);
        }
    }

    renderClientsTable(clients) {
        const tbody = document.getElementById('clients-table-body');
        if (!clients || clients.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">لا توجد عملاء</td></tr>';
            return;
        }

        tbody.innerHTML = clients.map(client => `
            <tr>
                <td><img src="${client.logo}" alt="${client.name}" class="w-16 h-10 object-contain"></td>
                <td class="font-medium">${client.name}</td>
                <td>${client.website || '-'}</td>
                <td>${this.formatDate(client.created_at)}</td>
                <td>
                    <div class="flex gap-2">
                        <button onclick="dashboard.editClient(${client.id})" class="neumorphic-button px-3 py-1 text-sm">تعديل</button>
                        <button onclick="dashboard.deleteClient(${client.id})" class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    async loadQuotes() {
        try {
            const quotes = await this.fetchAPI('/api/quotes');
            this.renderQuotesTable(quotes);
        } catch (error) {
            console.error('Error loading quotes:', error);
        }
    }

    renderQuotesTable(quotes) {
        const tbody = document.getElementById('quotes-table-body');
        if (!quotes || quotes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500">لا توجد طلبات عروض</td></tr>';
            return;
        }

        tbody.innerHTML = quotes.map(quote => `
            <tr>
                <td class="font-medium">${quote.name}</td>
                <td>${quote.phone}</td>
                <td class="max-w-xs truncate">${quote.details}</td>
                <td>${this.formatDate(quote.timestamp)}</td>
                <td>
                    <span class="status-badge ${this.getStatusClass(quote.status)}">${quote.status}</span>
                </td>
                <td>
                    <div class="flex gap-2">
                        <select onchange="dashboard.updateQuoteStatus(${quote.id}, this.value)" class="neumorphic-inset px-2 py-1 text-sm bg-transparent">
                            <option value="قيد المعالجة" ${quote.status === 'قيد المعالجة' ? 'selected' : ''}>قيد المعالجة</option>
                            <option value="مكتمل" ${quote.status === 'مكتمل' ? 'selected' : ''}>مكتمل</option>
                            <option value="ملغي" ${quote.status === 'ملغي' ? 'selected' : ''}>ملغي</option>
                        </select>
                        <button onclick="dashboard.deleteQuote(${quote.id})" class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    getStatusClass(status) {
        switch (status) {
            case 'قيد المعالجة':
                return 'status-pending';
            case 'مكتمل':
                return 'status-completed';
            case 'ملغي':
                return 'status-processing';
            default:
                return 'status-pending';
        }
    }

    filterQuotes(status) {
        const rows = document.querySelectorAll('#quotes-table-body tr');
        rows.forEach(row => {
            if (!status || row.textContent.includes(status)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }

    async loadMedia() {
        try {
            const media = await this.fetchAPI('/api/media');
            this.renderMediaGallery(media);
        } catch (error) {
            console.error('Error loading media:', error);
        }
    }

    renderMediaGallery(media) {
        const gallery = document.getElementById('media-gallery');
        if (!media || media.length === 0) {
            gallery.innerHTML = '<div class="col-span-full text-center py-8 text-gray-500">لا توجد صور</div>';
            return;
        }

        gallery.innerHTML = media.map(item => `
            <div class="neumorphic-card overflow-hidden">
                <img src="${item.url}" alt="${item.name}" class="w-full h-48 object-cover">
                <div class="p-4">
                    <p class="font-medium truncate">${item.name}</p>
                    <p class="text-sm text-gray-500">${this.formatFileSize(item.size)}</p>
                    <div class="flex gap-2 mt-2">
                        <button onclick="dashboard.copyImageUrl('${item.url}')" class="neumorphic-button px-3 py-1 text-sm flex-1">نسخ الرابط</button>
                        <button onclick="dashboard.deleteMedia(${item.id})" class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    setupImageUpload() {
        const uploadArea = document.getElementById('image-upload-area');
        const fileInput = document.getElementById('image-input');

        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            this.handleFileUpload(files);
        });

        fileInput.addEventListener('change', (e) => {
            this.handleFileUpload(e.target.files);
        });
    }

    async handleFileUpload(files) {
        const formData = new FormData();
        Array.from(files).forEach(file => {
            formData.append('images', file);
        });

        try {
            const response = await fetch('/api/media/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                this.showNotification('تم رفع الصور بنجاح', 'success');
                this.loadMedia();
            } else {
                throw new Error('فشل في رفع الصور');
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء رفع الصور', 'error');
        }
    }

    // Modal functions
    openServiceModal(service = null) {
        const modal = document.getElementById('service-modal');
        const form = document.getElementById('service-form');
        const title = document.getElementById('service-modal-title');

        if (service) {
            title.textContent = 'تعديل الخدمة';
            form.service_id.value = service.id;
            form.title.value = service.title;
            form.description.value = service.description;
            form.image.value = service.image;
        } else {
            title.textContent = 'إضافة خدمة جديدة';
            form.reset();
        }

        this.openModal(modal);
    }

    openProjectModal(project = null) {
        const modal = document.getElementById('project-modal');
        const form = document.getElementById('project-form');
        const title = document.getElementById('project-modal-title');

        if (project) {
            title.textContent = 'تعديل المشروع';
            form.project_id.value = project.id;
            form.title.value = project.title;
            form.description.value = project.description;
            form.location.value = project.location;
            form.image.value = project.image;
        } else {
            title.textContent = 'إضافة مشروع جديد';
            form.reset();
        }

        this.openModal(modal);
    }

    openClientModal(client = null) {
        const modal = document.getElementById('client-modal');
        const form = document.getElementById('client-form');
        const title = document.getElementById('client-modal-title');

        if (client) {
            title.textContent = 'تعديل العميل';
            form.client_id.value = client.id;
            form.name.value = client.name;
            form.website.value = client.website;
            form.logo.value = client.logo;
        } else {
            title.textContent = 'إضافة عميل جديد';
            form.reset();
        }

        this.openModal(modal);
    }

    openModal(modal) {
        modal.classList.add('active');
    }

    closeModal(modal) {
        modal.classList.remove('active');
    }

    // Form handlers
    async handleServiceSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        try {
            const url = data.service_id ? `/api/services/${data.service_id}` : '/api/services';
            const method = data.service_id ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.showNotification('تم حفظ الخدمة بنجاح', 'success');
                this.closeModal(document.getElementById('service-modal'));
                this.loadServices();
            } else {
                throw new Error('فشل في حفظ الخدمة');
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء حفظ الخدمة', 'error');
        }
    }

    async handleProjectSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        try {
            const url = data.project_id ? `/api/projects/${data.project_id}` : '/api/projects';
            const method = data.project_id ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.showNotification('تم حفظ المشروع بنجاح', 'success');
                this.closeModal(document.getElementById('project-modal'));
                this.loadProjects();
            } else {
                throw new Error('فشل في حفظ المشروع');
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء حفظ المشروع', 'error');
        }
    }

    async handleClientSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        try {
            const url = data.client_id ? `/api/clients/${data.client_id}` : '/api/clients';
            const method = data.client_id ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.showNotification('تم حفظ العميل بنجاح', 'success');
                this.closeModal(document.getElementById('client-modal'));
                this.loadClients();
            } else {
                throw new Error('فشل في حفظ العميل');
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء حفظ العميل', 'error');
        }
    }

    // CRUD operations
    async editService(id) {
        try {
            const service = await this.fetchAPI(`/api/services/${id}`);
            this.openServiceModal(service);
        } catch (error) {
            this.showNotification('فشل في تحميل بيانات الخدمة', 'error');
        }
    }

    async deleteService(id) {
        if (confirm('هل أنت متأكد من حذف هذه الخدمة؟')) {
            try {
                const response = await fetch(`/api/services/${id}`, { method: 'DELETE' });
                if (response.ok) {
                    this.showNotification('تم حذف الخدمة بنجاح', 'success');
                    this.loadServices();
                } else {
                    throw new Error('فشل في حذف الخدمة');
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء حذف الخدمة', 'error');
            }
        }
    }

    async editProject(id) {
        try {
            const project = await this.fetchAPI(`/api/projects/${id}`);
            this.openProjectModal(project);
        } catch (error) {
            this.showNotification('فشل في تحميل بيانات المشروع', 'error');
        }
    }

    async deleteProject(id) {
        if (confirm('هل أنت متأكد من حذف هذا المشروع؟')) {
            try {
                const response = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
                if (response.ok) {
                    this.showNotification('تم حذف المشروع بنجاح', 'success');
                    this.loadProjects();
                } else {
                    throw new Error('فشل في حذف المشروع');
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء حذف المشروع', 'error');
            }
        }
    }

    async editClient(id) {
        try {
            const client = await this.fetchAPI(`/api/clients/${id}`);
            this.openClientModal(client);
        } catch (error) {
            this.showNotification('فشل في تحميل بيانات العميل', 'error');
        }
    }

    async deleteClient(id) {
        if (confirm('هل أنت متأكد من حذف هذا العميل؟')) {
            try {
                const response = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
                if (response.ok) {
                    this.showNotification('تم حذف العميل بنجاح', 'success');
                    this.loadClients();
                } else {
                    throw new Error('فشل في حذف العميل');
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء حذف العميل', 'error');
            }
        }
    }

    async updateQuoteStatus(id, status) {
        try {
            const response = await fetch(`/api/quotes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });

            if (response.ok) {
                this.showNotification('تم تحديث حالة الطلب بنجاح', 'success');
                this.loadQuotes();
            } else {
                throw new Error('فشل في تحديث حالة الطلب');
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء تحديث حالة الطلب', 'error');
        }
    }

    async deleteQuote(id) {
        if (confirm('هل أنت متأكد من حذف هذا الطلب؟')) {
            try {
                const response = await fetch(`/api/quotes/${id}`, { method: 'DELETE' });
                if (response.ok) {
                    this.showNotification('تم حذف الطلب بنجاح', 'success');
                    this.loadQuotes();
                } else {
                    throw new Error('فشل في حذف الطلب');
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء حذف الطلب', 'error');
            }
        }
    }

    async deleteMedia(id) {
        if (confirm('هل أنت متأكد من حذف هذه الصورة؟')) {
            try {
                const response = await fetch(`/api/media/${id}`, { method: 'DELETE' });
                if (response.ok) {
                    this.showNotification('تم حذف الصورة بنجاح', 'success');
                    this.loadMedia();
                } else {
                    throw new Error('فشل في حذف الصورة');
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء حذف الصورة', 'error');
            }
        }
    }

    copyImageUrl(url) {
        navigator.clipboard.writeText(url).then(() => {
            this.showNotification('تم نسخ رابط الصورة', 'success');
        });
    }

    // Utility functions
    async fetchAPI(url) {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 left-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 transform translate-x-full`;
        
        if (type === 'success') {
            notification.className += ' bg-green-500 text-white';
        } else if (type === 'error') {
            notification.className += ' bg-red-500 text-white';
        } else {
            notification.className += ' bg-blue-500 text-white';
        }

        notification.textContent = message;
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new Dashboard();
});

// Add CSS for active navigation
const style = document.createElement('style');
style.textContent = `
    .nav-item.active {
        background: linear-gradient(135deg, #dc2626, #b91c1c);
        color: white;
        box-shadow: inset 2px 2px 5px rgba(0,0,0,0.2);
    }
    
    .nav-item:hover {
        background: #f7fafc;
        color: #dc2626;
    }
    
    .nav-item.active:hover {
        background: linear-gradient(135deg, #dc2626, #b91c1c);
        color: white;
    }
`;
document.head.appendChild(style);


    // Gallery management functions
    manageServiceGallery(serviceId) {
        this.currentGalleryType = 'service';
        this.currentGalleryId = serviceId;
        this.openGalleryModal(serviceId, 'service');
    }

    manageProjectGallery(projectId) {
        this.currentGalleryType = 'project';
        this.currentGalleryId = projectId;
        this.openGalleryModal(projectId, 'project');
    }

    async openGalleryModal(id, type) {
        const modal = document.getElementById('gallery-modal');
        const title = document.getElementById('gallery-modal-title');
        
        try {
            const item = await this.fetchAPI(`/api/${type}s/${id}`);
            title.textContent = `معرض صور ${item.title}`;
            
            this.setupGalleryUpload(id, type);
            await this.loadGalleryImages(id, type);
            
            this.openModal(modal);
        } catch (error) {
            this.showNotification('فشل في تحميل معرض الصور', 'error');
        }
    }

    setupGalleryUpload(id, type) {
        const uploadArea = document.getElementById('gallery-upload-area');
        const fileInput = document.getElementById('gallery-image-input');

        // Remove existing event listeners
        uploadArea.replaceWith(uploadArea.cloneNode(true));
        const newUploadArea = document.getElementById('gallery-upload-area');
        const newFileInput = document.getElementById('gallery-image-input');

        newUploadArea.addEventListener('click', () => {
            newFileInput.click();
        });

        newUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            newUploadArea.classList.add('dragover');
        });

        newUploadArea.addEventListener('dragleave', () => {
            newUploadArea.classList.remove('dragover');
        });

        newUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            newUploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            this.handleGalleryUpload(files, id, type);
        });

        newFileInput.addEventListener('change', (e) => {
            this.handleGalleryUpload(e.target.files, id, type);
        });
    }

    async handleGalleryUpload(files, id, type) {
        const formData = new FormData();
        Array.from(files).forEach(file => {
            formData.append('images', file);
        });

        try {
            const response = await fetch(`/api/${type}s/${id}/upload-images`, {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                this.showNotification('تم رفع الصور بنجاح', 'success');
                await this.loadGalleryImages(id, type);
            } else {
                throw new Error('فشل في رفع الصور');
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء رفع الصور', 'error');
        }
    }

    async loadGalleryImages(id, type) {
        try {
            const images = await this.fetchAPI(`/api/${type}s/${id}/images`);
            this.renderGalleryImages(images, id, type);
        } catch (error) {
            console.error('Error loading gallery images:', error);
        }
    }

    renderGalleryImages(images, id, type) {
        const gallery = document.getElementById('gallery-grid');
        
        if (!images || images.length === 0) {
            gallery.innerHTML = '<div class="col-span-full text-center py-8 text-gray-500">لا توجد صور في المعرض</div>';
            return;
        }

        gallery.innerHTML = images.map(image => `
            <div class="neumorphic-card overflow-hidden">
                <img src="${image.image_url}" alt="${image.caption || 'صورة'}" class="w-full h-48 object-cover">
                <div class="p-4">
                    <input type="text" value="${image.caption || ''}" 
                           onchange="dashboard.updateImageCaption(${image.id}, '${type}', this.value)"
                           placeholder="إضافة وصف..." 
                           class="w-full p-2 neumorphic-inset bg-transparent text-sm mb-2">
                    <div class="flex gap-2">
                        <button onclick="dashboard.copyImageUrl('${image.image_url}')" 
                                class="neumorphic-button px-3 py-1 text-sm flex-1">نسخ الرابط</button>
                        <button onclick="dashboard.deleteGalleryImage(${image.id}, ${id}, '${type}')" 
                                class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    async updateImageCaption(imageId, type, caption) {
        try {
            const endpoint = type === 'service' ? 
                `/api/services/${this.currentGalleryId}/images/${imageId}` : 
                `/api/projects/${this.currentGalleryId}/images/${imageId}`;
                
            const response = await fetch(endpoint, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ caption })
            });

            if (response.ok) {
                this.showNotification('تم تحديث الوصف بنجاح', 'success');
            }
        } catch (error) {
            this.showNotification('فشل في تحديث الوصف', 'error');
        }
    }

    async deleteGalleryImage(imageId, parentId, type) {
        if (confirm('هل أنت متأكد من حذف هذه الصورة؟')) {
            try {
                const endpoint = type === 'service' ? 
                    `/api/services/${parentId}/images/${imageId}` : 
                    `/api/projects/${parentId}/images/${imageId}`;
                    
                const response = await fetch(endpoint, { method: 'DELETE' });
                
                if (response.ok) {
                    this.showNotification('تم حذف الصورة بنجاح', 'success');
                    await this.loadGalleryImages(parentId, type);
                } else {
                    throw new Error('فشل في حذف الصورة');
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء حذف الصورة', 'error');
            }
        }
    }


    copyImageUrl(url) {
        const fullUrl = window.location.origin + url;
        navigator.clipboard.writeText(fullUrl).then(() => {
            this.showNotification('تم نسخ رابط الصورة', 'success');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = fullUrl;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification('تم نسخ رابط الصورة', 'success');
        });
    }

