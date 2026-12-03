/*
 * AIBeck — conector do Claude para o AIBeck OS (CRM) + WhatsApp.
 *
 * É um servidor MCP (Streamable HTTP, sem estado) que roda como função do Netlify.
 * No Claude: Configurações → Conectores → Adicionar conector personalizado, com a URL
 *   https://aibeck.com.br/mcp/<AIBECK_MCP_TOKEN>
 *
 * Ferramentas:
 *   criar_proposta        cria (ou reaproveita) o cliente e a oportunidade no CRM e avisa no WhatsApp
 *   ver_pipeline          lista as oportunidades abertas, com valor e chance de fechar
 *   atualizar_oportunidade muda etapa, valor, chance, previsão ou próxima ação de uma oportunidade
 *
 * Variáveis de ambiente (Netlify → Project configuration → Environment variables):
 *   FIREBASE_SERVICE_ACCOUNT  (já existe, usada pelo formulário do site)
 *   AIBECK_OWNER_UID          (opcional, já existe)
 *   AIBECK_MCP_TOKEN          segredo longo e aleatório que vai na URL do conector (obrigatória)
 *   WHATSAPP_TOKEN            token permanente da API oficial da Meta
 *   WHATSAPP_PHONE_ID         ID do número de envio (Meta → WhatsApp → API Setup)
 *   WHATSAPP_TO               número que recebe o aviso, só dígitos com DDI (ex.: 5524992239947)
 *   WHATSAPP_TEMPLATE         (opcional) nome de um template aprovado com 1 variável {{1}};
 *                             sem template, a Meta só entrega se houve conversa nas últimas 24h
 */
import { timingSafeEqual } from 'node:crypto';
import { fromFs, toFs, accessToken } from './submission-created.mjs';

const COLLECTION = 'aibeck_private';
const MAX_BYTES = 850000;
const id = () => Math.random().toString(36).slice(2, 11);
const isoDay = (d = new Date()) => new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 10);
const brl = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const CLOSED = /ganh|perd|fechad|cancel|entreg/i;

/* ---------- leitura e escrita do documento único do CRM ---------- */
async function crm(env, fetchImpl = fetch) {
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const base = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
  const auth = { Authorization: `Bearer ${await accessToken(sa, fetchImpl)}` };
  let uid = (env.AIBECK_OWNER_UID || '').trim();
  if (!uid) {
    const r = await fetchImpl(`${base}/${COLLECTION}?pageSize=5&mask.fieldPaths=revision`, { headers: auth });
    const docs = (await r.json()).documents || [];
    if (docs.length !== 1) throw new Error(`Defina AIBECK_OWNER_UID: encontrei ${docs.length} documentos.`);
    uid = docs[0].name.split('/').pop();
  }
  const url = `${base}/${COLLECTION}/${uid}`;
  const read = async () => {
    const r = await fetchImpl(url, { headers: auth });
    if (!r.ok) throw new Error('Não foi possível ler o CRM: ' + r.status);
    const doc = await r.json();
    const state = fromFs(doc.fields?.state);
    if (!state || state.version !== 3 || !Array.isArray(state.deals) || !Array.isArray(state.clients)) throw new Error('Estrutura do CRM não reconhecida.');
    return { doc, state, revision: Number(doc.fields?.revision?.integerValue || 0) };
  };
  // mutate(state) altera o estado e devolve o resultado; repete se o CRM salvou no meio
  const update = async mutate => {
    for (let attempt = 1; attempt <= 5; attempt++) {
      const { doc, state, revision } = await read();
      const result = mutate(state);
      if (Buffer.byteLength(JSON.stringify(state)) > MAX_BYTES) throw new Error('CRM perto do limite de 1 MiB; nada gravado.');
      const body = { fields: { revision: toFs(revision + 1), state: toFs(state), updatedAt: { timestampValue: new Date().toISOString() } } };
      const w = await fetchImpl(`${url}?currentDocument.updateTime=${encodeURIComponent(doc.updateTime)}`, { method: 'PATCH', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (w.ok) return result;
      if (![400, 409, 412].includes(w.status)) throw new Error('Falha ao gravar no CRM: ' + w.status);
      await new Promise(res => setTimeout(res, 400 * attempt));
    }
    throw new Error('O CRM estava sendo editado; tente de novo em instantes.');
  };
  return { read, update };
}

/* etapa "proposta" que o próprio CRM já usa; se não achar, usa "Proposta enviada" */
function proposalStage(state) {
  const known = [...new Set([...(state.stages || state.settings?.stages || []).map(s => s.name || s), ...state.deals.map(d => d.stage)].filter(Boolean))];
  return known.find(s => /proposta/i.test(s)) || 'Proposta enviada';
}

/* ---------- WhatsApp (API oficial da Meta) ---------- */
async function whatsapp(text, env, fetchImpl = fetch) {
  if (!env.WHATSAPP_TOKEN || !env.WHATSAPP_PHONE_ID || !env.WHATSAPP_TO) return 'WhatsApp não configurado (faltam variáveis no Netlify).';
  const to = env.WHATSAPP_TO.replace(/\D/g, '');
  const msg = env.WHATSAPP_TEMPLATE
    ? { messaging_product: 'whatsapp', to, type: 'template', template: { name: env.WHATSAPP_TEMPLATE, language: { code: 'pt_BR' }, components: [{ type: 'body', parameters: [{ type: 'text', text: text.replace(/\n+/g, ' · ').slice(0, 1000) }] }] } }
    : { messaging_product: 'whatsapp', to, type: 'text', text: { body: text } };
  const r = await fetchImpl(`https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_ID}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(msg) });
  if (r.ok) return 'Aviso enviado no WhatsApp.';
  const err = (await r.text()).slice(0, 300);
  return `WhatsApp recusou (${r.status}): ${err}`;
}

/* ---------- ferramentas ---------- */
const TOOLS = [
  {
    name: 'criar_proposta',
    description: 'Registra uma proposta no AIBeck OS (cria o cliente se não existir e a oportunidade na etapa de proposta) e envia o resumo no WhatsApp do Frederico.',
    inputSchema: {
      type: 'object', required: ['empresa', 'valor'],
      properties: {
        empresa: { type: 'string', description: 'Nome da empresa cliente' },
        valor: { type: 'number', description: 'Valor da proposta em reais (implantação/total)' },
        mensalidade: { type: 'number', description: 'Mensalidade em reais, se houver' },
        probabilidade: { type: 'number', description: 'Chance de fechar, de 0 a 100' },
        previsao_fechamento: { type: 'string', description: 'Data prevista de fechamento, AAAA-MM-DD' },
        servico: { type: 'string', description: 'O que está sendo proposto (CRM, site, IA, automação...)' },
        contato: { type: 'string', description: 'Nome da pessoa de contato' },
        telefone: { type: 'string' },
        proxima_acao: { type: 'string' },
        observacoes: { type: 'string' },
        enviar_whatsapp: { type: 'boolean', description: 'Padrão: true' },
      },
    },
  },
  {
    name: 'ver_pipeline',
    description: 'Lista as oportunidades abertas do AIBeck OS com etapa, valor, chance e previsão, e o total ponderado.',
    inputSchema: { type: 'object', properties: { empresa: { type: 'string', description: 'Filtrar por empresa (opcional)' } } },
  },
  {
    name: 'atualizar_oportunidade',
    description: 'Atualiza uma oportunidade existente, localizada pelo nome da empresa ou pelo id.',
    inputSchema: {
      type: 'object',
      properties: {
        empresa: { type: 'string' }, id: { type: 'string' },
        etapa: { type: 'string' }, valor: { type: 'number' }, probabilidade: { type: 'number' },
        previsao_fechamento: { type: 'string' }, proxima_acao: { type: 'string' }, observacao: { type: 'string' },
        enviar_whatsapp: { type: 'boolean', description: 'Padrão: false' },
      },
    },
  },
];

async function callTool(name, a, env, fetchImpl = fetch) {
  const db = await crm(env, fetchImpl);
  const today = isoDay();

  if (name === 'criar_proposta') {
    if (!a.empresa || !(Number(a.valor) >= 0)) throw new Error('Informe empresa e valor.');
    const prob = Math.max(0, Math.min(100, Math.round(a.probabilidade ?? 50)));
    const res = await db.update(state => {
      let client = state.clients.find(c => norm(c.name) === norm(a.empresa));
      if (!client) {
        client = { id: id(), name: a.empresa.trim(), contact: a.contato || '', email: '', phone: a.telefone || '', segment: '', status: 'Prospect', created: today, notes: 'Criado pelo Claude.' };
        state.clients.push(client);
      }
      const stage = proposalStage(state);
      const notes = [a.servico && `Serviço: ${a.servico}`, a.mensalidade && `Mensalidade: ${brl(a.mensalidade)}`, a.previsao_fechamento && `Previsão de fechamento: ${a.previsao_fechamento}`, a.observacoes].filter(Boolean).join('\n');
      const deal = { id: id(), clientId: client.id, title: `${a.servico || 'Proposta'} · ${client.name}`, stage, value: Number(a.valor), probability: prob, serviceId: '', owner: 'Diretoria', source: 'Claude', nextAction: a.proxima_acao || 'Acompanhar proposta', nextDate: a.previsao_fechamento || today, expectedClose: a.previsao_fechamento || '', monthly: a.mensalidade || 0, created: today, notes, priority: prob >= 70 ? 'Alta' : 'Média' };
      state.deals.push(deal);
      (state.activities ||= []).unshift({ id: id(), clientId: client.id, dealId: deal.id, type: 'Proposta', description: `Proposta de ${brl(deal.value)} registrada pelo Claude.`, date: today, nextDate: deal.nextDate });
      return { deal, client };
    });
    const text = `📄 *Nova proposta — ${res.client.name}*\nValor: ${brl(res.deal.value)}${a.mensalidade ? ` + ${brl(a.mensalidade)}/mês` : ''}\nChance: ${res.deal.probability}%${a.previsao_fechamento ? `\nPrevisão: ${a.previsao_fechamento.split('-').reverse().join('/')}` : ''}${a.servico ? `\nServiço: ${a.servico}` : ''}\nEtapa: ${res.deal.stage}`;
    const wa = a.enviar_whatsapp === false ? 'WhatsApp não enviado (pedido).' : await whatsapp(text, env, fetchImpl);
    return `Proposta registrada no AIBeck OS (id ${res.deal.id}).\n${text.replace(/\*/g, '')}\n${wa}`;
  }

  if (name === 'ver_pipeline') {
    const { state } = await db.read();
    const byId = Object.fromEntries(state.clients.map(c => [c.id, c]));
    const open = state.deals.filter(d => !CLOSED.test(d.stage || '')).filter(d => !a.empresa || norm(byId[d.clientId]?.name).includes(norm(a.empresa)));
    if (!open.length) return 'Nenhuma oportunidade aberta.';
    const lines = open.map(d => `• ${byId[d.clientId]?.name || '?'} — ${d.stage} — ${brl(d.value)} — ${d.probability ?? '?'}%${d.expectedClose ? ` — prev. ${d.expectedClose}` : ''} (id ${d.id})`);
    const total = open.reduce((s, d) => s + Number(d.value || 0), 0);
    const pond = open.reduce((s, d) => s + Number(d.value || 0) * (Number(d.probability || 0) / 100), 0);
    return `${lines.join('\n')}\n\n${open.length} abertas · total ${brl(total)} · ponderado ${brl(pond)}`;
  }

  if (name === 'atualizar_oportunidade') {
    const res = await db.update(state => {
      const byId = Object.fromEntries(state.clients.map(c => [c.id, c]));
      let deal = a.id && state.deals.find(d => d.id === a.id);
      if (!deal && a.empresa) {
        const hits = state.deals.filter(d => !CLOSED.test(d.stage || '') && norm(byId[d.clientId]?.name).includes(norm(a.empresa)));
        if (hits.length > 1) throw new Error(`Há ${hits.length} oportunidades abertas para "${a.empresa}"; informe o id.`);
        deal = hits[0];
      }
      if (!deal) throw new Error('Oportunidade não encontrada.');
      if (a.etapa) deal.stage = a.etapa;
      if (a.valor != null) deal.value = Number(a.valor);
      if (a.probabilidade != null) deal.probability = Math.max(0, Math.min(100, Math.round(a.probabilidade)));
      if (a.previsao_fechamento) deal.expectedClose = deal.nextDate = a.previsao_fechamento;
      if (a.proxima_acao) deal.nextAction = a.proxima_acao;
      if (a.observacao) deal.notes = [deal.notes, `${today}: ${a.observacao}`].filter(Boolean).join('\n');
      (state.activities ||= []).unshift({ id: id(), clientId: deal.clientId, dealId: deal.id, type: 'Atualização', description: 'Oportunidade atualizada pelo Claude.', date: today, nextDate: deal.nextDate || '' });
      return { deal, client: byId[deal.clientId] };
    });
    const text = `🔄 *${res.client?.name || 'Oportunidade'}* — ${res.deal.stage} — ${brl(res.deal.value)} — ${res.deal.probability}%`;
    const wa = a.enviar_whatsapp ? '\n' + await whatsapp(text, env, fetchImpl) : '';
    return `Atualizado: ${text.replace(/\*/g, '')}${wa}`;
  }
  throw new Error('Ferramenta desconhecida: ' + name);
}

/* ---------- protocolo MCP (JSON-RPC sobre HTTP) ---------- */
function tokenOk(given, expected) {
  if (!expected || expected.length < 24 || !given) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function handle(msg, env, fetchImpl = fetch) {
  const { id: rid, method, params } = msg;
  const ok = result => ({ jsonrpc: '2.0', id: rid, result });
  if (method === 'initialize') return ok({ protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'aibeck-os', version: '1.0.0' }, instructions: 'CRM da AIBeck. Use criar_proposta quando o Frederico pedir para registrar/mandar uma proposta.' });
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: TOOLS });
  if (method === 'tools/call') {
    try { return ok({ content: [{ type: 'text', text: await callTool(params.name, params.arguments || {}, env, fetchImpl) }] }); }
    catch (e) { return ok({ content: [{ type: 'text', text: 'Erro: ' + e.message }], isError: true }); }
  }
  if (rid === undefined) return null; // notificação
  return { jsonrpc: '2.0', id: rid, error: { code: -32601, message: 'Método não suportado' } };
}

export default async (req, context) => {
  const token = context?.params?.token || new URL(req.url).pathname.split('/').pop();
  if (!tokenOk(token, process.env.AIBECK_MCP_TOKEN)) return new Response('não autorizado', { status: 401 });
  if (req.method === 'GET') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (req.method === 'DELETE') return new Response(null, { status: 200 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido' } }, { status: 400 }); }
  const out = Array.isArray(body) ? (await Promise.all(body.map(m => handle(m, process.env)))).filter(Boolean) : await handle(body, process.env);
  if (!out || (Array.isArray(out) && !out.length)) return new Response(null, { status: 202 });
  return Response.json(out);
};

export const config = { path: '/mcp/:token' };
