import { local } from '../commercial'
import type { Locale } from '../content'

export const statuses = {
  pending: local('Pendente', 'Pending'),
  confirmed: local('Confirmado', 'Confirmed'),
  completed: local('Concluído', 'Completed'),
  cancelled: local('Cancelado', 'Cancelled'),
}
export type Status = keyof typeof statuses
export type Appointment = { id: string; serviceId: string; professionalId: string; date: string; time: string; duration: number; status: Status }
export type Service = { id: string; name: Record<Locale, string>; duration: number }
export type Professional = { id: string; name: Record<Locale, string>; days: number[]; start: string; end: string }
export type AgendaState = { services: Service[]; professionals: Professional[]; appointments: Appointment[] }

export function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function parseDay(value: string) {
  return new Date(`${value}T12:00:00`)
}

export function minutes(value: string) {
  const [hour, minute] = value.split(':').map(Number)
  return hour * 60 + minute
}

function asTime(value: number) {
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

export function conflicts(state: AgendaState, booking: Appointment) {
  const from = minutes(booking.time)
  return state.appointments.some((item) => item.id !== booking.id && item.status !== 'cancelled' &&
    item.professionalId === booking.professionalId && item.date === booking.date &&
    from < minutes(item.time) + item.duration && from + booking.duration > minutes(item.time))
}

export function availableTimes(state: AgendaState, professional: Professional, service: Service, date: string) {
  if (!date || date < dateKey() || !professional.days.includes(parseDay(date).getDay())) return []
  const now = new Date()
  const minimum = date === dateKey(now) ? now.getHours() * 60 + now.getMinutes() + 1 : 0
  const slots = []
  for (let start = minutes(professional.start); start + service.duration <= minutes(professional.end); start += 30) {
    const time = asTime(start)
    if (start >= minimum && !conflicts(state, { id: '', serviceId: service.id, professionalId: professional.id, date, time, duration: service.duration, status: 'pending' })) slots.push(time)
  }
  return slots
}

export function seedAgenda(): AgendaState {
  const today = dateKey()
  const days = [1, 2, 3, 4, 5, 6]
  return {
    services: [{ id: 'consult', name: local('Consulta inicial', 'Introductory consultation'), duration: 30 }, { id: 'return', name: local('Acompanhamento', 'Follow-up'), duration: 60 }],
    professionals: [
      { id: 'team-a', name: local('Equipe Alfa', 'Team Alpha'), days, start: '09:00', end: '17:00' },
      { id: 'team-b', name: local('Equipe Beta', 'Team Beta'), days, start: '10:00', end: '18:00' },
    ],
    appointments: [
      { id: 'example-a', date: today, time: '09:00', serviceId: 'consult', professionalId: 'team-a', duration: 30, status: 'confirmed' },
      { id: 'example-b', date: today, time: '11:00', serviceId: 'return', professionalId: 'team-b', duration: 60, status: 'completed' },
    ],
  }
}

const storageKey = 'portfolio-smart-agenda-v1'
const eventName = 'portfolio-agenda-change'
let temporary = ''

export function readAgenda() {
  try { return localStorage.getItem(storageKey) ?? temporary } catch { return temporary }
}

export function subscribeAgenda(listener: () => void) {
  window.addEventListener('storage', listener)
  window.addEventListener(eventName, listener)
  return () => {
    window.removeEventListener('storage', listener)
    window.removeEventListener(eventName, listener)
  }
}

export function parseAgenda(raw: string): AgendaState {
  try {
    const state = JSON.parse(raw)
    if (Array.isArray(state.services) && Array.isArray(state.professionals) && Array.isArray(state.appointments) &&
      state.services.length && state.professionals.length) return state
  } catch { /* Use demonstration fixtures when stored data is absent or invalid. */ }
  return seedAgenda()
}

export function updateAgenda(update: (state: AgendaState) => AgendaState | null) {
  const next = update(parseAgenda(readAgenda()))
  if (!next) return false
  temporary = JSON.stringify(next)
  try { localStorage.setItem(storageKey, temporary) } catch { /* In-memory state still works when storage is unavailable. */ }
  window.dispatchEvent(new Event(eventName))
  return true
}
