import { useState, useEffect, useRef } from 'react'
import { Plus, Search, Edit2, Trash2, X, Package, Upload, Download, AlertTriangle } from 'lucide-react'
import * as XLSX from 'xlsx'

interface InventoryItem {
  id: number
  name: string
  category: string
  sku: string
  quantity: number
  min_quantity: number
  unit_price: number
  supplier: string
  notes: string
  last_updated: string
}

const emptyItem = {
  name: '',
  category: '',
  sku: '',
  quantity: 0,
  min_quantity: 5,
  unit_price: 0,
  supplier: '',
  notes: ''
}

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [showLowStock, setShowLowStock] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
  const [formData, setFormData] = useState(emptyItem)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  useEffect(() => {
    fetchItems()
    fetchCategories()
  }, [showLowStock, categoryFilter])
  
  const fetchItems = async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (categoryFilter) params.set('category', categoryFilter)
      if (showLowStock) params.set('low_stock', 'true')
      
      const response = await fetch(`/api/inventory?${params}`)
      if (response.ok) {
        const data = await response.json()
        setItems(data)
      }
    } catch (error) {
      console.error('Error fetching inventory:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/inventory/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
  }
  
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems()
    }, 300)
    return () => clearTimeout(timer)
  }, [search])
  
  const openAddModal = () => {
    setEditingItem(null)
    setFormData(emptyItem)
    setShowModal(true)
  }
  
  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      category: item.category || '',
      sku: item.sku || '',
      quantity: item.quantity,
      min_quantity: item.min_quantity,
      unit_price: item.unit_price,
      supplier: item.supplier || '',
      notes: item.notes || ''
    })
    setShowModal(true)
  }
  
  const closeModal = () => {
    setShowModal(false)
    setEditingItem(null)
    setFormData(emptyItem)
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    
    try {
      const url = editingItem 
        ? `/api/inventory/${editingItem.id}`
        : '/api/inventory'
      const method = editingItem ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        closeModal()
        fetchItems()
        fetchCategories()
      }
    } catch (error) {
      console.error('Error saving item:', error)
    } finally {
      setSaving(false)
    }
  }
  
  const deleteItem = async (id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return
    
    try {
      const response = await fetch(`/api/inventory/${id}`, { method: 'DELETE' })
      if (response.ok) {
        fetchItems()
      }
    } catch (error) {
      console.error('Error deleting item:', error)
    }
  }
  
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const response = await fetch('/api/inventory/import-excel', {
        method: 'POST',
        body: formData
      })
      
      if (response.ok) {
        const result = await response.json()
        alert(`Successfully imported ${result.count} items!`)
        fetchItems()
        fetchCategories()
      } else {
        const error = await response.json()
        alert(`Import failed: ${error.error}`)
      }
    } catch (error) {
      console.error('Error uploading file:', error)
      alert('Error uploading file')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }
  
  const exportToExcel = () => {
    const data = items.map(item => ({
      'Name': item.name,
      'Category': item.category,
      'SKU': item.sku,
      'Quantity': item.quantity,
      'Min Quantity': item.min_quantity,
      'Unit Price': item.unit_price,
      'Supplier': item.supplier,
      'Notes': item.notes
    }))
    
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory')
    XLSX.writeFile(wb, 'inventory_export.xlsx')
  }
  
  const lowStockCount = items.filter(item => item.quantity <= item.min_quantity).length
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    )
  }
  
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Inventory</h1>
        <p className="page-subtitle">Manage your piercing supplies and jewelry inventory</p>
      </div>
      
      {lowStockCount > 0 && !showLowStock && (
        <div 
          className="card mb-lg" 
          style={{ 
            borderColor: 'var(--color-warning)', 
            background: 'rgba(245, 158, 11, 0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-md)',
            padding: 'var(--spacing-lg)'
          }}
        >
          <AlertTriangle size={24} style={{ color: 'var(--color-warning)' }} />
          <div style={{ flex: 1 }}>
            <strong>{lowStockCount} item{lowStockCount > 1 ? 's' : ''} low on stock!</strong>
            <p className="text-sm text-muted">Click to view items below minimum quantity.</p>
          </div>
          <button className="btn btn-secondary" onClick={() => setShowLowStock(true)}>
            View Low Stock
          </button>
        </div>
      )}
      
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search inventory..."
              value={search}
              onChange={handleSearch}
            />
          </div>
          
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '150px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          {showLowStock && (
            <button className="btn btn-secondary btn-sm" onClick={() => setShowLowStock(false)}>
              Show All
            </button>
          )}
        </div>
        
        <div className="toolbar-right">
          <input
            type="file"
            ref={fileInputRef}
            accept=".xlsx,.xls"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <button 
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <Upload size={18} />
            {uploading ? 'Uploading...' : 'Import Excel'}
          </button>
          
          <button className="btn btn-secondary" onClick={exportToExcel}>
            <Download size={18} />
            Export Excel
          </button>
          
          <button className="btn btn-primary" onClick={openAddModal}>
            <Plus size={18} />
            Add Item
          </button>
        </div>
      </div>
      
      <div className="card">
        {items.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Supplier</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td>
                      {item.category && (
                        <span className="badge badge-info">{item.category}</span>
                      )}
                    </td>
                    <td className="text-muted">{item.sku || '-'}</td>
                    <td>
                      <span className={item.quantity <= item.min_quantity ? 'badge badge-warning' : ''}>
                        {item.quantity}
                        {item.quantity <= item.min_quantity && ' (Low)'}
                      </span>
                    </td>
                    <td>${item.unit_price.toFixed(2)}</td>
                    <td>{item.supplier || '-'}</td>
                    <td>
                      <div className="flex gap-sm">
                        <button 
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEditModal(item)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          className="btn btn-ghost btn-sm"
                          onClick={() => deleteItem(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <Package className="empty-state-icon" />
            <h3>No inventory items</h3>
            <p>Add items manually or import from an Excel file.</p>
            <div className="flex gap-md justify-center">
              <button 
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={18} />
                Import Excel
              </button>
              <button className="btn btn-primary" onClick={openAddModal}>
                <Plus size={18} />
                Add Item
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingItem ? 'Edit Item' : 'Add New Item'}
              </h2>
              <button className="modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Item Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      placeholder="e.g., Jewelry, Needles, Supplies"
                      list="category-suggestions"
                    />
                    <datalist id="category-suggestions">
                      {categories.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>
                  <div className="form-group">
                    <label className="form-label">SKU</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.sku}
                      onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Quantity</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min Quantity (for alerts)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.min_quantity}
                      onChange={(e) => setFormData({...formData, min_quantity: parseInt(e.target.value) || 5})}
                      min="0"
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Unit Price ($)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.unit_price}
                      onChange={(e) => setFormData({...formData, unit_price: parseFloat(e.target.value) || 0})}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Supplier</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.supplier}
                      onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-textarea"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : (editingItem ? 'Update Item' : 'Add Item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
