import { useState, useEffect } from 'react'
import { Plus, Search, Eye, Trash2, X, FileText, ChevronRight, ChevronLeft, Check, Image } from 'lucide-react'
import SignaturePad from '../components/SignaturePad'
import IDUpload from '../components/IDUpload'

interface Client {
  id: number
  first_name: string
  last_name: string
}

interface ConsentForm {
  id: number
  client_id: number
  client_name: string
  service_type: string
  form_content: {
    piercing_type?: string
    piercing_location?: string
    jewelry_type?: string
    jewelry_material?: string
    has_allergies?: string
    allergies_details?: string
    has_medical_conditions?: string
    medical_conditions_details?: string
    is_pregnant?: string
    taking_medications?: string
    medications_details?: string
    understands_risks?: string
    agrees_aftercare?: string
    is_18_or_has_guardian?: string
  }
  signature_data: string
  id_photo_url: string
  signed_at: string
}

const PIERCING_TYPES = [
  'Ear Lobe', 'Helix', 'Tragus', 'Conch', 'Industrial',
  'Nose', 'Septum', 'Nostril',
  'Lip', 'Labret', 'Monroe', 'Medusa',
  'Tongue', 'Eyebrow', 'Navel', 'Other'
]

const JEWELRY_MATERIALS = [
  'Surgical Steel', 'Titanium', 'Gold (14k)', 'Gold (18k)', 
  'Niobium', 'PTFE', 'Glass'
]

const initialFormData = {
  client_id: 0,
  service_type: 'piercing',
  form_content: {
    piercing_type: '',
    piercing_location: '',
    jewelry_type: '',
    jewelry_material: '',
    has_allergies: 'no',
    allergies_details: '',
    has_medical_conditions: 'no',
    medical_conditions_details: '',
    is_pregnant: 'no',
    taking_medications: 'no',
    medications_details: '',
    understands_risks: 'yes',
    agrees_aftercare: 'yes',
    is_18_or_has_guardian: 'yes',
  },
  signature_data: '',
  id_photo_url: ''
}

export default function ConsentForms() {
  const [forms, setForms] = useState<ConsentForm[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [viewingForm, setViewingForm] = useState<ConsentForm | null>(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState(initialFormData)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  
  const TOTAL_STEPS = 5
  
  useEffect(() => {
    fetchForms()
    fetchClients()
  }, [])
  
  const fetchForms = async () => {
    try {
      const response = await fetch('/api/consent-forms')
      if (response.ok) {
        const data = await response.json()
        setForms(data)
      }
    } catch (error) {
      console.error('Error fetching forms:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients')
      if (response.ok) {
        const data = await response.json()
        setClients(data)
      }
    } catch (error) {
      console.error('Error fetching clients:', error)
    }
  }
  
  const openNewForm = () => {
    setFormData(initialFormData)
    setCurrentStep(1)
    setShowModal(true)
  }
  
  const closeModal = () => {
    setShowModal(false)
    setCurrentStep(1)
    setFormData(initialFormData)
  }
  
  const viewForm = (form: ConsentForm) => {
    setViewingForm(form)
    setShowViewModal(true)
  }
  
  const deleteForm = async (id: number) => {
    if (!confirm('Are you sure you want to delete this consent form?')) return
    
    try {
      const response = await fetch(`/api/consent-forms/${id}`, { method: 'DELETE' })
      if (response.ok) {
        fetchForms()
      }
    } catch (error) {
      console.error('Error deleting form:', error)
    }
  }
  
  const handleSignatureSave = (signatureData: string) => {
    setFormData({ ...formData, signature_data: signatureData })
  }
  
  const handleIDUpload = (url: string) => {
    setFormData({ ...formData, id_photo_url: url })
  }
  
  const updateFormContent = (field: string, value: string) => {
    setFormData({
      ...formData,
      form_content: { ...formData.form_content, [field]: value }
    })
  }
  
  const handleSubmit = async () => {
    if (!formData.signature_data) {
      alert('Please provide a signature')
      return
    }
    
    setSaving(true)
    try {
      const response = await fetch('/api/consent-forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        closeModal()
        fetchForms()
      }
    } catch (error) {
      console.error('Error saving form:', error)
    } finally {
      setSaving(false)
    }
  }
  
  const filteredForms = forms.filter(form => 
    form.client_name?.toLowerCase().includes(search.toLowerCase()) ||
    form.form_content?.piercing_type?.toLowerCase().includes(search.toLowerCase())
  )
  
  const stepLabels = ['Client', 'Piercing', 'Health', 'ID Photo', 'Sign']
  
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
        <h1 className="page-title">Consent Forms</h1>
        <p className="page-subtitle">Digital consent forms for piercing procedures</p>
      </div>
      
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search forms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="toolbar-right">
          <button className="btn btn-primary" onClick={openNewForm}>
            <Plus size={18} />
            New Consent Form
          </button>
        </div>
      </div>
      
      <div className="card">
        {filteredForms.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Piercing Type</th>
                  <th>Jewelry</th>
                  <th>ID</th>
                  <th>Signed At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredForms.map((form) => (
                  <tr key={form.id}>
                    <td><strong>{form.client_name}</strong></td>
                    <td>{form.form_content?.piercing_type}</td>
                    <td>{form.form_content?.jewelry_material}</td>
                    <td>
                      {form.id_photo_url ? (
                        <span style={{ color: 'var(--color-success)' }}>✓ Uploaded</span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>{new Date(form.signed_at).toLocaleDateString()}</td>
                    <td>
                      <div className="flex gap-sm">
                        <button 
                          className="btn btn-ghost btn-sm"
                          onClick={() => viewForm(form)}
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className="btn btn-ghost btn-sm"
                          onClick={() => deleteForm(form.id)}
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
            <FileText className="empty-state-icon" />
            <h3>No consent forms yet</h3>
            <p>Create a new consent form for a client.</p>
            <button className="btn btn-primary" onClick={openNewForm}>
              <Plus size={18} />
              New Consent Form
            </button>
          </div>
        )}
      </div>
      
      {/* New Consent Form Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">New Consent Form</h2>
              <button className="modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            
            {/* Progress Steps */}
            <div className="form-steps" style={{ padding: '1rem' }}>
              {stepLabels.map((label, index) => {
                const step = index + 1
                return (
                  <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
                    <div className={`step ${currentStep === step ? 'active' : ''} ${currentStep > step ? 'completed' : ''}`}>
                      <div className="step-number">
                        {currentStep > step ? <Check size={16} /> : step}
                      </div>
                      <span className="step-label">{label}</span>
                    </div>
                    {index < TOTAL_STEPS - 1 && (
                      <div className={`step-connector ${currentStep > step ? 'completed' : ''}`} />
                    )}
                  </div>
                )
              })}
            </div>
            
            <div className="modal-body">
              {/* Step 1: Client Selection */}
              {currentStep === 1 && (
                <div>
                  <div className="form-group">
                    <label className="form-label">Select Client *</label>
                    <select
                      className="form-select"
                      value={formData.client_id}
                      onChange={(e) => setFormData({...formData, client_id: parseInt(e.target.value)})}
                      required
                    >
                      <option value={0}>-- Select a client --</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.first_name} {client.last_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {clients.length === 0 && (
                    <p className="text-muted text-sm">
                      No clients found. Please add a client first.
                    </p>
                  )}
                </div>
              )}
              
              {/* Step 2: Piercing Details */}
              {currentStep === 2 && (
                <div>
                  <div className="form-group">
                    <label className="form-label">Piercing Type *</label>
                    <select
                      className="form-select"
                      value={formData.form_content.piercing_type}
                      onChange={(e) => updateFormContent('piercing_type', e.target.value)}
                      required
                    >
                      <option value="">-- Select piercing type --</option>
                      {PIERCING_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Piercing Location</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.form_content.piercing_location}
                      onChange={(e) => updateFormContent('piercing_location', e.target.value)}
                      placeholder="e.g., Left ear, Right nostril"
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Jewelry Type</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.form_content.jewelry_type}
                        onChange={(e) => updateFormContent('jewelry_type', e.target.value)}
                        placeholder="e.g., Stud, Hoop, Barbell"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Jewelry Material *</label>
                      <select
                        className="form-select"
                        value={formData.form_content.jewelry_material}
                        onChange={(e) => updateFormContent('jewelry_material', e.target.value)}
                        required
                      >
                        <option value="">-- Select material --</option>
                        {JEWELRY_MATERIALS.map((material) => (
                          <option key={material} value={material}>{material}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Step 3: Health Information */}
              {currentStep === 3 && (
                <div>
                  <div className="form-group">
                    <label className="form-label">Do you have any allergies?</label>
                    <div className="form-radio-group">
                      <label className="form-radio">
                        <input
                          type="radio"
                          name="allergies"
                          checked={formData.form_content.has_allergies === 'no'}
                          onChange={() => {
                            updateFormContent('has_allergies', 'no')
                            updateFormContent('allergies_details', '')
                          }}
                        />
                        No
                      </label>
                      <label className="form-radio">
                        <input
                          type="radio"
                          name="allergies"
                          checked={formData.form_content.has_allergies === 'yes'}
                          onChange={() => updateFormContent('has_allergies', 'yes')}
                        />
                        Yes
                      </label>
                    </div>
                    {formData.form_content.has_allergies === 'yes' && (
                      <textarea
                        className="form-textarea mt-md"
                        value={formData.form_content.allergies_details}
                        onChange={(e) => updateFormContent('allergies_details', e.target.value)}
                        placeholder="Please describe your allergies..."
                      />
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Do you have any medical conditions?</label>
                    <div className="form-radio-group">
                      <label className="form-radio">
                        <input
                          type="radio"
                          name="medical"
                          checked={formData.form_content.has_medical_conditions === 'no'}
                          onChange={() => {
                            updateFormContent('has_medical_conditions', 'no')
                            updateFormContent('medical_conditions_details', '')
                          }}
                        />
                        No
                      </label>
                      <label className="form-radio">
                        <input
                          type="radio"
                          name="medical"
                          checked={formData.form_content.has_medical_conditions === 'yes'}
                          onChange={() => updateFormContent('has_medical_conditions', 'yes')}
                        />
                        Yes
                      </label>
                    </div>
                    {formData.form_content.has_medical_conditions === 'yes' && (
                      <textarea
                        className="form-textarea mt-md"
                        value={formData.form_content.medical_conditions_details}
                        onChange={(e) => updateFormContent('medical_conditions_details', e.target.value)}
                        placeholder="Please describe your medical conditions..."
                      />
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Are you currently taking any medications?</label>
                    <div className="form-radio-group">
                      <label className="form-radio">
                        <input
                          type="radio"
                          name="medications"
                          checked={formData.form_content.taking_medications === 'no'}
                          onChange={() => {
                            updateFormContent('taking_medications', 'no')
                            updateFormContent('medications_details', '')
                          }}
                        />
                        No
                      </label>
                      <label className="form-radio">
                        <input
                          type="radio"
                          name="medications"
                          checked={formData.form_content.taking_medications === 'yes'}
                          onChange={() => updateFormContent('taking_medications', 'yes')}
                        />
                        Yes
                      </label>
                    </div>
                    {formData.form_content.taking_medications === 'yes' && (
                      <textarea
                        className="form-textarea mt-md"
                        value={formData.form_content.medications_details}
                        onChange={(e) => updateFormContent('medications_details', e.target.value)}
                        placeholder="Please list your medications..."
                      />
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Are you pregnant or possibly pregnant?</label>
                    <div className="form-radio-group">
                      <label className="form-radio">
                        <input
                          type="radio"
                          name="pregnant"
                          checked={formData.form_content.is_pregnant === 'no'}
                          onChange={() => updateFormContent('is_pregnant', 'no')}
                        />
                        No
                      </label>
                      <label className="form-radio">
                        <input
                          type="radio"
                          name="pregnant"
                          checked={formData.form_content.is_pregnant === 'yes'}
                          onChange={() => updateFormContent('is_pregnant', 'yes')}
                        />
                        Yes
                      </label>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Step 4: ID Photo Upload */}
              {currentStep === 4 && (
                <div>
                  <div className="form-group">
                    <label className="form-label">Government-Issued ID</label>
                    <p className="text-muted text-sm mb-lg">
                      Please upload a photo of a valid government-issued ID (driver's license, state ID, or passport).
                    </p>
                    <IDUpload 
                      onUploadComplete={handleIDUpload}
                      initialUrl={formData.id_photo_url}
                    />
                  </div>
                </div>
              )}
              
              {/* Step 5: Signature & Consent */}
              {currentStep === 5 && (
                <div>
                  <div className="form-group">
                    <label className="form-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.form_content.understands_risks === 'yes'}
                        onChange={(e) => updateFormContent('understands_risks', e.target.checked ? 'yes' : 'no')}
                      />
                      I understand the risks associated with body piercing, including but not limited to infection, scarring, and allergic reactions.
                    </label>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.form_content.agrees_aftercare === 'yes'}
                        onChange={(e) => updateFormContent('agrees_aftercare', e.target.checked ? 'yes' : 'no')}
                      />
                      I agree to follow all aftercare instructions provided by the studio.
                    </label>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.form_content.is_18_or_has_guardian === 'yes'}
                        onChange={(e) => updateFormContent('is_18_or_has_guardian', e.target.checked ? 'yes' : 'no')}
                      />
                      I am 18 years of age or older, or I have a parent/guardian present.
                    </label>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Signature *</label>
                    <SignaturePad onSave={handleSignatureSave} />
                    {formData.signature_data && (
                      <p className="text-sm text-muted mt-md" style={{ color: 'var(--color-success)' }}>
                        ✓ Signature saved
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              {currentStep > 1 && (
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setCurrentStep(currentStep - 1)}
                >
                  <ChevronLeft size={18} />
                  Back
                </button>
              )}
              
              <div style={{ flex: 1 }} />
              
              {currentStep < TOTAL_STEPS ? (
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={
                    (currentStep === 1 && !formData.client_id) ||
                    (currentStep === 2 && (!formData.form_content.piercing_type || !formData.form_content.jewelry_material))
                  }
                >
                  Next
                  <ChevronRight size={18} />
                </button>
              ) : (
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={handleSubmit}
                  disabled={saving || !formData.signature_data}
                >
                  {saving ? 'Submitting...' : 'Submit Consent Form'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* View Form Modal */}
      {showViewModal && viewingForm && (
        <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Consent Form Details</h2>
              <button className="modal-close" onClick={() => setShowViewModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-row mb-lg">
                <div>
                  <p className="text-muted text-sm">Client</p>
                  <p className="font-medium">{viewingForm.client_name}</p>
                </div>
                <div>
                  <p className="text-muted text-sm">Signed At</p>
                  <p className="font-medium">{new Date(viewingForm.signed_at).toLocaleString()}</p>
                </div>
              </div>
              
              <div className="form-row mb-lg">
                <div>
                  <p className="text-muted text-sm">Piercing Type</p>
                  <p className="font-medium">{viewingForm.form_content?.piercing_type}</p>
                </div>
                <div>
                  <p className="text-muted text-sm">Location</p>
                  <p className="font-medium">{viewingForm.form_content?.piercing_location || '-'}</p>
                </div>
              </div>
              
              <div className="form-row mb-lg">
                <div>
                  <p className="text-muted text-sm">Jewelry Type</p>
                  <p className="font-medium">{viewingForm.form_content?.jewelry_type || '-'}</p>
                </div>
                <div>
                  <p className="text-muted text-sm">Jewelry Material</p>
                  <p className="font-medium">{viewingForm.form_content?.jewelry_material}</p>
                </div>
              </div>
              
              <div className="mb-lg">
                <p className="text-muted text-sm mb-sm">Health Information</p>
                <ul style={{ paddingLeft: '1.5rem' }}>
                  <li>Allergies: {viewingForm.form_content?.has_allergies === 'yes' ? viewingForm.form_content?.allergies_details : 'None'}</li>
                  <li>Medical Conditions: {viewingForm.form_content?.has_medical_conditions === 'yes' ? viewingForm.form_content?.medical_conditions_details : 'None'}</li>
                  <li>Medications: {viewingForm.form_content?.taking_medications === 'yes' ? viewingForm.form_content?.medications_details : 'None'}</li>
                  <li>Pregnant: {viewingForm.form_content?.is_pregnant === 'yes' ? 'Yes' : 'No'}</li>
                </ul>
              </div>
              
              {viewingForm.id_photo_url && (
                <div className="mb-lg">
                  <p className="text-muted text-sm mb-sm">Government ID</p>
                  <div style={{ 
                    background: 'var(--color-bg-secondary)', 
                    padding: '1rem', 
                    borderRadius: 'var(--radius-md)',
                    display: 'inline-block'
                  }}>
                    <img 
                      src={viewingForm.id_photo_url} 
                      alt="Government ID" 
                      style={{ maxWidth: '300px', height: 'auto', borderRadius: 'var(--radius-sm)' }}
                    />
                  </div>
                </div>
              )}
              
              {viewingForm.signature_data && (
                <div>
                  <p className="text-muted text-sm mb-sm">Signature</p>
                  <div style={{ 
                    background: 'white', 
                    padding: '1rem', 
                    borderRadius: 'var(--radius-md)',
                    display: 'inline-block'
                  }}>
                    <img 
                      src={viewingForm.signature_data} 
                      alt="Client Signature" 
                      style={{ maxWidth: '300px', height: 'auto' }}
                    />
                  </div>
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowViewModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
