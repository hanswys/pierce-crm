from flask import Flask, jsonify
from flask_cors import CORS
from models import init_db

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174'])

# Initialize database
init_db()

# Import and register blueprints
from routes.clients import clients_bp
from routes.consent import consent_bp
from routes.inventory import inventory_bp

app.register_blueprint(clients_bp, url_prefix='/api/clients')
app.register_blueprint(consent_bp, url_prefix='/api/consent-forms')
app.register_blueprint(inventory_bp, url_prefix='/api/inventory')


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'Pierce CRM API is running'})


@app.route('/api/dashboard/stats', methods=['GET'])
def dashboard_stats():
    """Get dashboard statistics"""
    from models import Client, ConsentForm, InventoryItem
    _, Session = init_db()
    session = Session()
    
    try:
        total_clients = session.query(Client).count()
        total_consent_forms = session.query(ConsentForm).count()
        total_inventory = session.query(InventoryItem).count()
        low_stock = session.query(InventoryItem).filter(
            InventoryItem.quantity <= InventoryItem.min_quantity
        ).count()
        
        # Recent consent forms
        recent_forms = session.query(ConsentForm).order_by(
            ConsentForm.signed_at.desc()
        ).limit(5).all()
        
        return jsonify({
            'total_clients': total_clients,
            'total_consent_forms': total_consent_forms,
            'total_inventory_items': total_inventory,
            'low_stock_alerts': low_stock,
            'recent_consent_forms': [f.to_dict() for f in recent_forms]
        })
    finally:
        session.close()


if __name__ == '__main__':
    print("🔥 Starting Pierce CRM Backend...")
    print("📍 API running at http://localhost:5000")
    print("📝 Endpoints:")
    print("   - GET  /api/health")
    print("   - GET  /api/dashboard/stats")
    print("   - CRUD /api/clients")
    print("   - CRUD /api/consent-forms")
    print("   - CRUD /api/inventory")
    print("   - POST /api/inventory/import-excel")
    print("   - GET  /api/inventory/export-excel")
    app.run(debug=True, port=5000)
