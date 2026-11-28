import { useEffect, useState } from 'react'
import OwnerLayout  from '../../components/OwnerLayout'
import OwnerMessage from '../../components/OwnerMessage'

const HOURLY_RATE  = 50    // ₱50 per hour
const LATE_RATE    = 50    // ₱50 per hour late
const ABSENCE_RATE = 400   // ₱400 per day absent

async function api(url, { method = 'GET', body } = {}) {
    const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body:    body ? JSON.stringify(body) : undefined
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Something went wrong. Please try again.')
    }
    return data
}

function peso(n) {
    return '₱' + Number(n || 0).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
}

const EMPTY_FORM = {
    employee_id:   '',
    employee_name: '',
    position:      '',
    week_start:    '',
    week_end:      '',
    hours:         '0',
    hours_late:    '0',
    days_absent:   '0',
    wrong_project: '0'
}

export default function EmployeePayroll() {
    const [form, setForm]           = useState(EMPTY_FORM)
    const [records, setRecords]     = useState([])
    const [employees, setEmployees] = useState([])
    const [msg, setMsg]             = useState(null)

    async function loadRecords() {
        try {
            const res = await api('/api/payroll-records')
            setRecords(res.data || [])
        } catch (err) {
            setMsg({ text: err.message, ok: false })
        }
    }

    useEffect(() => {
        let cancelled = false
        async function load() {
            try {
                const [rec, emp] = await Promise.all([
                    api('/api/payroll-records'),
                    api('/api/employee')
                ])
                if (cancelled) return
                setRecords(rec.data || [])
                setEmployees(emp.data || [])
            } catch (err) {
                if (!cancelled) setMsg({ text: err.message, ok: false })
            }
        }
        load()
        return () => { cancelled = true }
    }, [])

    // Live wage computation
    const hours        = Number(form.hours)         || 0
    const hoursLate    = Number(form.hours_late)    || 0
    const daysAbsent   = Number(form.days_absent)   || 0
    const wrongProject = Number(form.wrong_project) || 0

    const gross            = hours * HOURLY_RATE
    const lateDeduction    = hoursLate  * LATE_RATE
    const absenceDeduction = daysAbsent * ABSENCE_RATE
    const totalDeductions  = lateDeduction + absenceDeduction + wrongProject
    const netWage          = gross - totalDeductions

    function handleChange(e) {
        const { name, value } = e.target
        if (['hours', 'hours_late', 'days_absent', 'wrong_project'].includes(name)) {
            if (Number(value) < 0) return
        }
        setForm(prev => {
            const next = { ...prev, [name]: value }
            if (name === 'employee_id') {
                const match = employees.find(x => String(x.id) === value)
                next.employee_name = match ? match.full_name  : ''
                next.position      = match ? (match.position || '') : ''
            }
            return next
        })
    }

    async function handleSubmit(e) {
        e.preventDefault()

        const name     = form.employee_name.trim()
        const position = form.position.trim()
        const start    = form.week_start
        const end      = form.week_end
        const fail     = text => setMsg({ text, ok: false })

        if (!form.employee_id)           return fail('Select an employee from the list.')
        if (!name)                       return fail('Enter the employee name.')
        if (!position)                   return fail('Enter the position.')
        if (!start || !end)              return fail('Enter the week starting and week ending dates.')
        if (end < start)                 return fail('The week ending date cannot be before the week starting date.')
        if (!(hours > 0))                return fail('Work hours must be more than 0.')
        if (hoursLate < 0 || daysAbsent < 0 || wrongProject < 0)
                                         return fail('Deductions cannot be negative.')
        if (totalDeductions > gross)     return fail('Deductions are larger than the gross wage.')

        try {
            await api('/api/payroll-records', {
                method: 'POST',
                body: {
                    employee_id:   Number(form.employee_id),
                    employee_name: name,
                    position,
                    week_start:    start,
                    week_end:      end,
                    hours,
                    rate:          HOURLY_RATE,
                    late:          lateDeduction,
                    absence:       absenceDeduction,
                    wrong_project: wrongProject
                }
            })
            setMsg({ text: 'Payroll record saved.', ok: true })
            setForm(EMPTY_FORM)
            loadRecords()
        } catch (err) {
            fail(err.message)
        }
    }

    return (
        <OwnerLayout active="employee-payroll">
            <div className="em-top">
                <div>
                    <h1>Weekly payroll</h1>
                    <p className="em-sub">Enter work hours and deductions to compute the week's wages</p>
                </div>
            </div>

            <OwnerMessage msg={msg} />

            <form id="payrollForm" className="em-row em-no-print" onSubmit={handleSubmit}>

                {/* Payroll entry */}
                <div className="em-card" style={{ flex: 2 }}>
                    <h2>Payroll entry</h2>

                    <div className="em-row">
                        <div>
                            <label htmlFor="employee_id">Employee name</label>
                            <select id="employee_id" name="employee_id"
                                    value={form.employee_id} onChange={handleChange}>
                                <option value="">— Select employee —</option>
                                {employees.map(x => (
                                    <option key={x.id} value={x.id}>{x.full_name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="position">Position</label>
                            <input id="position" name="position" value={form.position} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="em-row">
                        <div>
                            <label htmlFor="week_start">Week starting</label>
                            <input type="date" id="week_start" name="week_start" value={form.week_start} onChange={handleChange} />
                        </div>
                        <div>
                            <label htmlFor="week_end">Week ending</label>
                            <input type="date" id="week_end" name="week_end" value={form.week_end} onChange={handleChange} />
                        </div>
                        <div>
                            <label htmlFor="hours">Work hours</label>
                            <input type="number" id="hours" name="hours" min="0" step="0.1"
                                   value={form.hours} onChange={handleChange} />
                        </div>
                    </div>

                    <div style={{ marginTop: 8, marginBottom: 4, fontSize: 14, fontWeight: 'bold' }}>
                        Deductions
                    </div>
                    <div className="em-row">
                        <div>
                            <label htmlFor="hours_late">Hours late <small style={{ fontWeight: 'normal' }}>(₱{LATE_RATE}/hr)</small></label>
                            <input type="number" id="hours_late" name="hours_late" min="0" step="0.5"
                                   value={form.hours_late} onChange={handleChange} />
                        </div>
                        <div>
                            <label htmlFor="days_absent">Days absent <small style={{ fontWeight: 'normal' }}>(₱{ABSENCE_RATE}/day)</small></label>
                            <input type="number" id="days_absent" name="days_absent" min="0" step="1"
                                   value={form.days_absent} onChange={handleChange} />
                        </div>
                        <div>
                            <label htmlFor="wrong_project">Wrong project (₱)</label>
                            <input type="number" id="wrong_project" name="wrong_project" min="0" step="0.01"
                                   value={form.wrong_project} onChange={handleChange} />
                        </div>
                    </div>
                </div>

                {/* Wage computation card */}
                <div style={{ flex: 1 }}>
                    <div className="em-card em-calc">
                        <h2>Wage computation</h2>
                        <p><span>Rate per hour</span><span>{peso(HOURLY_RATE)}</span></p>
                        <p><span>Work hours</span><span>{hours}</span></p>
                        <p><span>Gross wage</span><span>{peso(gross)}</span></p>
                        <p><span>Late deduction</span><span>− {peso(lateDeduction)}</span></p>
                        <p><span>Absence deduction</span><span>− {peso(absenceDeduction)}</span></p>
                        <p><span>Wrong project</span><span>− {peso(wrongProject)}</span></p>
                        <p><span>Total deductions</span><span>− {peso(totalDeductions)}</span></p>
                        <p className="em-net"><span>Net wage</span><span>{peso(netWage)}</span></p>
                    </div>
                    <button className="em-full">Save payroll record</button>
                </div>
            </form>

            {/* Payroll records table */}
            <div className="em-card">
                <h2>Payroll records</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Employee</th><th>Position</th><th>Week</th><th>Hours</th>
                            <th>Gross</th><th>Deductions</th><th>Net</th>
                        </tr>
                    </thead>
                    <tbody>
                        {records.length === 0 ? (
                            <tr><td colSpan={7}>No payroll records yet.</td></tr>
                        ) : records.map(r => (
                            <tr key={r.id}>
                                <td>{r.employee_name}</td>
                                <td>{r.position}</td>
                                <td>{r.week_start} to {r.week_end}</td>
                                <td>{Number(r.hours).toFixed(1)}</td>
                                <td>{peso(r.gross)}</td>
                                <td>{peso(r.deductions)}</td>
                                <td>{peso(r.net)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </OwnerLayout>
    )
}
