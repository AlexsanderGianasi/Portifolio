import { useMemo, useState, useSyncExternalStore } from 'react'
import type { FormEvent } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, ClipboardList, Settings, Users } from 'lucide-react'
import { local } from '../commercial'
import type { Locale } from '../content'
import { DemoHeader } from './DemoWebsite'
import { availableTimes, conflicts, dateKey, minutes, parseAgenda, parseDay, readAgenda, statuses, subscribeAgenda, updateAgenda } from './agenda-data'
import type { AgendaState, Appointment, Status } from './agenda-data'

const words = {
  headline: local('Agendamentos sem troca de mensagens.', 'Appointments without the back-and-forth.'),
  intro: local('Experimente a reserva de horários ou acompanhe a operação no painel demonstrativo.', 'Try booking a slot or manage bookings in the demo dashboard.'),
  customer: local('Área do cliente', 'Customer view'), admin: local('Painel administrativo', 'Admin dashboard'),
  booking: local('Simular agendamento', 'Simulate booking'), service: local('Serviço', 'Service'), professional: local('Profissional', 'Team member'),
  day: local('Data', 'Date'), slot: local('Horários disponíveis', 'Available times'), noTimes: local('Nenhum horário disponível. Escolha outra data ou equipe.', 'No times available. Choose another date or team.'),
  submit: local('Confirmar simulação', 'Confirm demo booking'), booked: local('Agendamento simulado, com status pendente.', 'Demo booking created with pending status.'),
  unavailable: local('Horário indisponível. Escolha outro.', 'This time is unavailable. Choose another.'),
  title: local('Visão geral', 'Overview'), today: local('Agendamentos de hoje', 'Today’s appointments'),
  calendar: local('Calendário', 'Calendar'), list: local('Agendamentos', 'Appointments'), noBookings: local('Nenhum agendamento nessa data.', 'No appointments on this date.'),
  previous: local('Mês anterior', 'Previous month'), next: local('Mês seguinte', 'Next month'), all: local('Ver todos', 'Show all'),
  status: local('Status', 'Status'), conflicts: local('Outro agendamento ocupa esse horário.', 'Another booking occupies that time.'),
  services: local('Serviços', 'Services'), team: local('Profissionais e horários', 'Team and hours'), name: local('Nome demonstrativo', 'Demo name'),
  duration: local('Duração em minutos', 'Duration in minutes'), addService: local('Cadastrar serviço', 'Add service'),
  addProfessional: local('Cadastrar profissional', 'Add team member'), days: local('Dias de atendimento', 'Working days'),
  start: local('Início', 'Start'), end: local('Fim', 'End'), saveHours: local('Salvar horários', 'Save hours'),
  invalidHours: local('Escolha pelo menos um dia e um horário final posterior ao inicial.', 'Choose at least one day and an end time after the start time.'),
  savedHours: local('Horários atualizados.', 'Hours updated.'), savedService: local('Serviço cadastrado.', 'Service added.'),
  savedProfessional: local('Profissional cadastrado.', 'Team member added.'), invalidName: local('Informe um nome para o cadastro.', 'Enter a name for this item.'),
  updated: local('Status atualizado.', 'Status updated.'), disclosure: local('Simulação local com dados fictícios. As alterações ficam neste navegador e o painel tem acesso aberto.', 'Local simulation with fictional data. Changes stay in this browser and the dashboard is open to everyone.'),
}

const week = [local('Dom', 'Sun'), local('Seg', 'Mon'), local('Ter', 'Tue'), local('Qua', 'Wed'), local('Qui', 'Thu'), local('Sex', 'Fri'), local('Sáb', 'Sat')]
const browserLocale = (locale: Locale) => locale === 'en' ? 'en-US' : 'pt-BR'
const formatDate = (date: string, locale: Locale) => new Intl.DateTimeFormat(browserLocale(locale), { dateStyle: 'medium' }).format(parseDay(date))
const getServerSnapshot = () => ''

function CustomerBooking({ state, locale }: { state: AgendaState; locale: Locale }) {
  const [serviceId, setService] = useState(state.services[0].id)
  const [professionalId, setProfessional] = useState(state.professionals[0].id)
  const [date, setDate] = useState('')
  const [notice, setNotice] = useState('')
  const service = state.services.find((item) => item.id === serviceId) ?? state.services[0]
  const professional = state.professionals.find((item) => item.id === professionalId) ?? state.professionals[0]
  const times = availableTimes(state, professional, service, date)

  function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const time = String(new FormData(event.currentTarget).get('time') ?? '')
    const id = crypto.randomUUID()
    const added = updateAgenda((current) => {
      const currentService = current.services.find((item) => item.id === service.id)
      const currentProfessional = current.professionals.find((item) => item.id === professional.id)
      if (!currentService || !currentProfessional || !availableTimes(current, currentProfessional, currentService, date).includes(time)) return null
      const appointment: Appointment = { id, serviceId: service.id, professionalId: professional.id, date, time, duration: currentService.duration, status: 'pending' }
      return { ...current, appointments: [...current.appointments, appointment] }
    })
    setNotice(added ? `${words.booked[locale]} ${formatDate(date, locale)} · ${time}` : words.unavailable[locale])
  }

  return (
    <section className="agenda-booking" aria-labelledby="booking-title">
      <div><CalendarDays size={32} /><h2 id="booking-title">{words.booking[locale]}</h2><p>{words.disclosure[locale]}</p></div>
      <form className="demo-form" onSubmit={book}>
        <label>{words.service[locale]}<select value={service.id} onChange={(event) => { setService(event.target.value); setNotice('') }}>{state.services.map((item) => <option key={item.id} value={item.id}>{item.name[locale]} · {item.duration} min</option>)}</select></label>
        <label>{words.professional[locale]}<select value={professional.id} onChange={(event) => { setProfessional(event.target.value); setNotice('') }}>{state.professionals.map((item) => <option key={item.id} value={item.id}>{item.name[locale]}</option>)}</select></label>
        <label>{words.day[locale]}<input type="date" min={dateKey()} value={date} onChange={(event) => { setDate(event.target.value); setNotice('') }} required /></label>
        {date && (times.length ? <fieldset className="agenda-slots"><legend>{words.slot[locale]}</legend>
          {times.map((time) => <label key={time}><input type="radio" name="time" value={time} required /><span>{time}</span></label>)}
        </fieldset> : <p role="status">{words.noTimes[locale]}</p>)}
        <button className="demo-button" type="submit" disabled={!times.length}>{words.submit[locale]}</button>
        <p className="demo-output" role="status">{notice}</p>
      </form>
    </section>
  )
}

function Calendar({ state, locale, selected, onSelect }: { state: AgendaState; locale: Locale; selected: string; onSelect: (date: string) => void }) {
  const [month, setMonth] = useState(() => parseDay(dateKey()))
  const year = month.getFullYear()
  const monthNumber = month.getMonth()
  const start = new Date(year, monthNumber, 1).getDay()
  const days = new Date(year, monthNumber + 1, 0).getDate()
  const label = new Intl.DateTimeFormat(browserLocale(locale), { month: 'long', year: 'numeric' }).format(month)
  return (
    <section className="agenda-panel" aria-labelledby="calendar-title">
      <h3 id="calendar-title"><CalendarDays size={20} />{words.calendar[locale]}</h3>
      <div className="calendar-controls">
        <button type="button" aria-label={words.previous[locale]} onClick={() => setMonth(new Date(year, monthNumber - 1, 1))}><ChevronLeft size={18} /></button>
        <strong aria-live="polite">{label}</strong>
        <button type="button" aria-label={words.next[locale]} onClick={() => setMonth(new Date(year, monthNumber + 1, 1))}><ChevronRight size={18} /></button>
      </div>
      <div className="calendar-grid">
        {week.map((day) => <span key={day.pt}>{day[locale]}</span>)}
        {Array.from({ length: start }, (_, index) => <span key={`empty-${index}`} />)}
        {Array.from({ length: days }, (_, index) => {
          const number = index + 1
          const key = dateKey(new Date(year, monthNumber, number))
          const busy = state.appointments.some((item) => item.date === key && item.status !== 'cancelled')
          return <button type="button" key={key} className={busy ? 'calendar-busy' : undefined} aria-label={`${number} · ${formatDate(key, locale)}`} aria-pressed={key === selected} onClick={() => onSelect(key)}>{number}{busy && <span />}</button>
        })}
      </div>
    </section>
  )
}

function AdminSettings({ state, locale }: { state: AgendaState; locale: Locale }) {
  const [professionalId, setProfessional] = useState(state.professionals[0].id)
  const [feedback, setFeedback] = useState('')
  const professional = state.professionals.find((item) => item.id === professionalId) ?? state.professionals[0]

  function add(event: FormEvent<HTMLFormElement>, type: 'service' | 'professional') {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const value = String(values.get('name') ?? '').trim()
    if (!value) { setFeedback(words.invalidName[locale]); return }
    const id = crypto.randomUUID()
    const name = local(value, value)
    const duration = Number(values.get('duration'))
    updateAgenda((current) => type === 'service'
      ? { ...current, services: [...current.services, { id, name, duration }] }
      : { ...current, professionals: [...current.professionals, { id, name, days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' }] })
    if (type === 'professional') setProfessional(id)
    setFeedback((type === 'service' ? words.savedService : words.savedProfessional)[locale])
    form.reset()
  }

  function saveHours(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const start = String(data.get('start'))
    const end = String(data.get('end'))
    const days = data.getAll('days').map(Number)
    if (!days.length || !(minutes(start) < minutes(end))) { setFeedback(words.invalidHours[locale]); return }
    updateAgenda((current) => ({ ...current, professionals: current.professionals.map((item) => item.id === professional.id ? { ...item, start, end, days } : item) }))
    setFeedback(words.savedHours[locale])
  }

  return (
    <div className="agenda-settings">
      <section className="agenda-panel">
        <h3><Settings size={20} />{words.services[locale]}</h3>
        <ul>{state.services.map((item) => <li key={item.id}>{item.name[locale]} · {item.duration} min</li>)}</ul>
        <form className="demo-form" aria-label={words.addService[locale]} onSubmit={(event) => add(event, 'service')}>
          <label>{words.name[locale]}<input name="name" maxLength={48} required /></label>
          <label>{words.duration[locale]}<input name="duration" type="number" min={15} max={180} step={15} defaultValue={30} required /></label>
          <button className="demo-button" type="submit">{words.addService[locale]}</button>
        </form>
      </section>
      <section className="agenda-panel">
        <h3><Users size={20} />{words.team[locale]}</h3>
        <form className="demo-form" aria-label={words.addProfessional[locale]} onSubmit={(event) => add(event, 'professional')}>
          <label>{words.name[locale]}<input name="name" maxLength={48} required /></label>
          <button className="demo-button" type="submit">{words.addProfessional[locale]}</button>
        </form>
        <label>{words.professional[locale]}<select value={professional.id} onChange={(event) => setProfessional(event.target.value)}>{state.professionals.map((item) => <option key={item.id} value={item.id}>{item.name[locale]}</option>)}</select></label>
        <form className="demo-form" key={[professional.id, professional.start, professional.end, professional.days.join()].join('/')} aria-label={words.saveHours[locale]} onSubmit={saveHours}>
          <fieldset className="agenda-slots"><legend>{words.days[locale]}</legend>{week.map((day, index) => <label key={day.pt}><input type="checkbox" name="days" value={index} defaultChecked={professional.days.includes(index)} /><span>{day[locale]}</span></label>)}</fieldset>
          <div className="hours-range"><label>{words.start[locale]}<input type="time" name="start" defaultValue={professional.start} required /></label><label>{words.end[locale]}<input type="time" name="end" defaultValue={professional.end} required /></label></div>
          <button className="demo-button" type="submit">{words.saveHours[locale]}</button>
        </form>
      </section>
      <p className="demo-output" role="status">{feedback}</p>
    </div>
  )
}

function Dashboard({ state, locale }: { state: AgendaState; locale: Locale }) {
  const [selected, setSelected] = useState('')
  const [notice, setNotice] = useState('')
  const statusesList = Object.keys(statuses) as Status[]
  const bookings = state.appointments.filter((item) => !selected || item.date === selected)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const counts = [{ label: words.today[locale], value: state.appointments.filter((item) => item.date === dateKey()).length },
    ...statusesList.map((status) => ({ label: statuses[status][locale], value: state.appointments.filter((item) => item.status === status).length }))]

  function changeStatus(id: string, status: Status) {
    const saved = updateAgenda((current) => {
      const item = current.appointments.find((appointment) => appointment.id === id)
      if (!item || (status !== 'cancelled' && conflicts(current, item))) return null
      return { ...current, appointments: current.appointments.map((appointment) => appointment.id === id ? { ...appointment, status } : appointment) }
    })
    setNotice((saved ? words.updated : words.conflicts)[locale])
  }

  return (
    <section className="agenda-dashboard" aria-labelledby="agenda-admin-title">
      <h2 id="agenda-admin-title">{words.title[locale]}</h2>
      <dl className="agenda-metrics">{counts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="agenda-main-grid">
        <Calendar state={state} locale={locale} selected={selected} onSelect={setSelected} />
        <section className="agenda-panel">
          <h3><ClipboardList size={20} />{words.list[locale]}</h3>
          {selected && <div className="agenda-filter"><span>{formatDate(selected, locale)}</span><button type="button" onClick={() => setSelected('')}>{words.all[locale]}</button></div>}
          {!bookings.length && <p>{words.noBookings[locale]}</p>}
          <ul className="appointment-list" role="list">{bookings.map((item) => {
            const service = state.services.find(({ id }) => id === item.serviceId)?.name[locale]
            const professional = state.professionals.find(({ id }) => id === item.professionalId)?.name[locale]
            return <li key={item.id}><div><strong>{service}</strong><p>{professional} · {formatDate(item.date, locale)} · {item.time}</p></div>
              <label>{words.status[locale]}<select aria-label={`${words.status[locale]} · ${service} · ${item.time}`} value={item.status} onChange={(event) => changeStatus(item.id, event.target.value as Status)}>{statusesList.map((status) => <option key={status} value={status}>{statuses[status][locale]}</option>)}</select></label>
            </li>
          })}</ul>
          <p className="demo-output" role="status">{notice}</p>
        </section>
      </div>
      <AdminSettings state={state} locale={locale} />
    </section>
  )
}

export function SmartAgenda({ locale }: { locale: Locale }) {
  const [admin, setAdmin] = useState(false)
  const raw = useSyncExternalStore(subscribeAgenda, readAgenda, getServerSnapshot)
  const state = useMemo(() => parseAgenda(raw), [raw])
  return (
    <div className="demo-shell theme-agenda">
      <DemoHeader name="Smart Agenda" locale={locale} />
      <main className="demo-wrap agenda-wrap">
        <div className="agenda-intro"><h1>{words.headline[locale]}</h1><p>{words.intro[locale]}</p></div>
        <div className="agenda-switch">
          <button type="button" className="demo-button" aria-pressed={!admin} onClick={() => setAdmin(false)}>{words.customer[locale]}</button>
          <button type="button" className="demo-button" aria-pressed={admin} onClick={() => setAdmin(true)}>{words.admin[locale]}</button>
        </div>
        {admin ? <Dashboard state={state} locale={locale} /> : <CustomerBooking state={state} locale={locale} />}
      </main>
      <footer className="demo-footer"><div className="demo-wrap"><strong>Smart Agenda</strong><p>{words.disclosure[locale]}</p></div></footer>
    </div>
  )
}
