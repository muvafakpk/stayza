import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight, BarChart3, Building2, CircleDollarSign, House, LogOut, MapPin,
  Pencil, Plus, RefreshCw, Search, Trash2, TrendingUp, Users,
} from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { deleteResort, insertResort, listResorts, updateResort } from './utils/resorts.js'
import { supabase, supabaseConfigError } from './utils/supabase.js'
import './Admin.css'

const places = [
  'Wayanad', 'Munnar', 'Kakkadampoyil', 'Alappuzha (Alleppey)', 'Kochi',
  'Thekkady', 'Kumarakom', 'Varkala', 'Kovalam', 'Athirappilly', 'Bekal', 'Vagamon',
]

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const formatDate = (value) => value
  ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`))
  : '—'

const todayISO = () => new Date().toISOString().slice(0, 10)
const startOfYearISO = (year) => `${year}-01-01`
const endOfYearISO = (year) => `${year}-12-31`

function getDateBounds(filter, customStart, customEnd) {
  const today = new Date()
  const currentYear = today.getFullYear()
  if (filter === 'currentYear') return { start: startOfYearISO(currentYear), end: endOfYearISO(currentYear) }
  if (filter === 'previousYear') return { start: startOfYearISO(currentYear - 1), end: endOfYearISO(currentYear - 1) }
  if (filter === 'custom') return { start: customStart, end: customEnd }
  const firstMonth = new Date(currentYear, today.getMonth() - 11, 1)
  return { start: firstMonth.toISOString().slice(0, 10), end: todayISO() }
}

function buildMonthlyData(records) {
  const monthMap = new Map()
  records.forEach((record) => {
    const month = String(record.entry_date || '').slice(0, 7)
    if (!month) return
    const values = monthMap.get(month) || { month, revenue: 0, cost: 0, profit: 0 }
    values.revenue += Number(record.revenue) || 0
    values.cost += Number(record.cost) || 0
    values.profit += Number(record.profit) || 0
    monthMap.set(month, values)
  })
  return [...monthMap.values()].sort((a, b) => a.month.localeCompare(b.month)).map((item) => {
    const [year, month] = item.month.split('-').map(Number)
    return { ...item, label: new Intl.DateTimeFormat('en', { month: 'short', year: '2-digit' }).format(new Date(year, month - 1, 1)) }
  })
}

function buildResortProfits(records) {
  const totals = new Map()
  records.forEach((record) => {
    const key = record.resort_name
    totals.set(key, (totals.get(key) || 0) + (Number(record.profit) || 0))
  })
  return [...totals].map(([resort_name, profit]) => ({ resort_name, profit }))
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 12)
}

function LoginScreen({ onLogin, busy, error, serviceError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [manualEntry, setManualEntry] = useState(false)

  function submit(event) {
    event.preventDefault()
    onLogin(email, password)
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-panel">
        <Link className="admin-login-brand" to="/" aria-label="Return to Stayza home">
          <img src="/orginallogo.png" alt="Stayza" />
        </Link>
        <span className="admin-eyebrow">Private workspace</span>
        <h1>Admin sign in</h1>
        <p>Sign in to manage resort records and business analytics.</p>
        {serviceError && <p className="admin-alert" role="alert">{serviceError}</p>}
        <form className="admin-login-form" onSubmit={submit} autoComplete="off">
          <label>Email address<input type="email" name="stayza-admin-email-entry" autoComplete="new-password" readOnly={!manualEntry} onPointerDown={() => setManualEntry(true)} onFocus={() => setManualEntry(true)} value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" name="stayza-admin-password-entry" autoComplete="new-password" readOnly={!manualEntry} onPointerDown={() => setManualEntry(true)} onFocus={() => setManualEntry(true)} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className="admin-alert" role="alert">{error}</p>}
          <button className="admin-primary-button" type="submit" disabled={busy || Boolean(serviceError)}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <Link className="admin-back-link" to="/">Back to Stayza <ArrowUpRight size={14} /></Link>
      </div>
    </main>
  )
}

function ChartPanel({ title, data, dataKey, color, emptyMessage }) {
  return (
    <section className="admin-panel resort-chart-panel">
      <div className="admin-panel-heading"><div><span className="admin-eyebrow">Monthly trend</span><h2>{title}</h2></div></div>
      {data.length ? (
        <div className="resort-chart-canvas">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 12, bottom: 2, left: 3 }}>
              <CartesianGrid stroke="#e9ede5" strokeDasharray="3 4" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: '#778277', fontSize: 9 }} axisLine={false} tickLine={false} minTickGap={14} />
              <YAxis tickFormatter={(value) => currency.format(value)} tick={{ fill: '#778277', fontSize: 8 }} axisLine={false} tickLine={false} width={66} />
              <Tooltip formatter={(value) => currency.format(Number(value))} contentStyle={{ borderColor: '#dce4d9', borderRadius: 3, fontSize: 10 }} />
              <Line type="monotone" dataKey={dataKey} name={title.replace('Monthly ', '')} stroke={color} strokeWidth={2.5} dot={{ r: 3, fill: color }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : <div className="admin-chart-empty"><BarChart3 size={22} /><span>{emptyMessage}</span></div>}
    </section>
  )
}

function ResortProfitChart({ data }) {
  return (
    <section className="admin-panel resort-chart-panel">
      <div className="admin-panel-heading"><div><span className="admin-eyebrow">Comparison</span><h2>Resort-wise profit</h2></div></div>
      {data.length ? (
        <div className="resort-chart-canvas resort-profit-canvas">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 6, right: 16, bottom: 2, left: 14 }}>
              <CartesianGrid stroke="#e9ede5" strokeDasharray="3 4" horizontal={false} />
              <XAxis type="number" tickFormatter={(value) => currency.format(value)} tick={{ fill: '#778277', fontSize: 8 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="resort_name" width={112} tick={{ fill: '#536157', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(value) => currency.format(Number(value))} contentStyle={{ borderColor: '#dce4d9', borderRadius: 3, fontSize: 10 }} />
              <Bar dataKey="profit" name="Profit" radius={[0, 3, 3, 0]}>
                {data.map((item, index) => <Cell key={item.resort_name} fill={index % 2 ? '#c29c4d' : '#527b59'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : <div className="admin-chart-empty"><Building2 size={22} /><span>Add resort records to compare profits.</span></div>}
    </section>
  )
}

function AdminDashboard() {
  const [session, setSession] = useState(null)
  const [activeView, setActiveView] = useState('dashboard')
  const [authLoading, setAuthLoading] = useState(Boolean(supabase))
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [records, setRecords] = useState([])
  const [recordsOwner, setRecordsOwner] = useState('')
  const [recordsError, setRecordsError] = useState('')
  const [recordsLoading, setRecordsLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [formError, setFormError] = useState('')
  const [saveBusy, setSaveBusy] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ place: places[0], resortName: '', cost: '', revenue: '', entryDate: todayISO() })
  const [dateFilter, setDateFilter] = useState('last12')
  const [customStart, setCustomStart] = useState(startOfYearISO(new Date().getFullYear()))
  const [customEnd, setCustomEnd] = useState(todayISO())
  const [search, setSearch] = useState('')
  const [placeFilter, setPlaceFilter] = useState('all')
  const [sortDirection, setSortDirection] = useState('newest')

  useEffect(() => {
    document.title = 'Resort Management | Stayza'
    if (!supabase) return undefined
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession)
    })
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setLoginError(error.message)
      setSession(data?.session || null)
      setAuthLoading(false)
    }).catch((error) => {
      if (!active) return
      setLoginError(error.message)
      setAuthLoading(false)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const userId = session?.user?.id
    if (!userId || !supabase) return undefined
    let active = true
    listResorts().then(({ data, error }) => {
      if (!active) return
      if (error) setRecordsError(error.message)
      else {
        setRecords(data || [])
        setRecordsOwner(userId)
        setRecordsError('')
      }
      setRecordsLoading(false)
    }).catch((error) => {
      if (!active) return
      setRecordsError(error.message)
      setRecordsLoading(false)
    })
    return () => { active = false }
  }, [session?.user?.id])

  async function refreshRecords() {
    if (!supabase || !session?.user?.id) return false
    setRecordsLoading(true)
    setRecordsError('')
    try {
      const { data, error } = await listResorts()
      if (error) throw error
      setRecords(data || [])
      setRecordsOwner(session.user.id)
      return true
    } catch (error) {
      setRecordsError(error.message)
      return false
    } finally {
      setRecordsLoading(false)
    }
  }

  async function handleLogin(email, password) {
    if (!supabase) {
      setLoginError(supabaseConfigError)
      return
    }
    setLoginBusy(true)
    setLoginError('')
    setRecords([])
    setRecordsOwner('')
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) setLoginError(error.message)
    else setSession(data.session)
    setLoginBusy(false)
  }

  async function handleLogout() {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) setLoginError(error.message)
    else {
      setSession(null)
      setRecords([])
      setRecordsOwner('')
    }
  }

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function resetForm() {
    setForm({ place: places[0], resortName: '', cost: '', revenue: '', entryDate: todayISO() })
    setEditingId(null)
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setNotice('')
    if (!form.place || !form.resortName.trim() || !form.entryDate) {
      setFormError('Complete all fields before saving.')
      return
    }
    if (form.cost === '' || !Number.isFinite(Number(form.cost)) || Number(form.cost) < 0) {
      setFormError('Cost must be a valid non-negative amount.')
      return
    }
    if (form.revenue === '' || !Number.isFinite(Number(form.revenue)) || Number(form.revenue) < 0) {
      setFormError('Revenue must be a valid non-negative amount.')
      return
    }

    setSaveBusy(true)
    const values = {
      place: form.place,
      resort_name: form.resortName.trim(),
      cost: Number(form.cost),
      revenue: Number(form.revenue),
      entry_date: form.entryDate,
    }
    try {
      const { error } = editingId ? await updateResort(editingId, values) : await insertResort(values)
      if (error) throw error
      const refreshed = await refreshRecords()
      if (refreshed) {
        setNotice(editingId ? 'Resort record updated.' : 'Resort record added.')
        resetForm()
      }
    } catch (error) {
      setFormError(error.message)
    } finally {
      setSaveBusy(false)
    }
  }

  function beginEdit(record) {
    setActiveView('add')
    setEditingId(record.id)
    setForm({
      place: record.place,
      resortName: record.resort_name,
      cost: String(record.cost ?? ''),
      revenue: String(record.revenue ?? ''),
      entryDate: String(record.entry_date || '').slice(0, 10),
    })
    setFormError('')
    setNotice('')
  }

  async function handleDelete(record) {
    if (!window.confirm(`Delete “${record.resort_name}” from ${record.place}?`)) return
    setFormError('')
    setNotice('')
    const { error } = await deleteResort(record.id)
    if (error) {
      setFormError(error.message)
      return
    }
    const refreshed = await refreshRecords()
    if (refreshed) setNotice('Resort record deleted.')
  }

  if (!supabase) {
    return <LoginScreen onLogin={handleLogin} busy={false} error="" serviceError={supabaseConfigError} />
  }
  if (authLoading) return <main className="admin-loading"><span className="admin-spinner" />Checking Supabase session</main>
  if (!session) return <LoginScreen onLogin={handleLogin} busy={loginBusy} error={loginError} serviceError="" />

  const bounds = getDateBounds(dateFilter, customStart, customEnd)
  const dateRangeError = dateFilter === 'custom' && customStart && customEnd && customStart > customEnd
  const activeRecords = recordsOwner === session.user.id ? records : []
  const dateRecords = dateRangeError ? [] : activeRecords.filter((record) => record.entry_date >= bounds.start && record.entry_date <= bounds.end)
  const monthlyData = buildMonthlyData(dateRecords)
  const resortProfitData = buildResortProfits(dateRecords)
  const totalCost = dateRecords.reduce((sum, record) => sum + (Number(record.cost) || 0), 0)
  const totalRevenue = dateRecords.reduce((sum, record) => sum + (Number(record.revenue) || 0), 0)
  const totalProfit = dateRecords.reduce((sum, record) => sum + (Number(record.profit) || 0), 0)
  const totalResorts = new Set(dateRecords.map((record) => record.resort_name.trim().toLowerCase())).size
  const recordPlaces = [...new Set(activeRecords.map((record) => record.place))].sort((a, b) => a.localeCompare(b))
  const tableRecords = dateRecords
    .filter((record) => placeFilter === 'all' || record.place === placeFilter)
    .filter((record) => record.resort_name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => sortDirection === 'newest'
      ? b.entry_date.localeCompare(a.entry_date)
      : a.entry_date.localeCompare(b.entry_date))

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="admin-sidebar-brand" to="/" aria-label="Stayza home"><img src="/orginallogo.png" alt="Stayza" /><span>RESORT CONSOLE</span></Link>
        <nav className="admin-side-nav" aria-label="Admin navigation">
          <span className="admin-nav-label">WORKSPACE</span>
          <button className={`admin-side-link${activeView === 'dashboard' ? ' admin-side-link--active' : ''}`} type="button" aria-current={activeView === 'dashboard' ? 'page' : undefined} onClick={() => setActiveView('dashboard')}><BarChart3 size={17} /> Dashboard</button>
          <button className={`admin-side-link${activeView === 'add' ? ' admin-side-link--active' : ''}`} type="button" aria-current={activeView === 'add' ? 'page' : undefined} onClick={() => setActiveView('add')}><Plus size={17} /> Add Resort</button>
          <button className={`admin-side-link${activeView === 'records' ? ' admin-side-link--active' : ''}`} type="button" aria-current={activeView === 'records' ? 'page' : undefined} onClick={() => setActiveView('records')}><Building2 size={17} /> Resort Records</button>
        </nav>
        <div className="admin-sidebar-bottom"><span>Authenticated with Supabase</span><Link to="/">View Stayza <ArrowUpRight size={13} /></Link></div>
      </aside>

      <main className="admin-main" id="overview">
        <header className="admin-topbar">
          <div><span className="admin-eyebrow">Stayza operations</span><h1>{activeView === 'dashboard' ? 'Dashboard' : activeView === 'add' ? editingId ? 'Edit resort' : 'Add resort' : 'Resort records'}</h1></div>
          <button className="admin-logout-button" onClick={handleLogout}><LogOut size={15} /> Logout</button>
        </header>

        <div className="admin-content">
          {recordsError && <p className="admin-alert" role="alert">{recordsError}</p>}
          {formError && <p className="admin-alert" role="alert">{formError}</p>}
          {notice && <p className="admin-notice" role="status">{notice}</p>}
          {activeView === 'dashboard' && <>
          <section className="admin-panel analytics-panel">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">Business analytics</span><h2>Performance overview</h2></div><button className="admin-refresh-button" type="button" onClick={refreshRecords} disabled={recordsLoading}><RefreshCw size={14} className={recordsLoading ? 'refresh-spinning' : ''} />Refresh</button></div>
            <div className="analytics-filter-row">
              <label>Date range<select value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}><option value="last12">Last 12 months</option><option value="currentYear">Current year</option><option value="previousYear">Previous year</option><option value="custom">Custom date range</option></select></label>
              {dateFilter === 'custom' && <><label>From<input type="date" value={customStart} onChange={(event) => setCustomStart(event.target.value)} /></label><label>To<input type="date" value={customEnd} onChange={(event) => setCustomEnd(event.target.value)} /></label></>}
              <span className="analytics-filter-caption">Figures use records visible under your Supabase RLS policy.</span>
            </div>
            {dateRangeError && <p className="admin-alert" role="alert">The start date must be on or before the end date.</p>}
            <div className="admin-kpi-grid">
              <article className="admin-kpi"><span><Building2 size={17} /> Total resorts</span><strong>{totalResorts.toLocaleString('en-IN')}</strong><small>Distinct resort names in range</small></article>
              <article className="admin-kpi"><span><CircleDollarSign size={17} /> Total cost</span><strong>{currency.format(totalCost)}</strong><small>For selected date range</small></article>
              <article className="admin-kpi"><span><TrendingUp size={17} /> Total revenue</span><strong>{currency.format(totalRevenue)}</strong><small>For selected date range</small></article>
              <article className="admin-kpi"><span><CircleDollarSign size={17} /> Total profit</span><strong>{currency.format(totalProfit)}</strong><small>Generated by your database</small></article>
            </div>
            {recordsLoading && <div className="admin-inline-loading"><span className="admin-spinner" />Loading resort records…</div>}
          </section>

          <div className="resort-chart-grid">
            <ChartPanel title="Monthly revenue" data={monthlyData} dataKey="revenue" color="#205c3b" emptyMessage="No revenue records in this range." />
            <ChartPanel title="Monthly cost" data={monthlyData} dataKey="cost" color="#c19a49" emptyMessage="No cost records in this range." />
            <ChartPanel title="Monthly profit" data={monthlyData} dataKey="profit" color="#718f79" emptyMessage="No profit records in this range." />
            <ResortProfitChart data={resortProfitData} />
          </div>
          </>}

          {activeView === 'add' && (
          <section className="admin-panel admin-form-panel" id="resort-form">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">Resort inventory</span><h2>{editingId ? 'Edit resort' : 'Add resort'}</h2></div></div>
            <form className="business-record-form resort-record-form" onSubmit={handleSubmit}>
              <label>Place<select value={form.place} onChange={(event) => updateField('place', event.target.value)} required>{places.map((place) => <option key={place}>{place}</option>)}</select></label>
              <label>Resort name<input value={form.resortName} onChange={(event) => updateField('resortName', event.target.value)} maxLength="140" required /></label>
              <label>Cost (₹)<input type="number" min="0" step="0.01" value={form.cost} onChange={(event) => updateField('cost', event.target.value)} required /></label>
              <label>Revenue (₹)<input type="number" min="0" step="0.01" value={form.revenue} onChange={(event) => updateField('revenue', event.target.value)} required /></label>
              <label>Entry date<input type="date" value={form.entryDate} onChange={(event) => updateField('entryDate', event.target.value)} required /></label>
              <div className="resort-form-actions"><button className="admin-primary-button" type="submit" disabled={saveBusy}><Plus size={16} />{saveBusy ? 'Saving…' : editingId ? 'Save changes' : 'Add resort'}</button>{editingId && <button className="admin-cancel-button" type="button" onClick={resetForm}>Cancel edit</button>}</div>
            </form>
            <p className="admin-form-note">Profit is generated by the existing Supabase column. The form never sends a profit value.</p>
          </section>)}

          {activeView === 'records' && (
          <section className="admin-panel admin-records-panel" id="resort-records">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">Supabase records</span><h2>Resort records <span className="admin-record-count">{tableRecords.length}</span></h2></div></div>
            <div className="resort-table-filters">
              <label className="resort-search"><Search size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search resort name" aria-label="Search resort name" /></label>
              <label>Place<select value={placeFilter} onChange={(event) => setPlaceFilter(event.target.value)}><option value="all">All places</option>{recordPlaces.map((place) => <option key={place}>{place}</option>)}</select></label>
              <label>Sort by date<select value={sortDirection} onChange={(event) => setSortDirection(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
            </div>
            {recordsLoading ? <div className="admin-inline-loading"><span className="admin-spinner" />Refreshing resort data…</div> : tableRecords.length ? (
              <div className="admin-table-wrap"><table className="admin-record-table resort-record-table">
                <thead><tr><th>ID</th><th>Place</th><th>Resort name</th><th>Cost</th><th>Revenue</th><th>Profit</th><th>Entry date</th><th>Actions</th></tr></thead>
                <tbody>{tableRecords.map((record) => <tr key={record.id}>
                  <td className="resort-id-cell" title={String(record.id)}>{String(record.id).slice(0, 8)}</td>
                  <td><span className="admin-place-cell"><MapPin size={14} />{record.place}</span></td>
                  <td className="resort-name-cell">{record.resort_name}</td>
                  <td>{currency.format(Number(record.cost) || 0)}</td>
                  <td>{currency.format(Number(record.revenue) || 0)}</td>
                  <td className="admin-price-cell">{currency.format(Number(record.profit) || 0)}</td>
                  <td>{formatDate(record.entry_date)}</td>
                  <td><div className="resort-row-actions"><button className="admin-edit-button" type="button" onClick={() => beginEdit(record)} aria-label={`Edit ${record.resort_name}`}><Pencil size={14} />Edit</button><button className="admin-delete-button" type="button" onClick={() => handleDelete(record)} aria-label={`Delete ${record.resort_name}`}><Trash2 size={14} />Delete</button></div></td>
                </tr>)}</tbody>
              </table></div>
            ) : <div className="admin-empty-records"><House size={21} /><strong>{records.length ? 'No matching resort records' : 'No resort records yet'}</strong><span>{records.length ? 'Try another search or place filter.' : 'Add a resort above to begin. Your RLS-protected Supabase records will appear here.'}</span></div>}
          </section>)}
          <footer className="admin-footer"><span>Authenticated with Supabase; row access is controlled by your existing RLS policy.</span><span>{records.length.toLocaleString('en-IN')} total records <Users size={13} /></span></footer>
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard
