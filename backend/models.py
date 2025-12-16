from datetime import datetime
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Float, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship

Base = declarative_base()

class Client(Base):
    __tablename__ = 'clients'
    
    id = Column(Integer, primary_key=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True)
    phone = Column(String(20))
    date_of_birth = Column(String(10))  # YYYY-MM-DD format
    address = Column(Text)
    emergency_contact = Column(String(200))
    emergency_phone = Column(String(20))
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    consent_forms = relationship("ConsentForm", back_populates="client", cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'email': self.email,
            'phone': self.phone,
            'date_of_birth': self.date_of_birth,
            'address': self.address,
            'emergency_contact': self.emergency_contact,
            'emergency_phone': self.emergency_phone,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class ConsentForm(Base):
    __tablename__ = 'consent_forms'
    
    id = Column(Integer, primary_key=True)
    client_id = Column(Integer, ForeignKey('clients.id'), nullable=False)
    
    # Piercing details
    piercing_type = Column(String(100), nullable=False)
    piercing_location = Column(String(100))
    jewelry_type = Column(String(100))
    jewelry_material = Column(String(100))
    
    # Health information
    has_allergies = Column(String(10), default='no')
    allergies_details = Column(Text)
    has_medical_conditions = Column(String(10), default='no')
    medical_conditions_details = Column(Text)
    is_pregnant = Column(String(10), default='no')
    taking_medications = Column(String(10), default='no')
    medications_details = Column(Text)
    
    # Consent acknowledgments
    understands_risks = Column(String(10), default='yes')
    agrees_aftercare = Column(String(10), default='yes')
    is_18_or_has_guardian = Column(String(10), default='yes')
    
    # Signature
    signature_data = Column(Text)  # Base64 encoded signature image
    
    # Timestamps
    signed_at = Column(DateTime, default=datetime.utcnow)
    
    client = relationship("Client", back_populates="consent_forms")
    
    def to_dict(self):
        return {
            'id': self.id,
            'client_id': self.client_id,
            'client_name': f"{self.client.first_name} {self.client.last_name}" if self.client else None,
            'piercing_type': self.piercing_type,
            'piercing_location': self.piercing_location,
            'jewelry_type': self.jewelry_type,
            'jewelry_material': self.jewelry_material,
            'has_allergies': self.has_allergies,
            'allergies_details': self.allergies_details,
            'has_medical_conditions': self.has_medical_conditions,
            'medical_conditions_details': self.medical_conditions_details,
            'is_pregnant': self.is_pregnant,
            'taking_medications': self.taking_medications,
            'medications_details': self.medications_details,
            'understands_risks': self.understands_risks,
            'agrees_aftercare': self.agrees_aftercare,
            'is_18_or_has_guardian': self.is_18_or_has_guardian,
            'signature_data': self.signature_data,
            'signed_at': self.signed_at.isoformat() if self.signed_at else None
        }


class InventoryItem(Base):
    __tablename__ = 'inventory'
    
    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False)
    category = Column(String(100))
    sku = Column(String(50))
    quantity = Column(Integer, default=0)
    min_quantity = Column(Integer, default=5)  # For low stock alerts
    unit_price = Column(Float, default=0.0)
    supplier = Column(String(200))
    notes = Column(Text)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'sku': self.sku,
            'quantity': self.quantity,
            'min_quantity': self.min_quantity,
            'unit_price': self.unit_price,
            'supplier': self.supplier,
            'notes': self.notes,
            'last_updated': self.last_updated.isoformat() if self.last_updated else None
        }


# Database initialization
def init_db(db_path='sqlite:///database.db'):
    engine = create_engine(db_path)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    return engine, Session
