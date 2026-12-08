export const EVENTO_SESSAO_EXPIRADA = 'medtime:sessao-expirada'

export async function fetchApi(url, opcoes = {}) {
  const resposta = await fetch(url, opcoes)

  const enviouToken = new Headers(opcoes.headers).has('Authorization')

  if (resposta.status === 401 && enviouToken) {
    window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA))
  }

  return resposta
}
