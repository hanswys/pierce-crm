import { useState, useEffect } from 'react'
import { Users, FileText, Package, AlertTriangle } from 'lucide-react'

interface DashboardStats {
  total_clients: number
  total_consent_forms: number
  total_inventory_items: number
  low_stock_alerts: number
  recent_consent_forms: Array<{
    id: number
    client_name: string
    piercing_type: string
    signed_at: string
  }>
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetchStats()
  }, [])
  
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/dashboard/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }
  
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
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here's what's happening at your studio.</p>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.total_clients || 0}</h3>
            <p>Total Clients</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon green">
            <FileText size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.total_consent_forms || 0}</h3>
            <p>Consent Forms</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon blue">
            <Package size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.total_inventory_items || 0}</h3>
            <p>Inventory Items</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon orange">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.low_stock_alerts || 0}</h3>
            <p>Low Stock Alerts</p>
          </div>
        </div>
      </div>
      
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Consent Forms</h2>
        </div>
        
        {stats?.recent_consent_forms && stats.recent_consent_forms.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Piercing Type</th>
                  <th>Signed At</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_consent_forms.map((form) => (
                  <tr key={form.id}>
                    <td>{form.client_name}</td>
                    <td>{form.piercing_type}</td>
                    <td>{new Date(form.signed_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <FileText className="empty-state-icon" />
            <h3>No consent forms yet</h3>
            <p>When clients sign consent forms, they'll appear here.</p>
          </div>
        )}
      </div>
    </div>
  )
}
