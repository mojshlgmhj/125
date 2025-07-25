from flask import Blueprint, request, jsonify
from src.models.content import db, Service, Project, Client, Quote, Media, Settings, ServiceImage, ProjectImage
from datetime import datetime
import os

content_bp = Blueprint('content', __name__)

# Services endpoints
@content_bp.route('/services', methods=['GET'])
def get_services():
    services = Service.query.order_by(Service.created_at.desc()).all()
    return jsonify([service.to_dict() for service in services])

@content_bp.route('/services/<int:service_id>', methods=['GET'])
def get_service(service_id):
    service = Service.query.get_or_404(service_id)
    return jsonify(service.to_dict())

@content_bp.route('/services', methods=['POST'])
def create_service():
    data = request.get_json()
    
    service = Service(
        title=data['title'],
        description=data['description'],
        image=data['image']
    )
    
    db.session.add(service)
    db.session.commit()
    
    return jsonify(service.to_dict()), 201

@content_bp.route('/services/<int:service_id>', methods=['PUT'])
def update_service(service_id):
    service = Service.query.get_or_404(service_id)
    data = request.get_json()
    
    service.title = data['title']
    service.description = data['description']
    service.image = data['image']
    service.updated_at = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify(service.to_dict())

@content_bp.route('/services/<int:service_id>', methods=['DELETE'])
def delete_service(service_id):
    service = Service.query.get_or_404(service_id)
    db.session.delete(service)
    db.session.commit()
    
    return '', 204

# Projects endpoints
@content_bp.route('/projects', methods=['GET'])
def get_projects():
    projects = Project.query.order_by(Project.created_at.desc()).all()
    return jsonify([project.to_dict() for project in projects])

@content_bp.route('/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify(project.to_dict())

@content_bp.route('/projects', methods=['POST'])
def create_project():
    data = request.get_json()
    
    project = Project(
        title=data['title'],
        description=data['description'],
        location=data['location'],
        image=data['image']
    )
    
    db.session.add(project)
    db.session.commit()
    
    return jsonify(project.to_dict()), 201

@content_bp.route('/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.get_json()
    
    project.title = data['title']
    project.description = data['description']
    project.location = data['location']
    project.image = data['image']
    project.updated_at = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify(project.to_dict())

@content_bp.route('/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    project = Project.query.get_or_404(project_id)
    db.session.delete(project)
    db.session.commit()
    
    return '', 204

# Clients endpoints
@content_bp.route('/clients', methods=['GET'])
def get_clients():
    clients = Client.query.order_by(Client.created_at.desc()).all()
    return jsonify([client.to_dict() for client in clients])

@content_bp.route('/clients/<int:client_id>', methods=['GET'])
def get_client(client_id):
    client = Client.query.get_or_404(client_id)
    return jsonify(client.to_dict())

@content_bp.route('/clients', methods=['POST'])
def create_client():
    data = request.get_json()
    
    client = Client(
        name=data['name'],
        logo=data['logo'],
        website=data.get('website', '')
    )
    
    db.session.add(client)
    db.session.commit()
    
    return jsonify(client.to_dict()), 201

@content_bp.route('/clients/<int:client_id>', methods=['PUT'])
def update_client(client_id):
    client = Client.query.get_or_404(client_id)
    data = request.get_json()
    
    client.name = data['name']
    client.logo = data['logo']
    client.website = data.get('website', '')
    client.updated_at = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify(client.to_dict())

@content_bp.route('/clients/<int:client_id>', methods=['DELETE'])
def delete_client(client_id):
    client = Client.query.get_or_404(client_id)
    db.session.delete(client)
    db.session.commit()
    
    return '', 204

# Quotes endpoints
@content_bp.route('/quotes', methods=['GET'])
def get_quotes():
    quotes = Quote.query.order_by(Quote.timestamp.desc()).all()
    return jsonify([quote.to_dict() for quote in quotes])

@content_bp.route('/quotes/<int:quote_id>', methods=['GET'])
def get_quote(quote_id):
    quote = Quote.query.get_or_404(quote_id)
    return jsonify(quote.to_dict())

@content_bp.route('/quotes', methods=['POST'])
def create_quote():
    data = request.get_json()
    
    quote = Quote(
        name=data['name'],
        phone=data['phone'],
        details=data['details'],
        status='قيد المعالجة'
    )
    
    db.session.add(quote)
    db.session.commit()
    
    return jsonify(quote.to_dict()), 201

@content_bp.route('/quotes/<int:quote_id>', methods=['PUT'])
def update_quote(quote_id):
    quote = Quote.query.get_or_404(quote_id)
    data = request.get_json()
    
    if 'status' in data:
        quote.status = data['status']
    
    db.session.commit()
    
    return jsonify(quote.to_dict())

@content_bp.route('/quotes/<int:quote_id>', methods=['DELETE'])
def delete_quote(quote_id):
    quote = Quote.query.get_or_404(quote_id)
    db.session.delete(quote)
    db.session.commit()
    
    return '', 204

# Media endpoints
@content_bp.route('/media', methods=['GET'])
def get_media():
    media = Media.query.order_by(Media.created_at.desc()).all()
    return jsonify([item.to_dict() for item in media])

@content_bp.route('/media/<int:media_id>', methods=['DELETE'])
def delete_media(media_id):
    media = Media.query.get_or_404(media_id)
    db.session.delete(media)
    db.session.commit()
    
    return '', 204

@content_bp.route('/media/upload', methods=['POST'])
def upload_media():
    if 'images' not in request.files:
        return jsonify({'error': 'No images provided'}), 400
    
    files = request.files.getlist('images')
    uploaded_files = []
    
    import os
    import uuid
    from werkzeug.utils import secure_filename
    
    upload_folder = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'static', 'uploads')
    
    for file in files:
        if file.filename == '':
            continue
            
        if file and allowed_file(file.filename):
            # Generate unique filename
            filename = secure_filename(file.filename)
            name, ext = os.path.splitext(filename)
            unique_filename = f"{name}_{uuid.uuid4().hex[:8]}{ext}"
            
            # Save file
            file_path = os.path.join(upload_folder, unique_filename)
            file.save(file_path)
            
            # Get file size
            file_size = os.path.getsize(file_path)
            
            # Create media record
            media = Media(
                name=filename,
                url=f'/static/uploads/{unique_filename}',
                size=file_size,
                mime_type=file.content_type or 'image/jpeg'
            )
            
            db.session.add(media)
            uploaded_files.append(media)
    
    db.session.commit()
    
    return jsonify([item.to_dict() for item in uploaded_files]), 201

def allowed_file(filename):
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Dashboard stats endpoint
@content_bp.route('/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    stats = {
        'projects': Project.query.count(),
        'quotes': Quote.query.count(),
        'services': Service.query.count(),
        'clients': Client.query.count()
    }
    return jsonify(stats)

# Dashboard activity endpoint
@content_bp.route('/dashboard/activity', methods=['GET'])
def get_dashboard_activity():
    # Get recent activities from different models
    activities = []
    
    # Recent quotes
    recent_quotes = Quote.query.order_by(Quote.timestamp.desc()).limit(3).all()
    for quote in recent_quotes:
        activities.append({
            'title': f'طلب عرض سعر جديد من {quote.name}',
            'description': f'تم استلام طلب عرض سعر جديد',
            'timestamp': quote.timestamp.isoformat()
        })
    
    # Recent projects
    recent_projects = Project.query.order_by(Project.created_at.desc()).limit(2).all()
    for project in recent_projects:
        activities.append({
            'title': f'تم إضافة مشروع جديد: {project.title}',
            'description': f'مشروع في {project.location}',
            'timestamp': project.created_at.isoformat()
        })
    
    # Sort by timestamp
    activities.sort(key=lambda x: x['timestamp'], reverse=True)
    
    return jsonify(activities[:5])  # Return latest 5 activities

# Settings endpoints
@content_bp.route('/settings', methods=['GET'])
def get_settings():
    settings = Settings.query.all()
    return jsonify({setting.key: setting.value for setting in settings})

@content_bp.route('/settings', methods=['POST'])
def update_settings():
    data = request.get_json()
    
    for key, value in data.items():
        setting = Settings.query.filter_by(key=key).first()
        if setting:
            setting.value = value
            setting.updated_at = datetime.utcnow()
        else:
            setting = Settings(key=key, value=value)
            db.session.add(setting)
    
    db.session.commit()
    
    return jsonify({'message': 'Settings updated successfully'})



# Service Images endpoints
@content_bp.route('/services/<int:service_id>/images', methods=['GET'])
def get_service_images(service_id):
    service = Service.query.get_or_404(service_id)
    return jsonify([img.to_dict() for img in service.gallery_images])

@content_bp.route('/services/<int:service_id>/images', methods=['POST'])
def add_service_image(service_id):
    service = Service.query.get_or_404(service_id)
    data = request.get_json()
    
    service_image = ServiceImage(
        service_id=service_id,
        image_url=data['image_url'],
        caption=data.get('caption', '')
    )
    
    db.session.add(service_image)
    db.session.commit()
    
    return jsonify(service_image.to_dict()), 201

@content_bp.route('/services/<int:service_id>/images/<int:image_id>', methods=['DELETE'])
def delete_service_image(service_id, image_id):
    service_image = ServiceImage.query.filter_by(id=image_id, service_id=service_id).first_or_404()
    db.session.delete(service_image)
    db.session.commit()
    
    return '', 204

# Project Images endpoints
@content_bp.route('/projects/<int:project_id>/images', methods=['GET'])
def get_project_images(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify([img.to_dict() for img in project.gallery_images])

@content_bp.route('/projects/<int:project_id>/images', methods=['POST'])
def add_project_image(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.get_json()
    
    project_image = ProjectImage(
        project_id=project_id,
        image_url=data['image_url'],
        caption=data.get('caption', '')
    )
    
    db.session.add(project_image)
    db.session.commit()
    
    return jsonify(project_image.to_dict()), 201

@content_bp.route('/projects/<int:project_id>/images/<int:image_id>', methods=['DELETE'])
def delete_project_image(project_id, image_id):
    project_image = ProjectImage.query.filter_by(id=image_id, project_id=project_id).first_or_404()
    db.session.delete(project_image)
    db.session.commit()
    
    return '', 204

# Bulk upload for services and projects
@content_bp.route('/services/<int:service_id>/upload-images', methods=['POST'])
def upload_service_images(service_id):
    service = Service.query.get_or_404(service_id)
    
    if 'images' not in request.files:
        return jsonify({'error': 'No images provided'}), 400
    
    files = request.files.getlist('images')
    uploaded_images = []
    
    import uuid
    from werkzeug.utils import secure_filename
    
    upload_folder = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'static', 'uploads')
    
    for file in files:
        if file.filename == '' or not allowed_file(file.filename):
            continue
            
        # Generate unique filename
        filename = secure_filename(file.filename)
        name, ext = os.path.splitext(filename)
        unique_filename = f"{name}_{uuid.uuid4().hex[:8]}{ext}"
        
        # Save file
        file_path = os.path.join(upload_folder, unique_filename)
        file.save(file_path)
        
        # Create service image record
        service_image = ServiceImage(
            service_id=service_id,
            image_url=f'/static/uploads/{unique_filename}',
            caption=''
        )
        
        db.session.add(service_image)
        uploaded_images.append(service_image)
    
    db.session.commit()
    
    return jsonify([img.to_dict() for img in uploaded_images]), 201

@content_bp.route('/projects/<int:project_id>/upload-images', methods=['POST'])
def upload_project_images(project_id):
    project = Project.query.get_or_404(project_id)
    
    if 'images' not in request.files:
        return jsonify({'error': 'No images provided'}), 400
    
    files = request.files.getlist('images')
    uploaded_images = []
    
    import uuid
    from werkzeug.utils import secure_filename
    
    upload_folder = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'static', 'uploads')
    
    for file in files:
        if file.filename == '' or not allowed_file(file.filename):
            continue
            
        # Generate unique filename
        filename = secure_filename(file.filename)
        name, ext = os.path.splitext(filename)
        unique_filename = f"{name}_{uuid.uuid4().hex[:8]}{ext}"
        
        # Save file
        file_path = os.path.join(upload_folder, unique_filename)
        file.save(file_path)
        
        # Create project image record
        project_image = ProjectImage(
            project_id=project_id,
            image_url=f'/static/uploads/{unique_filename}',
            caption=''
        )
        
        db.session.add(project_image)
        uploaded_images.append(project_image)
    
    db.session.commit()
    
    return jsonify([img.to_dict() for img in uploaded_images]), 201

