import { useState, useEffect } from 'react'
import { format, formatDistanceToNow, isToday } from 'date-fns'
import { Baby, Milk, Moon, Droplets, Plus, Clock } from 'lucide-react'

const STORAGE_KEY = 'baby-tracker-data'

function App() {
  const [activeTab, setActiveTab] = useState('all')
  const [entries, setEntries] = useState([])
  const [showModal, setShowModal] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      setEntries(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  const addEntry = (entry) => {
    const newEntry = {
      ...entry,
      id: Date.now(),
      timestamp: new Date().toISOString(),
    }
    setEntries([newEntry, ...entries])
    setShowModal(null)
  }

  const filteredEntries = entries.filter(entry => {
    if (activeTab === 'all') return true
    return entry.type === activeTab
  })

  const todayStats = {
    bottles: entries.filter(e => e.type === 'bottle' && isToday(new Date(e.timestamp))).length,
    sleepHours: entries
      .filter(e => e.type === 'sleep' && isToday(new Date(e.timestamp)))
      .reduce((acc, e) => acc + (e.duration || 0), 0),
    diapers: entries.filter(e => e.type === 'diaper' && isToday(new Date(e.timestamp))).length,
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Baby Tracker</h1>
        <p>Track bottles, sleep & changes</p>
      </header>

      <div className="stats">
        <div className="stat">
          <div className="stat-value">{todayStats.bottles}</div>
          <div className="stat-label">Bottles today</div>
        </div>
        <div className="stat">
          <div className="stat-value">{todayStats.sleepHours}h</div>
          <div className="stat-label">Sleep today</div>
        </div>
        <div className="stat">
          <div className="stat-value">{todayStats.diapers}</div>
          <div className="stat-label">Diapers today</div>
        </div>
      </div>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <Clock />
          All
        </button>
        <button 
          className={`tab ${activeTab === 'bottle' ? 'active' : ''}`}
          onClick={() => setActiveTab('bottle')}
        >
          <Milk />
          Bottle
        </button>
        <button 
          className={`tab ${activeTab === 'sleep' ? 'active' : ''}`}
          onClick={() => setActiveTab('sleep')}
        >
          <Moon />
          Sleep
        </button>
        <button 
          className={`tab ${activeTab === 'diaper' ? 'active' : ''}`}
          onClick={() => setActiveTab('diaper')}
        >
          <Droplets />
          Diaper
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Quick Add</h2>
        </div>
        <div className="quick-add">
          <button className="quick-btn" onClick={() => setShowModal('bottle')}>
            <Milk size={20} />
            <div>Bottle</div>
          </button>
          <button className="quick-btn" onClick={() => setShowModal('sleep')}>
            <Moon size={20} />
            <div>Sleep</div>
          </button>
          <button className="quick-btn" onClick={() => setShowModal('diaper')}>
            <Droplets size={20} />
            <div>Diaper</div>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="history">
          <div className="history-title">Recent Activity</div>
          {filteredEntries.length === 0 ? (
            <div className="empty-state">
              <Baby />
              <p>No entries yet. Start tracking!</p>
            </div>
          ) : (
            filteredEntries.slice(0, 10).map(entry => (
              <HistoryItem key={entry.id} entry={entry} />
            ))
          )}
        </div>
      </div>

      {showModal && (
        <Modal 
          type={showModal} 
          onClose={() => setShowModal(null)} 
          onSave={addEntry}
        />
      )}
    </div>
  )
}

function HistoryItem({ entry }) {
  const icons = {
    bottle: <Milk />,
    sleep: <Moon />,
    diaper: <Droplets />,
  }

  const descriptions = {
    bottle: `${entry.amount || 0}ml bottle`,
    sleep: `Slept ${entry.duration || 0} hours`,
    diaper: entry.diaperType === 'wet' ? 'Wet diaper' : entry.diaperType === 'dirty' ? 'Dirty diaper' : 'Mixed diaper',
  }

  return (
    <div className="history-item">
      <div className={`history-icon ${entry.type}`}>
        {icons[entry.type]}
      </div>
      <div className="history-content">
        <h4>{descriptions[entry.type]}</h4>
        <p>{entry.notes || 'No notes'}</p>
      </div>
      <div className="history-time">
        {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
      </div>
    </div>
  )
}

function Modal({ type, onClose, onSave }) {
  const [formData, setFormData] = useState({
    type,
    amount: 120,
    duration: 2,
    diaperType: 'wet',
    notes: '',
  })

  const titles = {
    bottle: 'Log Bottle',
    sleep: 'Log Sleep',
    diaper: 'Log Diaper Change',
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>{titles[type]}</h3>
        <form onSubmit={handleSubmit}>
          {type === 'bottle' && (
            <div className="form-group">
              <label>Amount (ml)</label>
              <input
                type="number"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: parseInt(e.target.value) })}
                min="0"
                max="500"
                step="10"
              />
            </div>
          )}

          {type === 'sleep' && (
            <div className="form-group">
              <label>Duration (hours)</label>
              <input
                type="number"
                value={formData.duration}
                onChange={e => setFormData({ ...formData, duration: parseFloat(e.target.value) })}
                min="0"
                max="24"
                step="0.5"
              />
            </div>
          )}

          {type === 'diaper' && (
            <div className="form-group">
              <label>Type</label>
              <select
                value={formData.diaperType}
                onChange={e => setFormData({ ...formData, diaperType: e.target.value })}
              >
                <option value="wet">Wet</option>
                <option value="dirty">Dirty</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label>Notes (optional)</label>
            <input
              type="text"
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add a note..."
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-save">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default App
