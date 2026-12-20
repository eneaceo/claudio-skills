// Lee el consumo que guarda la barra de estado y lo compara con un umbral.
// Uso, desde la raíz del proyecto: node consumo.mjs [umbral] [reserva]   (por defecto 85 y 0)
// La reserva son los puntos del límite de 5 h que puede gastar el siguiente ticket.
// Salida: 0 hay margen; 1 umbral alcanzado, o la reserva no cabe en el límite de 5 h; 2 sin datos.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const origen = resolve('.claude/consumo.json')
const umbral = Number(process.argv[2] ?? 85)
const reserva = Number(process.argv[3] ?? 0)
const porcentaje = valor => Number.isFinite(valor) && valor >= 0 && valor <= 100
if (!porcentaje(umbral) || !porcentaje(reserva) || process.argv.slice(2).some(arg => !arg.trim())) {
  console.log('Uso: node consumo.mjs [umbral] [reserva], los dos en puntos de 0 a 100.')
  process.exit(2)
}

let consumo
try {
  consumo = JSON.parse(readFileSync(origen, 'utf8'))
} catch {
  console.log(`Sin datos de consumo: no existe ${origen}. ¿Está activa la barra de estado?`)
  process.exit(2)
}

if (!consumo || typeof consumo.actualizado !== 'string') {
  console.log('Sin fecha de consumo.')
  process.exit(2)
}

const medidas = [
  ['contexto', consumo.contexto],
  ['límite de 5 h', consumo.cincoHoras],
  ['límite de 7 días', consumo.sieteDias],
].filter(([, valor]) => porcentaje(valor))

const antiguedad = Math.ceil((Date.now() - Date.parse(consumo.actualizado)) / 1000)
const texto = medidas.map(([nombre, valor]) => `${nombre} ${Math.round(valor)}%`).join(' · ')
console.log(`${texto || 'sin medidas'} (actualizado hace ${antiguedad} s; umbral ${umbral}%)`)

if (medidas.length === 0) process.exit(2)
if (!Number.isFinite(antiguedad) || antiguedad < 0 || antiguedad > 15 * 60) {
  console.log('Fecha inválida o datos de consumo caducados.')
  process.exit(2)
}

const superadas = medidas.filter(([, valor]) => valor >= umbral)
if (superadas.length > 0) {
  console.log(`Umbral alcanzado: ${superadas.map(([nombre]) => nombre).join(', ')}.`)
}

const sinMargen =
  reserva > 0 && typeof consumo.cincoHoras === 'number' && consumo.cincoHoras + reserva >= 100
if (sinMargen) {
  console.log(`Sin margen: otro ticket puede gastar ${reserva} puntos del límite de 5 h.`)
}

if (superadas.length > 0 || sinMargen) {
  // Claude Code da la hora de reinicio en segundos desde 1970.
  if (typeof consumo.reinicioCincoHoras === 'number' && (sinMargen || consumo.cincoHoras >= umbral)) {
    const hora = new Date(consumo.reinicioCincoHoras * 1000).toLocaleString('es-ES')
    console.log(`El límite de 5 h se reinicia: ${hora}.`)
  }
  process.exit(1)
}

if (reserva > 0 && !porcentaje(consumo.cincoHoras)) {
  console.log('Falta el consumo de 5 h para comprobar la reserva.')
  process.exit(2)
}
