from flask import Blueprint, request, jsonify, send_file
from models import InventoryItem, init_db
import pandas as pd
from io import BytesIO
import os

inventory_bp = Blueprint('inventory', __name__)

_, Session = init_db()

@inventory_bp.route('', methods=['GET'])
def get_inventory():
    """Get all inventory items"""
    session = Session()
    try:
        search = request.args.get('search', '')
        category = request.args.get('category', '')
        low_stock = request.args.get('low_stock', 'false') == 'true'
        
        query = session.query(InventoryItem)
        
        if search:
            search_term = f"%{search}%"
            query = query.filter(
                (InventoryItem.name.ilike(search_term)) |
                (InventoryItem.sku.ilike(search_term)) |
                (InventoryItem.supplier.ilike(search_term))
            )
        
        if category:
            query = query.filter(InventoryItem.category == category)
        
        if low_stock:
            query = query.filter(InventoryItem.quantity <= InventoryItem.min_quantity)
        
        items = query.order_by(InventoryItem.name).all()
        return jsonify([i.to_dict() for i in items])
    finally:
        session.close()


@inventory_bp.route('', methods=['POST'])
def create_inventory_item():
    """Create a new inventory item"""
    session = Session()
    try:
        data = request.json
        item = InventoryItem(
            name=data.get('name'),
            category=data.get('category'),
            sku=data.get('sku'),
            quantity=data.get('quantity', 0),
            min_quantity=data.get('min_quantity', 5),
            unit_price=data.get('unit_price', 0.0),
            supplier=data.get('supplier'),
            notes=data.get('notes')
        )
        session.add(item)
        session.commit()
        return jsonify(item.to_dict()), 201
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 400
    finally:
        session.close()


@inventory_bp.route('/<int:item_id>', methods=['PUT'])
def update_inventory_item(item_id):
    """Update an inventory item"""
    session = Session()
    try:
        item = session.query(InventoryItem).filter(InventoryItem.id == item_id).first()
        if not item:
            return jsonify({'error': 'Item not found'}), 404
        
        data = request.json
        for field in ['name', 'category', 'sku', 'quantity', 'min_quantity', 
                      'unit_price', 'supplier', 'notes']:
            if field in data:
                setattr(item, field, data[field])
        
        session.commit()
        return jsonify(item.to_dict())
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 400
    finally:
        session.close()


@inventory_bp.route('/<int:item_id>', methods=['DELETE'])
def delete_inventory_item(item_id):
    """Delete an inventory item"""
    session = Session()
    try:
        item = session.query(InventoryItem).filter(InventoryItem.id == item_id).first()
        if not item:
            return jsonify({'error': 'Item not found'}), 404
        
        session.delete(item)
        session.commit()
        return jsonify({'message': 'Item deleted successfully'})
    finally:
        session.close()


@inventory_bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all unique categories"""
    session = Session()
    try:
        categories = session.query(InventoryItem.category).distinct().all()
        return jsonify([c[0] for c in categories if c[0]])
    finally:
        session.close()


@inventory_bp.route('/import-excel', methods=['POST'])
def import_from_excel():
    """Import inventory from Excel file"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if not file.filename.endswith(('.xlsx', '.xls')):
        return jsonify({'error': 'Invalid file format. Please upload an Excel file.'}), 400
    
    session = Session()
    try:
        df = pd.read_excel(file)
        
        # Map common column names
        column_mapping = {
            'Name': 'name',
            'Item': 'name',
            'Product': 'name',
            'Category': 'category',
            'Type': 'category',
            'SKU': 'sku',
            'Item Code': 'sku',
            'Quantity': 'quantity',
            'Qty': 'quantity',
            'Stock': 'quantity',
            'Price': 'unit_price',
            'Unit Price': 'unit_price',
            'Cost': 'unit_price',
            'Supplier': 'supplier',
            'Vendor': 'supplier',
            'Notes': 'notes',
            'Description': 'notes',
            'Min Quantity': 'min_quantity',
            'Reorder Level': 'min_quantity'
        }
        
        df.columns = [column_mapping.get(col, col.lower().replace(' ', '_')) for col in df.columns]
        
        imported_count = 0
        for _, row in df.iterrows():
            if 'name' not in row or pd.isna(row['name']):
                continue
            
            item = InventoryItem(
                name=str(row.get('name', '')),
                category=str(row.get('category', '')) if not pd.isna(row.get('category')) else None,
                sku=str(row.get('sku', '')) if not pd.isna(row.get('sku')) else None,
                quantity=int(row.get('quantity', 0)) if not pd.isna(row.get('quantity')) else 0,
                min_quantity=int(row.get('min_quantity', 5)) if not pd.isna(row.get('min_quantity')) else 5,
                unit_price=float(row.get('unit_price', 0)) if not pd.isna(row.get('unit_price')) else 0.0,
                supplier=str(row.get('supplier', '')) if not pd.isna(row.get('supplier')) else None,
                notes=str(row.get('notes', '')) if not pd.isna(row.get('notes')) else None
            )
            session.add(item)
            imported_count += 1
        
        session.commit()
        return jsonify({
            'message': f'Successfully imported {imported_count} items',
            'count': imported_count
        })
    except Exception as e:
        session.rollback()
        return jsonify({'error': f'Error importing file: {str(e)}'}), 400
    finally:
        session.close()


@inventory_bp.route('/export-excel', methods=['GET'])
def export_to_excel():
    """Export inventory to Excel file"""
    session = Session()
    try:
        items = session.query(InventoryItem).order_by(InventoryItem.name).all()
        
        data = [{
            'Name': item.name,
            'Category': item.category,
            'SKU': item.sku,
            'Quantity': item.quantity,
            'Min Quantity': item.min_quantity,
            'Unit Price': item.unit_price,
            'Supplier': item.supplier,
            'Notes': item.notes,
            'Last Updated': item.last_updated.strftime('%Y-%m-%d %H:%M') if item.last_updated else ''
        } for item in items]
        
        df = pd.DataFrame(data)
        
        output = BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Inventory')
        output.seek(0)
        
        return send_file(
            output,
            mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            as_attachment=True,
            download_name='inventory_export.xlsx'
        )
    finally:
        session.close()


@inventory_bp.route('/stats', methods=['GET'])
def get_inventory_stats():
    """Get inventory statistics"""
    session = Session()
    try:
        total_items = session.query(InventoryItem).count()
        low_stock_items = session.query(InventoryItem).filter(
            InventoryItem.quantity <= InventoryItem.min_quantity
        ).count()
        total_value = sum([
            (item.quantity * item.unit_price) 
            for item in session.query(InventoryItem).all()
        ])
        
        return jsonify({
            'total_items': total_items,
            'low_stock_items': low_stock_items,
            'total_value': round(total_value, 2)
        })
    finally:
        session.close()
