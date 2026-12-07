
import { API_URL } from '../config.js'

// Padroniza respostas da API e evita erros pouco claros quando o servidor
// demora, retorna texto inesperado ou a conexão falha.
async function requisicaoAutenticacao(url, opcoes, mensagemPadrao) {
  let resposta

  try {
    resposta = await fetch(url, opcoes)
  } catch (erro) {
    if (erro?.name === 'AbortError') {
      throw new Error('A solicitação foi cancelada.', { cause: erro })
    }

    throw new Error('Não foi possível conectar ao servidor do MedTime. Verifique sua conexão e tente novamente.', { cause: erro })
  }

  const texto = await resposta.text()
  let resultado = null

  if (texto) {
    try {
      resultado = JSON.parse(texto)
    } catch {
      if (resposta.ok) {
        throw new Error('O servidor retornou uma resposta inválida.')
      }
    }
  }

  if (!resposta.ok || resultado?.status === false) {
    const mensagem =
      resultado?.message ||
      resultado?.mensagem ||
      resultado?.error ||
      mensagemPadrao

    throw new Error(
      typeof mensagem === 'string'
        ? mensagem
        : `${mensagemPadrao} (HTTP ${resposta.status}).`
    )
  }

  return resultado
}

export async function cadastrarUsuarioAPI(dados) {
    let resposta

    try {
        resposta = await fetch(`${API_URL}/usuario`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dados)
        })
    } catch {
        throw new Error(
            'Não foi possível conectar ao servidor do MedTime.'
        )
    }

    const texto = await resposta.text()

    let resultado = null

    if (texto) {
        try {
            resultado = JSON.parse(texto)
        } catch {
            throw new Error(
                'O servidor retornou uma resposta inválida.'
            )
        }
    }

    // Algumas APIs retornam HTTP 200 com status: false.
    if (!resposta.ok || resultado?.status === false) {
        const mensagem =
            resultado?.message ||
            resultado?.mensagem ||
            resultado?.error ||
            'Não foi possível cadastrar o usuário.'

        throw new Error(
            typeof mensagem === 'string'
                ? mensagem
                : 'Verifique os dados informados.'
        )
    }

    return resultado
}


export async function entrarUsuarioAPI(dados) {
    let resposta
  
    try {
      resposta = await fetch(`${API_URL}/usuario/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: dados.email.trim().toLowerCase(),
          senha: dados.senha
        })
      })
    } catch {
      throw new Error('Não foi possível conectar ao servidor do MedTime.')
    }
  
    const resultado = await resposta.json().catch(() => null)
  
    if (!resposta.ok) {
      if (resposta.status === 401) {
        throw new Error('E-mail ou senha inválidos.')
      }
  
      if (resposta.status === 403 && resultado?.conta_desativada) {
        const erro = new Error('Esta conta está desativada.')
        erro.code = 'CONTA_DESATIVADA'
        throw erro
      }

      if (resposta.status === 403) {
        throw new Error(
          resultado?.message || 'Sua conta não possui acesso autorizado.'
        )
      }
  
      throw new Error(
        resultado?.message || 'Não foi possível realizar o login.'
      )
    }
  
    if (!resultado?.id || !resultado?.jwt) {
      throw new Error('O servidor retornou dados de autenticação incompletos.')
    }
  
    return resultado
  }
  

export async function reativarContaAPI(dados) {
  if (!dados?.email || !dados?.senha) {
    throw new Error('Informe seu e-mail e sua senha para reativar a conta.')
  }

  const usuario = await requisicaoAutenticacao(
    `${API_URL}/usuario/reativar`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: dados.email.trim().toLowerCase(),
        senha: dados.senha
      })
    },
    'Não foi possível reativar sua conta.'
  )

  if (!usuario?.id || !usuario?.jwt) {
    throw new Error('O servidor não retornou os dados necessários para iniciar sua sessão.')
  }

  return usuario
}

export async function solicitarCodigoVerificacao(email) {
  return requisicaoAutenticacao(
    `${API_URL}/codigo_verificacao_email/gerar`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase()
      })
    },
    'Não foi possível enviar o código de verificação.'
  )
}

const URL_RECUPERACAO =
  `${API_URL}/codigo_verificacao_email`

export async function solicitarCodigoRecuperacao(email) {
  return requisicaoAutenticacao(
    `${URL_RECUPERACAO}/redefinir_senha/gerar`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase()
      })
    },
    'Não foi possível solicitar a recuperação de senha.'
  )
}

export async function redefinirSenhaAPI({
  email,
  codigo,
  novaSenha
}) {
  return requisicaoAutenticacao(
    `${URL_RECUPERACAO}/redefinir_senha`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        codigo,
        nova_senha: novaSenha
      })
    },
    'Não foi possível redefinir a senha.'
  )
}

export async function entrarComGoogleAPI(tokenGoogle) {
  const resposta = await fetch(
    `${API_URL}/usuario/google/login`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token: tokenGoogle
      })
    }
  )

  const resultado = await resposta.json().catch(() => null)

  if (!resposta.ok || resultado?.status === false) {
    const erro = new Error(
      resultado?.message || 'Erro ao entrar com Google.'
    )

    if (resultado?.conta_desativada) {
      erro.code = 'CONTA_DESATIVADA'
    }

    throw erro
  }

  if (resultado?.response?.cadastro_necessario) {
    return {
      cadastroNecessario: true,
      dadosGoogle: {
        nome: resultado.response.nome,
        email: resultado.response.email,
        foto: resultado.response.foto
      }
    }
  }

  const usuario = resultado?.response

  if (!usuario?.id || !usuario?.jwt) {
    throw new Error('Resposta de autenticação incompleta.')
  }

  return {
    cadastroNecessario: false,
    usuario
  }
}

export async function reativarContaGoogleAPI(tokenGoogle) {
  if (!tokenGoogle) {
    throw new Error('Não foi possível validar sua conta Google. Tente novamente.')
  }

  const resultado = await requisicaoAutenticacao(
    `${API_URL}/usuario/google/reativar`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token: tokenGoogle
      })
    },
    'Não foi possível reativar sua conta Google.'
  )

  const usuario = resultado?.response

  if (!usuario?.id || !usuario?.jwt) {
    throw new Error('O servidor não retornou os dados necessários para iniciar sua sessão.')
  }

  return usuario
}

export async function atualizarPerfilAPI(id, token, dados) {
  if (!id || !token) {
    throw new Error('Sessão não autenticada. Entre novamente para editar seu perfil.')
  }

  return requisicaoAutenticacao(
    `${API_URL}/usuario/${id}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        usuario: dados
      })
    },
    'Não foi possível atualizar seu perfil.'
  )
}


export async function desativarContaAPI(id, token) {
  if (!id || !token) {
    throw new Error('Sessão não autenticada. Entre novamente para continuar.')
  }

  return requisicaoAutenticacao(
    `${API_URL}/usuario/${id}/desativar`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    'Não foi possível desativar sua conta.'
  )
}

export async function cadastrarUsuarioGoogleAPI(dados) {
  let resposta

  try {
    resposta = await fetch(
      `${API_URL}/usuario/google/cadastro`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dados)
      }
    )
  } catch {
    throw new Error(
      'Não foi possível conectar ao servidor do MedTime.'
    )
  }

  const resultado = await resposta.json().catch(() => null)

  if (!resposta.ok || resultado?.status === false) {
    throw new Error(
      resultado?.message ||
      'Não foi possível cadastrar sua conta Google.'
    )
  }

  if (resultado?.response?.login_necessario) {
    throw new Error(
      resultado.response.tipo_login === 'tradicional'
        ? 'Este e-mail já possui uma conta convencional. Entre com sua senha para continuar.'
        : 'Esta conta Google já está cadastrada. Faça login.'
    )
  }

  if (!resultado?.response?.id) {
    throw new Error(
      'O servidor não confirmou a criação da conta Google.'
    )
  }

  return resultado
}
