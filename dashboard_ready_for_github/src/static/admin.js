class AdminPanel {
    constructor() {
        this.currentSection = 'dashboard';
        this.selectedFiles = [];
        this.currentGalleryType = null;
        this.currentGalleryId = null;
        this.init();
    }

    init() {
        this.loadDashboardData();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Upload area events
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('file-input');

        if (uploadArea && fileInput) {
            uploadArea.addEventListener('click', () => fileInput.click());
            uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
            uploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
            uploadArea.addEventListener('drop', this.handleDrop.bind(this));
            fileInput.addEventListener('change', this.handleFileSelect.bind(this));
        }

        // Form submissions
        const serviceForm = document.getElementById('service-form');
        if (serviceForm) {
            serviceForm.addEventListener('submit', this.handleServiceSubmit.bind(this));
        }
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
            throw error;
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type} show`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.remove('show');
            notification.classList.add('hide');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.add('hidden');
        });

        // Remove active class from all sidebar items
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected section
        const section = document.getElementById(`${sectionName}-section`);
        if (section) {
            section.classList.remove('hidden');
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
            case 'dashboard':
                this.loadDashboardData();
                break;
        }
    }

    async loadDashboardData() {
        try {
            const stats = await this.fetchAPI('/api/dashboard/stats');
            const activity = await this.fetchAPI('/api/dashboard/activity');

            // Update stats
            document.getElementById('services-count').textContent = stats.services || 0;
            document.getElementById('projects-count').textContent = stats.projects || 0;
            document.getElementById('clients-count').textContent = stats.clients || 0;
            document.getElementById('quotes-count').textContent = stats.quotes || 0;

            // Update activity
            this.renderActivity(activity);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    renderActivity(activities) {
        const container = document.getElementById('recent-activity');
        if (!activities || activities.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد أنشطة حديثة</p>';
            return;
        }

        container.innerHTML = activities.map(activity => `
            <div class="flex items-center p-3 border-b last:border-b-0">
                <div class="flex-1">
                    <div class="font-medium">${activity.title}</div>
                    <div class="text-sm text-gray-500">${activity.description}</div>
                </div>
                <div class="text-xs text-gray-400">${this.formatDate(activity.timestamp)}</div>
            </div>
        `).join('');
    }

    async loadServices() {
        try {
            const services = await this.fetchAPI('/api/services');
            this.renderServices(services);
        } catch (error) {
            console.error('Error loading services:', error);
            this.showNotification('فشل في تحميل الخدمات', 'error');
        }
    }

    renderServices(services) {
        const tbody = document.getElementById('services-table');
        if (!services || services.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">لا توجد خدمات</td></tr>';
            return;
        }

        tbody.innerHTML = services.map(service => `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-4">
                    <img src="${service.image}" alt="${service.title}" class="w-16 h-16 object-cover rounded-lg">
                </td>
                <td class="p-4 font-medium">${service.title}</td>
                <td class="p-4 max-w-xs truncate">${service.description}</td>
                <td class="p-4">${this.formatDate(service.created_at)}</td>
                <td class="p-4">
                    <div class="flex gap-2">
                        <button onclick="admin.editService(${service.id})" class="neumorphic-button px-3 py-1 text-sm">تعديل</button>
                        <button onclick="admin.manageServiceGallery(${service.id})" class="neumorphic-button px-3 py-1 text-sm">معرض الصور</button>
                        <button onclick="admin.deleteService(${service.id})" class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    async loadMedia() {
        try {
            const media = await this.fetchAPI('/api/media');
            this.renderMedia(media);
        } catch (error) {
            console.error('Error loading media:', error);
            this.showNotification('فشل في تحميل الصور', 'error');
        }
    }

    renderMedia(media) {
        const grid = document.getElementById('media-grid');
        if (!media || media.length === 0) {
            grid.innerHTML = '<div class="col-span-full text-center py-8 text-gray-500">لا توجد صور</div>';
            return;
        }

        grid.innerHTML = media.map(item => `
            <div class="image-card">
                <img src="${item.url}" alt="${item.name}">
                <div class="p-4">
                    <div class="font-medium truncate">${item.name}</div>
                    <div class="text-sm text-gray-500">${this.formatFileSize(item.size)}</div>
                    <div class="flex gap-2 mt-2">
                        <button onclick="admin.copyImageUrl('${item.url}')" class="neumorphic-button px-3 py-1 text-sm flex-1">نسخ الرابط</button>
                        <button onclick="admin.deleteMedia(${item.id})" class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                    </div>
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
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');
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

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addFiles(files);
    }

    addFiles(files) {
        const validFiles = files.filter(file => {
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

        this.selectedFiles = [...this.selectedFiles, ...validFiles];
        this.updateUploadPreview();
    }

    updateUploadPreview() {
        const preview = document.getElementById('upload-preview');
        const uploadBtn = document.getElementById('upload-btn');

        if (this.selectedFiles.length === 0) {
            preview.classList.add('hidden');
            uploadBtn.classList.add('hidden');
            return;
        }

        preview.classList.remove('hidden');
        uploadBtn.classList.remove('hidden');

        preview.innerHTML = this.selectedFiles.map((file, index) => `
            <div class="image-card">
                <img src="${URL.createObjectURL(file)}" alt="${file.name}">
                <div class="p-4">
                    <div class="font-medium truncate">${file.name}</div>
                    <div class="text-sm text-gray-500">${this.formatFileSize(file.size)}</div>
                    <button onclick="admin.removeFile(${index})" class="neumorphic-button px-3 py-1 text-sm text-red-600 mt-2">إزالة</button>
                </div>
            </div>
        `).join('');
    }

    removeFile(index) {
        this.selectedFiles.splice(index, 1);
        this.updateUploadPreview();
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
        }
    }

    // Service functions
    async handleServiceSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        const serviceId = data.service_id;

        try {
            const endpoint = serviceId ? `/api/services/${serviceId}` : '/api/services';
            const method = serviceId ? 'PUT' : 'POST';

            const response = await fetch(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: data.title,
                    description: data.description,
                    image: data.image
                })
            });

            if (response.ok) {
                this.showNotification(serviceId ? 'تم تحديث الخدمة بنجاح' : 'تم إضافة الخدمة بنجاح', 'success');
                this.closeModal('service-modal');
                this.loadServices();
            } else {
                throw new Error('فشل في حفظ الخدمة');
            }
        } catch (error) {
            this.showNotification('حدث خطأ أثناء حفظ الخدمة', 'error');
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
        if (confirm('هل أنت متأكد من حذف هذه الخدمة؟')) {
            try {
                const response = await fetch(`/api/services/${serviceId}`, { method: 'DELETE' });
                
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

    async loadGalleryImages(id, type) {
        try {
            const images = await this.fetchAPI(`/api/${type}s/${id}/images`);
            this.renderGalleryImages(images);
        } catch (error) {
            console.error('Error loading gallery images:', error);
        }
    }

    renderGalleryImages(images) {
        const gallery = document.getElementById('gallery-grid');
        
        if (!images || images.length === 0) {
            gallery.innerHTML = '<div class="col-span-full text-center py-8 text-gray-500">لا توجد صور في المعرض</div>';
            return;
        }

        gallery.innerHTML = images.map(image => `
            <div class="image-card">
                <img src="${image.image_url}" alt="${image.caption || 'صورة'}">
                <div class="p-4">
                    <input type="text" value="${image.caption || ''}" 
                           onchange="admin.updateImageCaption(${image.id}, this.value)"
                           placeholder="إضافة وصف..." 
                           class="w-full p-2 neumorphic-inset bg-transparent text-sm mb-2">
                    <div class="flex gap-2">
                        <button onclick="admin.copyImageUrl('${image.image_url}')" 
                                class="neumorphic-button px-3 py-1 text-sm flex-1">نسخ الرابط</button>
                        <button onclick="admin.deleteGalleryImage(${image.id})" 
                                class="neumorphic-button px-3 py-1 text-sm text-red-600">حذف</button>
                    </div>
                </div>
            </div>
        `).join('');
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

    // Utility functions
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
}

// Initialize admin panel
const admin = new AdminPanel();

