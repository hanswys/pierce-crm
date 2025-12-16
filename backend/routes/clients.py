from flask import Blueprint, request, jsonify
from models import Client, init_db

clients_bp = Blueprint('clients', __name__)

_, Session = init_db()

@clients_bp.route('', methods=['GET'])
def get_clients():
    """Get all clients with optional search"""
    session = Session()
    try:
        search = request.args.get('search', '')
        query = session.query(Client)
        
        if search:
            search_term = f"%{search}%"
            query = query.filter(
                (Client.first_name.ilike(search_term)) |
                (Client.last_name.ilike(search_term)) |
                (Client.email.ilike(search_term)) |
                (Client.phone.ilike(search_term))
            )
        
        clients = query.order_by(Client.created_at.desc()).all()
        return jsonify([c.to_dict() for c in clients])
    finally:
        session.close()


@clients_bp.route('', methods=['POST'])
def create_client():
    """Create a new client"""
    session = Session()
    try:
        data = request.json
        client = Client(
            first_name=data.get('first_name'),
            last_name=data.get('last_name'),
            email=data.get('email'),
            phone=data.get('phone'),
            date_of_birth=data.get('date_of_birth'),
            address=data.get('address'),
            emergency_contact=data.get('emergency_contact'),
            emergency_phone=data.get('emergency_phone'),
            notes=data.get('notes')
        )
        session.add(client)
        session.commit()
        return jsonify(client.to_dict()), 201
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 400
    finally:
        session.close()


@clients_bp.route('/<int:client_id>', methods=['GET'])
def get_client(client_id):
    """Get a single client by ID"""
    session = Session()
    try:
        client = session.query(Client).filter(Client.id == client_id).first()
        if not client:
            return jsonify({'error': 'Client not found'}), 404
        return jsonify(client.to_dict())
    finally:
        session.close()


@clients_bp.route('/<int:client_id>', methods=['PUT'])
def update_client(client_id):
    """Update an existing client"""
    session = Session()
    try:
        client = session.query(Client).filter(Client.id == client_id).first()
        if not client:
            return jsonify({'error': 'Client not found'}), 404
        
        data = request.json
        for field in ['first_name', 'last_name', 'email', 'phone', 'date_of_birth', 
                      'address', 'emergency_contact', 'emergency_phone', 'notes']:
            if field in data:
                setattr(client, field, data[field])
        
        session.commit()
        return jsonify(client.to_dict())
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 400
    finally:
        session.close()


@clients_bp.route('/<int:client_id>', methods=['DELETE'])
def delete_client(client_id):
    """Delete a client"""
    session = Session()
    try:
        client = session.query(Client).filter(Client.id == client_id).first()
        if not client:
            return jsonify({'error': 'Client not found'}), 404
        
        session.delete(client)
        session.commit()
        return jsonify({'message': 'Client deleted successfully'})
    finally:
        session.close()


@clients_bp.route('/<int:client_id>/consent-forms', methods=['GET'])
def get_client_consent_forms(client_id):
    """Get all consent forms for a specific client"""
    session = Session()
    try:
        client = session.query(Client).filter(Client.id == client_id).first()
        if not client:
            return jsonify({'error': 'Client not found'}), 404
        return jsonify([f.to_dict() for f in client.consent_forms])
    finally:
        session.close()
