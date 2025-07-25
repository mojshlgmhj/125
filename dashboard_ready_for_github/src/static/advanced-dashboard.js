class AdvancedDashboard {
    constructor() {
        this.currentSection = 'overview';
        this.selectedFiles = [];
        this.currentGalleryType = null;
        this.currentGalleryId = null;
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDashboardData();
        this.initializeCharts();
        this.setupSearch();
        this.setupDragAndDrop();
    }

    setupEventListeners() {
        // Upload area events
        const uploadZone = document.getElementById('upload-zone');
        const fileInput = document.getElementById('file-input');
        const serviceUploadZone = document.getElementById('service-upload-zone');
        const serviceImages = document.getElementById('service-images');

        if (uploadZone && fileInput) {
            uploadZone.addEventListener('click', () => fileInput.click());
            uploadZone.addEventListener('dragover', this.handleDragOver.bind(this));
            uploadZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
            uploadZone.addEventListener('drop', this.handleDrop.bind(this));
            fileInput.addEventListener('change', this.handleFileSelect.bind(this));
        }

        if (serviceUploadZone && serviceImages) {
            serviceUploadZone.addEventListener('click', () => serviceImages.click());
            serviceUploadZone.addEventListener('dragover', this.handleDragOver.bind(this));
            serviceUploadZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
            serviceUploadZone.addEventListener('drop', this.handleServiceDrop.bind(this));
            serviceImages.addEventListener('change', this.handleServiceFileSelect.bind(this));
        }

        // Form submissions
        const serviceForm = document.getElementById('service-form');
        if (serviceForm) {
            serviceForm.addEventListener('submit', this.handleServiceSubmit.bind(this));
        }

        // Real-time search
        const servicesSearch = document.getElementById('services-search');
        const mediaSearch = document.getElementById('media-search');
        
        if (servicesSearch) {
            servicesSearch.addEventListener('input', this.searchServices.bind(this));
        }
        
        if (mediaSearch) {
            mediaSearch.addEventListener('input', this.searchMedia.bind(this));
        }
    }

    setupDragAndDrop() {
        // Make service items sortable
        const servicesList = document.getElementById('services-list');
        if (servicesList) {
            new Sortable(servicesList, {
                animation: 150,
                ghostClass: 'sortable-ghost',
                chosenClass: 'sortable-chosen',
                onEnd: this.handleServiceReorder.bind(this)
            });
        }
    }

    setupSearch() {
        // Debounced search function
        this.searchDebounce = this.debounce((query, type) => {
            if (type === 'services') {
                this.filterServices(query);
            } else if (type === 'media') {
                this.filterMedia(query);
            }
        }, 300);
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    async fetchAPI(endpoint, options = {}) {
        try {
            const response = await fetch(endpoint, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            this.showNotification('حدث خطأ في الاتصال بالخادم', 'error');
            throw error;
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'} ml-2"></i>
                <span>${message}</span>
            </div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Remove active class from all sidebar items
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected section
        const section = document.getElementById(`${sectionName}-section`);
        if (section) {
            section.classList.add('active');
        }

        // Add active class to clicked sidebar item
        event.target.closest('.sidebar-item').classList.add('active');

        this.currentSection = sectionName;

        // Load section data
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
            case 'overview':
                this.loadDashboardData();
                break;
        }
    }

    async loadDashboardData() {
        try {
            this.showLoading('overview-section');
            
            const [stats, activity] = await Promise.all([
                this.fetchAPI('/api/dashboard/stats'),
                this.fetchAPI('/api/dashboard/activity')
            ]);

            // Update stats with animation
            this.animateCounter('services-count', stats.services || 0);
            this.animateCounter('projects-count', stats.projects || 0);
            this.animateCounter('clients-count', stats.clients || 0);
            this.animateCounter('quotes-count', stats.quotes || 0);

            // Update activity
            this.renderActivity(activity);
            
            // Update charts
            this.updateCharts(stats);
            
            this.hideLoading('overview-section');
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.hideLoading('overview-section');
        }
    }

    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const startValue = 0;
        const duration = 1000;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentValue = Math.floor(startValue + (targetValue - startValue) * progress);
            element.textContent = currentValue;

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    initializeCharts() {
        // Projects Chart
        const projectsCtx = document.getElementById('projectsChart');
        if (projectsCtx) {
            this.charts.projects = new Chart(projectsCtx, {
                type: 'line',
                data: {
                    labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
                    datasets: [{
                        label: 'المشاريع المنجزة',
                        data: [12, 19, 3, 5, 2, 3],
                        borderColor: 'rgba(79, 172, 254, 1)',
                        backgroundColor: 'rgba(79, 172, 254, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            labels: { color: 'white' }
                        }
                    },
                    scales: {
                        x: { ticks: { color: 'white' } },
                        y: { ticks: { color: 'white' } }
                    }
                }
            });
        }

        // Services Chart
        const servicesCtx = document.getElementById('servicesChart');
        if (servicesCtx) {
            this.charts.services = new Chart(servicesCtx, {
                type: 'doughnut',
                data: {
                    labels: ['البناء', 'التشطيب', 'التصميم', 'الصيانة'],
                    datasets: [{
                        data: [30, 25, 20, 25],
                        backgroundColor: [
                            'rgba(79, 172, 254, 0.8)',
                            'rgba(250, 112, 154, 0.8)',
                            'rgba(67, 233, 123, 0.8)',
                            'rgba(254, 225, 64, 0.8)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            labels: { color: 'white' }
                        }
                    }
                }
            });
        }
    }

    updateCharts(stats) {
        // Update charts with real data
        if (this.charts.projects && stats.monthlyProjects) {
            this.charts.projects.data.datasets[0].data = stats.monthlyProjects;
            this.charts.projects.update();
        }

        if (this.charts.services && stats.serviceDistribution) {
            this.charts.services.data.datasets[0].data = stats.serviceDistribution;
            this.charts.services.update();
        }
    }

    renderActivity(activities) {
        const container = document.getElementById('recent-activity');
        if (!activities || activities.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-clock text-4xl text-white opacity-50 mb-4"></i>
                    <p class="text-white opacity-70">لا توجد أنشطة حديثة</p>
                </div>
            `;
            return;
        }

        container.innerHTML = activities.map((activity, index) => `
            <div class="table-row" style="animation-delay: ${index * 0.1}s">
                <div class="flex items-center">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center ml-4">
                        <i class="fas fa-${this.getActivityIcon(activity.type)} text-white"></i>
                    </div>
                    <div class="flex-1">
                        <div class="text-white font-medium">${activity.title}</div>
                        <div class="text-white opacity-70 text-sm">${activity.description}</div>
                    </div>
                    <div class="text-white opacity-50 text-sm">${this.formatDate(activity.timestamp)}</div>
                </div>
            </div>
        `).join('');
    }

    getActivityIcon(type) {
        const icons = {
            'service': 'tools',
            'project': 'building',
            'client': 'user',
            'quote': 'file-invoice',
            'media': 'image'
        };
        return icons[type] || 'bell';
    }

    async loadServices() {
        try {
            this.showLoading('services-section');
            const services = await this.fetchAPI('/api/services');
            this.renderServices(services);
            this.hideLoading('services-section');
        } catch (error) {
            console.error('Error loading services:', error);
            this.hideLoading('services-section');
        }
    }

    renderServices(services) {
        const container = document.getElementById('services-list');
        if (!services || services.length === 0) {
            container.innerHTML = `
                <div class="table-row text-center py-12">
                    <div class="col-span-6">
                        <i class="fas fa-tools text-4xl text-white opacity-50 mb-4"></i>
                        <p class="text-white opacity-70">لا توجد خدمات مضافة بعد</p>
                        <button onclick="dashboard.openServiceModal()" class="btn-primary mt-4">
                            إضافة أول خدمة
                        </button>
                    </div>
                </div>
            `;
            return;
        }

        container.innerHTML = services.map((service, index) => `
            <div class="table-row" data-service-id="${service.id}" style="animation-delay: ${index * 0.1}s">
                <div class="grid grid-cols-6 gap-4 items-center">
                    <div>
                        <img src="${service.image}" alt="${service.title}" 
                             class="w-16 h-16 object-cover rounded-lg shadow-lg">
                    </div>
                    <div class="text-white font-medium">${service.title}</div>
                    <div class="text-white opacity-80 truncate">${service.description}</div>
                    <div class="text-center">
                        <span class="tag">${service.images_count || 0} صورة</span>
                    </div>
                    <div class="text-white opacity-70">${this.formatDate(service.created_at)}</div>
                    <div class="flex gap-2">
                        <button onclick="dashboard.editService(${service.id})" 
                                class="btn-primary px-3 py-1 text-sm">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="dashboard.manageServiceGallery(${service.id})" 
                                class="btn-primary px-3 py-1 text-sm">
                            <i class="fas fa-images"></i>
                        </button>
                        <button onclick="dashboard.deleteService(${service.id})" 
                                class="btn-primary px-3 py-1 text-sm bg-red-500">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    async loadMedia() {
        try {
            this.showLoading('media-section');
            const media = await this.fetchAPI('/api/media');
            this.renderMedia(media);
            this.hideLoading('media-section');
        } catch (error) {
            console.error('Error loading media:', error);
            this.hideLoading('media-section');
        }
    }

    renderMedia(media) {
        const gallery = document.getElementById('media-gallery');
        if (!media || media.length === 0) {
            gallery.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="fas fa-images text-6xl text-white opacity-50 mb-4"></i>
                    <p class="text-white opacity-70 text-xl mb-4">مكتبة الصور فارغة</p>
                    <button onclick="dashboard.openUploadModal()" class="btn-primary">
                        رفع أول صورة
                    </button>
                </div>
            `;
            return;
        }

        gallery.innerHTML = media.map((item, index) => `
            <div class="image-item" style="animation-delay: ${index * 0.1}s">
                <img src="${item.url}" alt="${item.name}" loading="lazy">
                <div class="image-overlay">
                    <div class="flex gap-2">
                        <button onclick="dashboard.copyImageUrl('${item.url}')" 
                                class="btn-primary px-3 py-2">
                            <i class="fas fa-copy"></i>
                        </button>
                        <button onclick="dashboard.previewImage('${item.url}')" 
                                class="btn-primary px-3 py-2">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button onclick="dashboard.deleteMedia(${item.id})" 
                                class="btn-primary px-3 py-2 bg-red-500">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="p-4">
                    <div class="text-white font-medium truncate">${item.name}</div>
                    <div class="text-white opacity-70 text-sm">${this.formatFileSize(item.size)}</div>
                </div>
            </div>
        `).join('');
    }

    // Modal functions
    openServiceModal(serviceId = null) {
        const modal = document.getElementById('service-modal');
        const title = document.getElementById('service-modal-title');
        const form = document.getElementById('service-form');

        if (serviceId) {
            title.textContent = 'تعديل الخدمة';
            this.loadServiceData(serviceId);
        } else {
            title.textContent = 'إضافة خدمة جديدة';
            form.reset();
            form.querySelector('[name="service_id"]').value = '';
            this.clearServiceGalleryPreview();
        }

        this.openModal(modal);
    }

    openUploadModal() {
        const modal = document.getElementById('upload-modal');
        this.selectedFiles = [];
        this.updateUploadPreview();
        this.openModal(modal);
    }

    openModal(modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }

    // File upload functions
    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.currentTarget.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        this.addFiles(files);
    }

    handleServiceDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        this.addServiceFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addFiles(files);
    }

    handleServiceFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addServiceFiles(files);
    }

    addFiles(files) {
        const validFiles = this.validateFiles(files);
        this.selectedFiles = [...this.selectedFiles, ...validFiles];
        this.updateUploadPreview();
    }

    addServiceFiles(files) {
        const validFiles = this.validateFiles(files);
        this.serviceFiles = [...(this.serviceFiles || []), ...validFiles];
        this.updateServiceGalleryPreview();
    }

    validateFiles(files) {
        return files.filter(file => {
            if (!file.type.startsWith('image/')) {
                this.showNotification(`${file.name} ليس ملف صورة صالح`, 'error');
                return false;
            }
            if (file.size > 10 * 1024 * 1024) {
                this.showNotification(`${file.name} حجم الملف كبير جداً (أكثر من 10MB)`, 'error');
                return false;
            }
            return true;
        });
    }

    updateUploadPreview() {
        const preview = document.getElementById('upload-preview');
        const uploadBtn = document.getElementById('upload-btn');

        if (this.selectedFiles.length === 0) {
            preview.innerHTML = '';
            uploadBtn.classList.add('hidden');
            return;
        }

        uploadBtn.classList.remove('hidden');
        preview.innerHTML = this.selectedFiles.map((file, index) => `
            <div class="image-item">
                <img src="${URL.createObjectURL(file)}" alt="${file.name}">
                <div class="image-overlay">
                    <button onclick="dashboard.removeFile(${index})" 
                            class="btn-primary px-3 py-2 bg-red-500">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="p-4">
                    <div class="text-white font-medium truncate">${file.name}</div>
                    <div class="text-white opacity-70 text-sm">${this.formatFileSize(file.size)}</div>
                </div>
            </div>
        `).join('');
    }

    updateServiceGalleryPreview() {
        const preview = document.getElementById('service-gallery-preview');
        if (!this.serviceFiles || this.serviceFiles.length === 0) {
            preview.innerHTML = '';
            return;
        }

        preview.innerHTML = this.serviceFiles.map((file, index) => `
            <div class="image-item">
                <img src="${URL.createObjectURL(file)}" alt="${file.name}">
                <div class="image-overlay">
                    <button onclick="dashboard.removeServiceFile(${index})" 
                            class="btn-primary px-3 py-2 bg-red-500">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="p-4">
                    <div class="text-white font-medium truncate">${file.name}</div>
                    <div class="text-white opacity-70 text-sm">${this.formatFileSize(file.size)}</div>
                </div>
            </div>
        `).join('');
    }

    clearServiceGalleryPreview() {
        this.serviceFiles = [];
        this.updateServiceGalleryPreview();
    }

    removeFile(index) {
        this.selectedFiles.splice(index, 1);
        this.updateUploadPreview();
    }

    removeServiceFile(index) {
        this.serviceFiles.splice(index, 1);
        this.updateServiceGalleryPreview();
    }

    async uploadFiles() {
        if (this.selectedFiles.length === 0) {
            this.showNotification('لم يتم اختيار أي ملفات', 'error');
            return;
        }

        const formData = new FormData();
        this.selectedFiles.forEach(file => {
            formData.append('images', file);
        });

        try {
            this.showLoading('upload-modal');
            const response = await fetch('/api/media/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                this.showNotification('تم رفع الصور بنجاح', 'success');
                this.closeModal('upload-modal');
                this.loadMedia();
            } else {
                throw new Error('فشل في رفع الصور');
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء رفع الصور', 'error');
        } finally {
            this.hideLoading('upload-modal');
        }
    }

    // Service functions
    async handleServiceSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        const serviceId = data.service_id;

        try {
            this.showLoading('service-modal');
            
            // First, save the service
            const serviceData = {
                title: data.title,
                description: data.description,
                image: data.image
            };

            const endpoint = serviceId ? `/api/services/${serviceId}` : '/api/services';
            const method = serviceId ? 'PUT' : 'POST';

            const response = await fetch(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(serviceData)
            });

            if (!response.ok) {
                throw new Error('فشل في حفظ الخدمة');
            }

            const savedService = await response.json();

            // Then, upload gallery images if any
            if (this.serviceFiles && this.serviceFiles.length > 0) {
                const galleryFormData = new FormData();
                this.serviceFiles.forEach(file => {
                    galleryFormData.append('images', file);
                });

                await fetch(`/api/services/${savedService.id}/images`, {
                    method: 'POST',
                    body: galleryFormData
                });
            }

            this.showNotification(serviceId ? 'تم تحديث الخدمة بنجاح' : 'تم إضافة الخدمة بنجاح', 'success');
            this.closeModal('service-modal');
            this.loadServices();
            this.loadDashboardData();
        } catch (error) {
            this.showNotification('حدث خطأ أثناء حفظ الخدمة', 'error');
        } finally {
            this.hideLoading('service-modal');
        }
    }

    async editService(serviceId) {
        try {
            const service = await this.fetchAPI(`/api/services/${serviceId}`);
            const form = document.getElementById('service-form');
            
            form.querySelector('[name="service_id"]').value = service.id;
            form.querySelector('[name="title"]').value = service.title;
            form.querySelector('[name="description"]').value = service.description;
            form.querySelector('[name="image"]').value = service.image;

            this.openServiceModal(serviceId);
        } catch (error) {
            this.showNotification('فشل في تحميل بيانات الخدمة', 'error');
        }
    }

    async deleteService(serviceId) {
        if (await this.confirmAction('هل أنت متأكد من حذف هذه الخدمة؟')) {
            try {
                const response = await fetch(`/api/services/${serviceId}`, { method: 'DELETE' });
                
                if (response.ok) {
                    this.showNotification('تم حذف الخدمة بنجاح', 'success');
                    this.loadServices();
                    this.loadDashboardData();
                } else {
                    throw new Error('فشل في حذف الخدمة');
                }
            } catch (error) {
                this.showNotification('حدث خطأ أثناء حذف الخدمة', 'error');
            }
        }
    }

    async manageServiceGallery(serviceId) {
        this.currentGalleryType = 'service';
        this.currentGalleryId = serviceId;
        
        try {
            const service = await this.fetchAPI(`/api/services/${serviceId}`);
            const modal = document.getElementById('gallery-modal');
            const title = document.getElementById('gallery-modal-title');
            
            title.textContent = `معرض صور ${service.title}`;
            await this.loadGalleryImages(serviceId, 'service');
            this.openModal(modal);
        } catch (error) {
            this.showNotification('فشل في تحميل معرض الصور', 'error');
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

    // Search functions
    searchServices() {
        const query = document.getElementById('services-search').value;
        this.searchDebounce(query, 'services');
    }

    searchMedia() {
        const query = document.getElementById('media-search').value;
        this.searchDebounce(query, 'media');
    }

    filterServices(query) {
        const rows = document.querySelectorAll('#services-list .table-row');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            const matches = text.includes(query.toLowerCase());
            row.style.display = matches ? 'block' : 'none';
        });
    }

    filterMedia(query) {
        const items = document.querySelectorAll('#media-gallery .image-item');
        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            const matches = text.includes(query.toLowerCase());
            item.style.display = matches ? 'block' : 'none';
        });
    }

    // Utility functions
    showLoading(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            const loader = document.createElement('div');
            loader.className = 'loading-spinner';
            loader.id = `${containerId}-loader`;
            container.appendChild(loader);
        }
    }

    hideLoading(containerId) {
        const loader = document.getElementById(`${containerId}-loader`);
        if (loader) {
            loader.remove();
        }
    }

    async confirmAction(message) {
        return new Promise((resolve) => {
            const result = confirm(message);
            resolve(result);
        });
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA');
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    quickAdd() {
        // Quick add functionality
        const options = [
            { text: 'إضافة خدمة', action: () => this.openServiceModal() },
            { text: 'رفع صور', action: () => this.openUploadModal() },
            { text: 'إضافة مشروع', action: () => this.openProjectModal() }
        ];

        // Show quick menu (simplified implementation)
        this.openServiceModal();
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.dashboard = new AdvancedDashboard();
});

