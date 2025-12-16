from flask import Blueprint, request, jsonify
from models import ConsentForm, Client, init_db

consent_bp = Blueprint('consent', __name__)

_, Session = init_db()

@consent_bp.route('', methods=['GET'])
def get_consent_forms():
    """Get all consent forms"""
    session = Session()
    try:
        forms = session.query(ConsentForm).order_by(ConsentForm.signed_at.desc()).all()
        return jsonify([f.to_dict() for f in forms])
    finally:
        session.close()


@consent_bp.route('', methods=['POST'])
def create_consent_form():
    """
    Create a new consent form.
    
    Expected JSON payload:
    {
        "client_id": 1,
        "service_type": "piercing",
        "form_content": {
            "piercing_type": "Ear Lobe",
            "piercing_location": "Left ear",
            "jewelry_type": "Stud",
            "jewelry_material": "Titanium",
            "has_allergies": "no",
            "allergies_details": "",
            "has_medical_conditions": "no",
            ...
        },
        "signature_data": "data:image/png;base64,...",
        "id_photo_url": "https://firebasestorage..."
    }
    """
    session = Session()
    try:
        data = request.json
        
        # Check if client exists
        client_id = data.get('client_id')
        if client_id:
            client = session.query(Client).filter(Client.id == client_id).first()
            if not client:
                return jsonify({'error': 'Client not found'}), 404
        
        form = ConsentForm(
            client_id=client_id,
            service_type=data.get('service_type', 'piercing'),
            form_content=data.get('form_content', {}),
            signature_data=data.get('signature_data'),
            id_photo_url=data.get('id_photo_url')
        )
        
        session.add(form)
        session.commit()
        return jsonify(form.to_dict()), 201
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 400
    finally:
        session.close()


@consent_bp.route('/<int:form_id>', methods=['GET'])
def get_consent_form(form_id):
    """Get a single consent form by ID"""
    session = Session()
    try:
        form = session.query(ConsentForm).filter(ConsentForm.id == form_id).first()
        if not form:
            return jsonify({'error': 'Consent form not found'}), 404
        return jsonify(form.to_dict())
    finally:
        session.close()


@consent_bp.route('/<int:form_id>', methods=['DELETE'])
def delete_consent_form(form_id):
    """Delete a consent form"""
    session = Session()
    try:
        form = session.query(ConsentForm).filter(ConsentForm.id == form_id).first()
        if not form:
            return jsonify({'error': 'Consent form not found'}), 404
        
        session.delete(form)
        session.commit()
        return jsonify({'message': 'Consent form deleted successfully'})
    finally:
        session.close()
