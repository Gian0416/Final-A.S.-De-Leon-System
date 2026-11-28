import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import EmployeeSidebar         from '../../components/EmployeeSidebar'
import StatusBadge             from '../../components/StatusBadge'
import '../../styles/employee.css'

// ============================================================
// QrCode — 4.1.1: fetch employee info + today's attendance
//          4.1.2: QR display, PIN gate, EmployeeSidebar (next PR)
// ============================================================
export default function QrCode() {
    const [user, setUser]     = useState(null)   // session user
    const [data, setData]     = useState(null)   // { employee, today }
    const [error, setError]   = useState('')
    const [loading, setLoading] = useState(true)
    const navigate            = useNavigate()

    useEffect(() => {
        let cancelled = false

        async function load() {
            try {
                // 1. Verify session — must be an employee
                const meRes  = await fetch('/api/auth/me', { credentials: 'include' })
                const meData = await meRes.json().catch(() => ({}))

                if (cancelled) return

                if (!meRes.ok || !meData.user || meData.user.role !== 'employee') {
                    navigate('/login')
                    return
                }
                setUser(meData.user)

                // 2. Fetch employee info and today's attendance
                const res  = await fetch('/api/employee/my-today', { credentials: 'include' })
                const json = await res.json().catch(() => ({}))

                if (cancelled) return

                if (!res.ok || !json.success) {
                    setError(json.message || 'Could not load your information.')
                    return
                }

                // 3. Prepare data for display (QR rendering handled in 4.1.2)
                setData({
                    employee: json.employee,  // { full_name, employee_code, position, status }
                    today:    json.today      // { date_label, time_in, time_out, status }
                })
            } catch {
                if (!cancelled) setError('Cannot reach the server. Please check if the backend is running.')
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        load()
        return () => { cancelled = true }
    }, [navigate])

    const emp   = data?.employee || {}
    const today = data?.today    || {}

    return (
        <div className="layout-portal">
            <div className="portal">
                {/* EmployeeSidebar — implemented in 4.1.2 */}
                <EmployeeSidebar userName={user?.full_name} activePage="qr" />

                <main className="content">
                    <header className="page-head">
                        <h1>My QR code</h1>
                        <p>Show this to the owner when you arrive and when you leave</p>
                    </header>

                    {error && <p className="alert show" role="alert">{error}</p>}

                    {loading && !error && (
                        <p style={{ color: '#66718c', fontSize: 14 }}>Loading…</p>
                    )}

                    {data && (
                        <div className="qr-layout">
                            {/* QR code box — rendered in 4.1.2 */}
                            <article className="panel qr-panel">
                                <header className="panel-head">
                                    <h2>Your attendance QR</h2>
                                    {/* StatusBadge — implemented in 4.1.2 */}
                                    <StatusBadge status={emp.status} />
                                </header>

                                <div className="qr-box-large">
                                    <span style={{ color: '#66718c', fontSize: 13 }}>
                                        QR code display — coming in 4.1.2
                                    </span>
                                </div>

                                <p className="qr-name">{emp.full_name}</p>
                                <p className="qr-meta">
                                    {[emp.position, emp.employee_code ? 'ID ' + emp.employee_code : null]
                                        .filter(Boolean).join(' · ')}
                                </p>
                                <p className="qr-note">This code is yours only. Do not share it with others.</p>
                            </article>

                            {/* Today's attendance */}
                            <article className="panel">
                                <header className="panel-head">
                                    <h2>Today</h2>
                                    <p className="today-date">{today.date_label}</p>
                                </header>
                                <div className="time-grid">
                                    <section className="time-box">
                                        <h3>Time in</h3>
                                        <p className="time-value">{today.time_in || '—'}</p>
                                        <StatusBadge status={today.time_in ? today.status : 'pending'} />
                                    </section>
                                    <section className="time-box">
                                        <h3>Time out</h3>
                                        <p className="time-value">{today.time_out || '—'}</p>
                                        <StatusBadge status={today.time_out ? 'recorded' : 'pending'} />
                                    </section>
                                </div>
                            </article>
                        </div>
                    )}
                </main>
            </div>
        </div>
    )
}
