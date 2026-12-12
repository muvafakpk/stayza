import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight, BarChart3, Building2, CalendarDays, CircleDollarSign,
  DoorOpen, House, LogOut, MapPin, Plus, Trash2, TrendingUp, Users,
} from 'lucide-react'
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

function currentMonth() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function formatMonth(value, options = { month: 'long', year: 'numeric' }) {
  if (!value) return '—'
  const [year, month] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en-IN', options).format(new Date(year, month - 1, 1))
}

async function adminRequest(endpoint, options = {}) {
  const response = await fetch(`/api/admin/${endpoint}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (response.status === 204) return null
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

function LoginScreen({ onLogin, busy, error, serviceError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [manualEntry, setManualEntry] = useState(false)

  const submit = (event) => {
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
        <p>Sign in to manage monthly place and room records.</p>
        {serviceError && <p className="admin-alert" role="alert">{serviceError}</p>}
        <form className="admin-login-form" onSubmit={submit} autoComplete="off">
          <label>Email address<input type="email" name="stayza-admin-email-entry" autoComplete="new-password" readOnly={!manualEntry} onPointerDown={() => setManualEntry(true)} onFocus={() => setManualEntry(true)} value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" name="stayza-admin-password-entry" autoComplete="new-password" readOnly={!manualEntry} onPointerDown={() => setManualEntry(true)} onFocus={() => setManualEntry(true)} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className="admin-alert" role="alert">{error}</p>}
          <button className="admin-primary-button" type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <Link className="admin-back-link" to="/">Back to Stayza <ArrowUpRight size={14} /></Link>
      </div>
    </main>
  )
}

function BusinessChart({ records }) {
  const now = new Date()
  const currentYear = String(now.getFullYear())
  const [period, setPeriod] = useState('last12')
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [selectedMonth, setSelectedMonth] = useState(currentMonth())
  const [metric, setMetric] = useState('revenue')
  const [chartType, setChartType] = useState('bar')
  const years = [...new Set([currentYear, ...records.map((record) => record.month.slice(0, 4))])]
    .sort((left, right) => right.localeCompare(left))
  const selectedRecords = period === 'month'
    ? records.filter((record) => record.month === selectedMonth)
    : records
  let points

  if (period === 'month') {
    const placeTotals = selectedRecords.reduce((totals, record) => {
      const current = totals.get(record.place) || { revenue: 0, rooms: 0 }
      current.revenue += Number(record.price)
      current.rooms += Number(record.roomCount)
      totals.set(record.place, current)
      return totals
    }, new Map())
    points = places.filter((place) => placeTotals.has(place)).map((place) => ({
      key: place,
      label: place,
      ...(placeTotals.get(place)),
    }))
  } else {
    const baseYear = period === 'year' ? Number(selectedYear) : now.getFullYear()
    points = Array.from({ length: 12 }, (_, index) => {
      const date = period === 'year'
        ? new Date(baseYear, index, 1)
        : new Date(baseYear, now.getMonth() - 11 + index, 1)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthRecords = records.filter((record) => record.month === key)
      return {
        key,
        label: new Intl.DateTimeFormat('en', { month: 'short' }).format(date),
        revenue: monthRecords.reduce((sum, record) => sum + Number(record.price), 0),
        rooms: monthRecords.reduce((sum, record) => sum + Number(record.roomCount), 0),
      }
    })
  }

  const valueOf = (point) => metric === 'revenue' ? point.revenue : point.rooms
  const total = points.reduce((sum, point) => sum + valueOf(point), 0)
  const hasDataForPeriod = period === 'month'
    ? points.length > 0
    : points.some((point) => records.some((record) => record.month === point.key))
  const maximum = Math.max(...points.map(valueOf), 0)
  const axisMaximum = maximum || 1
  const formatValue = (value) => metric === 'revenue' ? currency.format(value) : `${value.toLocaleString('en-IN')} rooms`
  const periodLabel = period === 'month' ? formatMonth(selectedMonth) : period === 'year' ? selectedYear : 'Last 12 months'
  const linePoints = points.map((point, index) => {
    const x = points.length < 2 ? 500 : (index / (points.length - 1)) * 1000
    const y = 170 - (valueOf(point) / axisMaximum) * 145
    return { x, y, point }
  })
  const linePath = linePoints.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')

  return (
    <section className={`admin-panel admin-chart-panel`} data-metric={metric}>
      <div className="admin-panel-heading">
        <div>
          <span className="admin-eyebrow">Business analysis</span>
          <h2>Business performance</h2>
        </div>
        <div className="chart-period-switch" role="group" aria-label="Chart date filter">
          {[["last12", 'Last 12 months'], ['year', 'Year'], ['month', 'Month']].map(([value, label]) => (
            <button className={period === value ? 'chart-control-active' : ''} type="button" key={value} aria-pressed={period === value} onClick={() => setPeriod(value)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="chart-toolbar">
        <div className="chart-period-picker">
          {period === 'year' && <label>Year<select value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)}>{years.map((year) => <option key={year}>{year}</option>)}</select></label>}
          {period === 'month' && <label>Month<input type="month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} /></label>}
          <span>{periodLabel}</span>
        </div>
        <div className="chart-toolbar-groups">
          <div className="chart-segment" role="group" aria-label="Chart metric">
            <button type="button" className={metric === 'revenue' ? 'chart-control-active' : ''} aria-pressed={metric === 'revenue'} onClick={() => setMetric('revenue')}>Revenue</button>
            <button type="button" className={metric === 'rooms' ? 'chart-control-active' : ''} aria-pressed={metric === 'rooms'} onClick={() => setMetric('rooms')}>Rooms</button>
          </div>
          <div className="chart-segment" role="group" aria-label="Chart style">
            <button type="button" className={chartType === 'bar' ? 'chart-control-active' : ''} aria-pressed={chartType === 'bar'} onClick={() => setChartType('bar')}>Bars</button>
            <button type="button" className={chartType === 'line' ? 'chart-control-active' : ''} aria-pressed={chartType === 'line'} onClick={() => setChartType('line')}>Line</button>
          </div>
        </div>
      </div>
      <div className="chart-summary">
        <strong>{formatValue(total)}</strong>
        <span><TrendingUp size={15} /> {metric === 'revenue' ? 'Recorded revenue' : 'Rooms recorded'} in {periodLabel}</span>
      </div>
      {hasDataForPeriod ? (
        <div className={`revenue-chart revenue-chart--${chartType}`} role="img" aria-label={`${metric === 'revenue' ? 'Revenue' : 'Room count'} by ${period === 'month' ? 'place' : 'month'} for ${periodLabel}. Total ${formatValue(total)}.`}>
          <div className="chart-axis-labels"><span>{formatValue(maximum)}</span><span>{formatValue(maximum / 2)}</span><span>{metric === 'revenue' ? '₹0' : '0 rooms'}</span></div>
          <div className="chart-plot">
            <div className="chart-grid-lines" aria-hidden="true"><i /><i /><i /></div>
            {chartType === 'bar' ? points.map((point) => {
              const value = valueOf(point)
              const height = maximum > 0 && value > 0 ? Math.max((value / maximum) * 100, 4) : 0
              return (
                <div className="chart-month" key={point.key} title={`${point.label}: ${formatValue(value)}`}>
                  <div className="chart-bar-track"><span className="chart-bar" style={{ height: `${height}%` }} /></div>
                  <span className="chart-month-label">{period === 'month' ? point.label.slice(0, 5) : point.label}</span>
                </div>
              )
            }) : (
              <svg className="chart-line-svg" viewBox="0 0 1000 190" preserveAspectRatio="none" aria-hidden="true">
                <path d={linePath} />
                {linePoints.map(({ x, y, point }) => <circle key={point.key} cx={x} cy={y} r="5"><title>{point.label}: {formatValue(valueOf(point))}</title></circle>)}
              </svg>
            )}
            {chartType === 'line' && <div className="chart-line-labels" style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}>{points.map((point) => <span key={point.key} title={point.label}>{period === 'month' ? point.label.slice(0, 5) : point.label}</span>)}</div>}
          </div>
        </div>
      ) : (
        <div className="chart-empty"><BarChart3 size={22} /><span>{records.length ? `No records for ${periodLabel}. Choose another period or add a record.` : 'Your chart will appear after you add a record.'}</span></div>
      )}
      <p className="admin-chart-note">All chart values are calculated from your saved records only.</p>
    </section>
  )
}

function AdminDashboard() {
  const [session, setSession] = useState('checking')
  const [records, setRecords] = useState([])
  const [form, setForm] = useState({ place: 'Wayanad', roomCount: '1', price: '', month: currentMonth() })
  const [loginBusy, setLoginBusy] = useState(false)
  const [recordBusy, setRecordBusy] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [formError, setFormError] = useState('')
  const [serviceError, setServiceError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    document.title = 'Admin Dashboard | Stayza'
    let active = true
    async function checkSession() {
      try {
        const result = await adminRequest('session')
        if (result.authenticated) {
          const existingRecords = await adminRequest('records')
          if (active) {
            setRecords(existingRecords)
            setSession('authenticated')
          }
        } else if (active) {
          setSession('anonymous')
        }
      } catch {
        if (active) {
          setServiceError('The admin service is not available on this deployment. The Stayza Node.js backend must be deployed and connected for admin login to work.')
          setSession('anonymous')
        }
      }
    }
    checkSession()
    return () => { active = false }
  }, [])

  async function handleLogin(email, password) {
    setLoginBusy(true)
    setLoginError('')
    setServiceError('')
    try {
      await adminRequest('login', { method: 'POST', body: JSON.stringify({ email, password }) })
      const existingRecords = await adminRequest('records')
      setRecords(existingRecords)
      setSession('authenticated')
    } catch (error) {
      setLoginError(error.message)
    } finally {
      setLoginBusy(false)
    }
  }

  async function handleLogout() {
    try {
      await adminRequest('logout', { method: 'POST' })
    } finally {
      setRecords([])
      setSession('anonymous')
    }
  }

  async function handleAddRecord(event) {
    event.preventDefault()
    setRecordBusy(true)
    setFormError('')
    setNotice('')
    try {
      const record = await adminRequest('records', {
        method: 'POST',
        body: JSON.stringify({
          place: form.place,
          roomCount: Number(form.roomCount),
          price: Number(form.price),
          month: form.month,
        }),
      })
      setRecords((current) => [...current, record])
      setForm({ place: 'Wayanad', roomCount: '1', price: '', month: currentMonth() })
      setNotice('Monthly record added.')
    } catch (error) {
      setFormError(error.message)
    } finally {
      setRecordBusy(false)
    }
  }

  async function handleDeleteRecord(record) {
    const confirmed = window.confirm(`Delete the ${record.place} record for ${formatMonth(record.month)}?`)
    if (!confirmed) return
    setNotice('')
    try {
      await adminRequest(`records/${encodeURIComponent(record.id)}`, { method: 'DELETE' })
      setRecords((current) => current.filter((item) => item.id !== record.id))
      setNotice('Record deleted.')
    } catch (error) {
      setFormError(error.message)
    }
  }

  if (session === 'checking') {
    return <main className="admin-loading"><span className="admin-spinner" />Checking admin session</main>
  }

  if (session !== 'authenticated') {
    return <LoginScreen onLogin={handleLogin} busy={loginBusy} error={loginError} serviceError={serviceError} />
  }

  const totalRevenue = records.reduce((sum, record) => sum + Number(record.price), 0)
  const totalRooms = records.reduce((sum, record) => sum + Number(record.roomCount), 0)
  const placesCount = new Set(records.map((record) => record.place)).size
  const orderedRecords = [...records].sort((a, b) => b.month.localeCompare(a.month) || b.createdAt.localeCompare(a.createdAt))

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="admin-sidebar-brand" to="/" aria-label="Stayza home">
          <img src="/orginallogo.png" alt="Stayza" />
          <span>BUSINESS CONSOLE</span>
        </Link>
        <nav className="admin-side-nav" aria-label="Admin navigation">
          <span className="admin-nav-label">WORKSPACE</span>
          <a className="admin-side-link admin-side-link--active" href="#overview"><BarChart3 size={17} /> Overview</a>
          <a className="admin-side-link" href="#records"><Building2 size={17} /> Monthly records</a>
          <a className="admin-side-link" href="#add-record"><Plus size={17} /> Add a record</a>
        </nav>
        <div className="admin-sidebar-bottom">
          <span>Private admin access</span>
          <Link to="/">View Stayza <ArrowUpRight size={13} /></Link>
        </div>
      </aside>

      <main className="admin-main" id="overview">
        <header className="admin-topbar">
          <div><span className="admin-eyebrow">Stayza operations</span><h1>Business overview</h1></div>
          <button className="admin-logout-button" onClick={handleLogout}><LogOut size={15} /> Sign out</button>
        </header>

        <div className="admin-content">
          <BusinessChart records={records} />

          <section className="admin-kpi-grid" aria-label="Business totals">
            <article className="admin-kpi"><span><CircleDollarSign size={17} /> Total recorded amount</span><strong>{currency.format(totalRevenue)}</strong><small>Sum of all entered price records</small></article>
            <article className="admin-kpi"><span><DoorOpen size={17} /> Rooms recorded</span><strong>{totalRooms.toLocaleString('en-IN')}</strong><small>Across {records.length} monthly {records.length === 1 ? 'entry' : 'entries'}</small></article>
            <article className="admin-kpi"><span><MapPin size={17} /> Places tracked</span><strong>{placesCount}</strong><small>Distinct places in your records</small></article>
          </section>

          <section className="admin-panel admin-form-panel" id="add-record">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">Monthly tracking</span><h2>Add business record</h2></div></div>
            <form className="business-record-form" onSubmit={handleAddRecord}>
              <label>Place<select value={form.place} onChange={(event) => setForm({ ...form, place: event.target.value })}>{places.map((place) => <option key={place}>{place}</option>)}</select></label>
              <label>Room count<input type="number" min="1" max="10000" step="1" value={form.roomCount} onChange={(event) => setForm({ ...form, roomCount: event.target.value })} required /></label>
              <label>Price / revenue (₹)<input type="number" min="0" max="1000000000" step="0.01" placeholder="0.00" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label>
              <label>Month and year<input type="month" value={form.month} onChange={(event) => setForm({ ...form, month: event.target.value })} required /></label>
              <button className="admin-primary-button admin-add-button" type="submit" disabled={recordBusy}><Plus size={17} />{recordBusy ? 'Adding…' : 'Add record'}</button>
            </form>
            <p className="admin-form-note">Price/revenue is treated as the total amount for the selected place and month; the chart sums these entries.</p>
            {formError && <p className="admin-alert" role="alert">{formError}</p>}
            {notice && <p className="admin-notice" role="status">{notice}</p>}
          </section>

          <section className="admin-panel admin-records-panel" id="records">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">Your saved data</span><h2>Monthly records <span className="admin-record-count">{records.length}</span></h2></div><span className="admin-table-meta"><CalendarDays size={14} /> Month-by-month</span></div>
            {orderedRecords.length ? (
              <div className="admin-table-wrap">
                <table className="admin-record-table">
                  <thead><tr><th>Place</th><th>Month</th><th>Rooms</th><th>Price / revenue</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
                  <tbody>{orderedRecords.map((record) => (
                    <tr key={record.id}>
                      <td><span className="admin-place-cell"><MapPin size={15} />{record.place}</span></td>
                      <td>{formatMonth(record.month)}</td>
                      <td>{Number(record.roomCount).toLocaleString('en-IN')}</td>
                      <td className="admin-price-cell">{currency.format(Number(record.price))}</td>
                      <td><button className="admin-delete-button" type="button" aria-label={`Delete ${record.place} record for ${formatMonth(record.month)}`} onClick={() => handleDeleteRecord(record)}><Trash2 size={15} /> Delete</button></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            ) : (
              <div className="admin-empty-records"><House size={21} /><strong>No business records yet</strong><span>Add your first monthly place record above. The chart will calculate from your entries.</span></div>
            )}
          </section>
          <footer className="admin-footer"><span>Stayza business data is stored on this server.</span><span>{places.length} available places <Users size={13} /></span></footer>
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard