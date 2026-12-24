import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { ehHorario } from '@/lib/caixa-instagram'
import { rodarRotina } from '@/lib/caixa-instagram-servidor'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

/** A Vercel chama com "Authorization: Bearer CRON_SECRET" (horários no vercel.json). Sem a variável, ninguém entra. */
function autorizado(req: Request): boolean {
  const segredo = process.env.CRON_SECRET
  if (!segredo) return false
  const a = Buffer.from(req.headers.get('authorization') ?? '')
  const b = Buffer.from('Bearer ' + segredo)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function GET(req: Request, { params }: { params: Promise<{ turno: string }> }) {
  if (!autorizado(req)) return NextResponse.json({ erro: 'Sem permissão.' }, { status: 401 })
  const { turno } = await params
  if (!ehHorario(turno)) return NextResponse.json({ erro: 'Horário desconhecido.' }, { status: 404 })
  const r = await rodarRotina(turno)
  return NextResponse.json(r, { status: r.ok ? 200 : 502, headers: { 'cache-control': 'no-store' } })
}
