import os
import sys
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory, redirect, request, session, jsonify
from flask_cors import CORS
from src.models.user import db
from src.models.content import Service, Project, Client, Quote, Media, Settings, ServiceImage, ProjectImage
from src.routes.user import user_bp
from src.routes.content import content_bp
app = Flask(__name__, static_folder='static')
app.secret_key = 'mO..012812_secret_key_for_dashboard'  # Secret key for sessions
CORS(app)

app.register_blueprint(user_bp, url_prefix='/api')
app.register_blueprint(content_bp, url_prefix='/api')

# uncomment if you need to use database
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)
with app.app_context():
    db.create_all()
    
    # Initialize with sample data if tables are empty
    if Service.query.count() == 0:
        sample_services = [
            Service(
                title="مقاولات عامة",
                description="تنفيذ كافة أعمال البناء والتشييد للمشاريع السكنية والتجارية.",
                image="https://images.pexels.com/photos/224924/pexels-photo-224924.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
            ),
            Service(
                title="التشطيبات والديكور",
                description="نقدم خدمات تشطيبات داخلية وخارجية فاخرة وحلول ديكور عصرية.",
                image="https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
            ),
            Service(
                title="الترميم والتجديد",
                description="إعادة تأهيل وتجديد المباني القديمة لتعود لها الحياة من جديد.",
                image="https://images.pexels.com/photos/276554/pexels-photo-276554.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
            )
        ]
        
        for service in sample_services:
            db.session.add(service)
    
    if Project.query.count() == 0:
        sample_projects = [
            Project(
                title="فيلا سكنية - الرياض",
                description="تصميم عصري وتشطيبات فاخرة.",
                location="الرياض",
                image="https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
            ),
            Project(
                title="مبنى تجاري - جدة",
                description="تشييد مبنى تجاري بواجهات زجاجية.",
                location="جدة",
                image="https://images.pexels.com/photos/2098624/pexels-photo-2098624.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
            ),
            Project(
                title="ترميم فندق - الدمام",
                description="إعادة تأهيل وتجديد لرفع الفخامة.",
                location="الدمام",
                image="https://images.pexels.com/photos/157811/pexels-photo-157811.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
            )
        ]
        
        for project in sample_projects:
            db.session.add(project)
    
    if Client.query.count() == 0:
        sample_clients = [
            Client(
                name="أمازون",
                logo="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/2560px-Amazon_logo.svg.png",
                website="https://amazon.com"
            ),
            Client(
                name="جوجل",
                logo="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/2560px-Google_2015_logo.svg.png",
                website="https://google.com"
            ),
            Client(
                name="مايكروسوفت",
                logo="https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Microsoft_logo.svg/2560px-Microsoft_logo.svg.png",
                website="https://microsoft.com"
            ),
            Client(
                name="IBM",
                logo="https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/IBM_logo.svg/2560px-IBM_logo.svg.png",
                website="https://ibm.com"
            ),
            Client(
                name="سامسونج",
                logo="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Samsung_Logo.svg/2560px-Samsung_Logo.svg.png",
                website="https://samsung.com"
            )
        ]
        
        for client in sample_clients:
            db.session.add(client)
    
    db.session.commit()

@app.route('/admin-login')
def admin_login():
    return send_from_directory(app.static_folder, 'login.html')

@app.route('/admin-authenticate', methods=['POST'])
def admin_authenticate():
    data = request.get_json()
    password = data.get('password')
    
    if password == 'mO..012812':
        session['admin_logged_in'] = True
        return jsonify({'success': True, 'message': 'تم تسجيل الدخول بنجاح'})
    else:
        return jsonify({'success': False, 'message': 'كلمة المرور غير صحيحة'}), 401

@app.route('/admin-logout')
def admin_logout():
    session.pop('admin_logged_in', None)
    return redirect('/admin-login')

@app.route('/admin-dashboard')
def admin_dashboard():
    if 'admin_logged_in' not in session:
        return redirect('/admin-login')
    return send_from_directory('static', 'simple-dashboard.html')

@app.route('/dashboard')
def dashboard():
    # Redirect old dashboard to login
    return redirect('/admin-login')

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if static_folder_path is None:
            return "Static folder not configured", 404

    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            return "index.html not found", 404


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
