// Abre o pacote cifrado (AES-GCM) com a chave derivada da senha. A senha nunca fica guardada, so a chave, neste aparelho.
const SAL = 'qERm4ZyF1CgEuKiYKwtu+w==', VOLTAS = 600000, PACOTE = './pacote-417560eef2.bin', K = 'arcanos.portao.v1';
const $ = s => document.querySelector(s), portao = $('#portao'), campo = $('#senha'), aviso = $('#portao [role=alert]'), botao = $('#portao button');
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), paraB64 = b => btoa(String.fromCharCode(...b));
const limpar = s => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
// O convite de instalacao chega antes de o aplicativo abrir: guarda para ele
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.conviteInstalar = e; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
let baixado; const pacote = () => baixado ??= fetch(PACOTE).then(r => { if (!r.ok) throw Error('rede'); return r.arrayBuffer(); }).catch(e => { baixado = undefined; throw e; });
const derivar = async s => new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: deB64(SAL), iterations: VOLTAS }, await crypto.subtle.importKey('raw', new TextEncoder().encode(limpar(s)), 'PBKDF2', false, ['deriveBits']), 256));
/** Devolve false quando a chave nao abre; erro de rede sobe */
async function abrir(chave) {
  const dados = await pacote(); let claro;
  try { claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dados.slice(0, 12) }, await crypto.subtle.importKey('raw', chave, 'AES-GCM', false, ['decrypt']), dados.slice(12)); } catch { return false; }
  const { js, css } = JSON.parse(await new Response(new Blob([claro]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  const e = document.createElement('style'); e.textContent = css; document.head.append(e);
  const u = URL.createObjectURL(new Blob([js], { type: 'text/javascript' })); await import(u); URL.revokeObjectURL(u); portao.remove(); return true;
}
const mostrar = t => { portao.hidden = false; aviso.textContent = t ?? ''; campo.focus(); };
const REDE = 'Não consegui baixar o portal. Confira a internet e tente de novo.';
$('#portao form').addEventListener('submit', async e => {
  e.preventDefault(); botao.disabled = true; botao.textContent = 'Abrindo'; aviso.textContent = '';
  try { const c = await derivar(campo.value); if (await abrir(c)) { try { localStorage.setItem(K, paraB64(c)); } catch { /* sem armazenamento */ } return; } mostrar('Essa senha não abre o portal. Confira e tente de novo.'); campo.select(); } catch { mostrar(REDE); }
  botao.disabled = false; botao.textContent = 'Entrar';
});
let g = null; try { g = localStorage.getItem(K); } catch { /* sem armazenamento */ }
if (!g) mostrar(); else try { if (!await abrir(deB64(g))) { localStorage.removeItem(K); mostrar('A senha mudou. Digite a nova.'); } } catch { mostrar(REDE); }
