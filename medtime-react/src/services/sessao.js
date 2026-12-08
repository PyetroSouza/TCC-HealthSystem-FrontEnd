export const EVENTO_SESSAO_EXPIRADA = 'medtime:sessao-expirada'

// Igual ao fetch, mas avisa o app quando uma requisição autenticada recebe 401
// (token expirado ou inválido), para encerrar a sessão em um único lugar.
export async function fetchApi(url, opcoes = {}) {
  const resposta = await fetch(url, opcoes)

  const enviouToken = new Headers(opcoes.headers).has('Authorization')

  if (resposta.status === 401 && enviouToken) {
    window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA))
  }

  return resposta
}
