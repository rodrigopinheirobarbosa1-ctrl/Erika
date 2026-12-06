import { chaveConfere } from '@/lib/ponte'
import { responderMcp } from '@/lib/ponte-mcp'

// Conector MCP do chat do Claude (claude.ai → Configurações → Conectores →
// Adicionar conector personalizado → https://www.erikadiaspsi.com.br/api/mcp/<PONTE_CHAVE>).
// HTTP sem estado: cada POST traz um pedido JSON-RPC (ou um lote) e recebe JSON.
export const maxDuration = 60

const json = (corpo: unknown, status = 200) => Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(requisicao: Request, { params }: { params: Promise<{ chave: string }> }) {
  const { chave } = await params
  if (!chaveConfere(chave)) return new Response('Não encontrado.', { status: 404 })
  let corpo: unknown
  try {
    corpo = await requisicao.json()
  } catch {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido.' } }, 400)
  }
  if (Array.isArray(corpo)) {
    const respostas = (await Promise.all(corpo.map((p) => responderMcp(p)))).filter(Boolean)
    return respostas.length ? json(respostas) : new Response(null, { status: 202 })
  }
  const resposta = await responderMcp(corpo as Parameters<typeof responderMcp>[0])
  return resposta ? json(resposta) : new Response(null, { status: 202 })
}

// Sem fluxo de eventos (SSE): o protocolo permite responder 405 aqui.
export async function GET(_r: Request, { params }: { params: Promise<{ chave: string }> }) {
  const { chave } = await params
  if (!chaveConfere(chave)) return new Response('Não encontrado.', { status: 404 })
  return new Response('Use POST.', { status: 405, headers: { Allow: 'POST' } })
}

export const DELETE = GET
