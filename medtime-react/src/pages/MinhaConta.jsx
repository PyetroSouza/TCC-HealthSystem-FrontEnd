import { useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { toast } from 'sonner'
import { useAuth } from '../hooks/useAuth.js'
import { atualizarPerfilAPI, desativarContaAPI } from '../services/authService.js'
import { ArrowLeft, UserRound, Mail, Phone, CalendarDays, ShieldCheck, IdCard, LogOut, Pencil, Save, X, AlertTriangle, UserX } from 'lucide-react'
import { gerarIniciais } from '../utils/gerarIniciais.js'
import { formatarTelefone } from '../utils/formatarTelefone.js'
import './MinhaConta.css'

function formatarCpf(valor = '') {
  const numeros = String(valor).replace(/\D/g, '').slice(0, 11)

  if (numeros.length <= 3) return numeros
  if (numeros.length <= 6) return `${numeros.slice(0, 3)}.${numeros.slice(3)}`
  if (numeros.length <= 9) return `${numeros.slice(0, 3)}.${numeros.slice(3, 6)}.${numeros.slice(6)}`

  return `${numeros.slice(0, 3)}.${numeros.slice(3, 6)}.${numeros.slice(6, 9)}-${numeros.slice(9)}`
}

function normalizarDataInput(valor) {
  if (!valor) return ''
  return String(valor).slice(0, 10)
}

function obterDataHojeInput() {
  const hoje = new Date()
  const deslocamento = hoje.getTimezoneOffset() * 60_000
  return new Date(hoje.getTime() - deslocamento).toISOString().slice(0, 10)
}

function MinhaConta({ usuario, aoVoltar, aoSair }) {
  const nome = usuario?.nome || 'Usuário'
  const email = usuario?.email || 'Não informado'
  const telefone = usuario?.telefone
    ? formatarTelefone(usuario.telefone)
    : 'Não informado'

  const cpfLimpo = String(usuario?.cpf ?? '').replace(/\D/g, '')
  const cpfMascarado = cpfLimpo.length === 11
    ? `***.***.${cpfLimpo.slice(6, 9)}-**`
    : 'Não informado'

  const nascimento = usuario?.data_nascimento
    ? new Date(usuario.data_nascimento).toLocaleDateString('pt-BR', {
      timeZone: 'UTC'
    })
    : 'Não informado'

  const { atualizarUsuario } = useAuth()

  const [editando, setEditando] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [confirmarDesativacao, setConfirmarDesativacao] = useState(false)
  const [desativando, setDesativando] = useState(false)
  const [nomeEditado, setNomeEditado] = useState(usuario?.nome ?? '')
  const [telefoneEditado, setTelefoneEditado] = useState(
    formatarTelefone(usuario?.telefone ?? '')
  )
  const [cpfEditado, setCpfEditado] = useState(
    formatarCpf(usuario?.cpf ?? '')
  )
  const [nascimentoEditado, setNascimentoEditado] = useState(
    normalizarDataInput(usuario?.data_nascimento)
  )
  const dataHoje = obterDataHojeInput()

  function iniciarEdicao() {
    setNomeEditado(usuario?.nome ?? '')
    setTelefoneEditado(formatarTelefone(usuario?.telefone ?? ''))
    setCpfEditado(formatarCpf(usuario?.cpf ?? ''))
    setNascimentoEditado(normalizarDataInput(usuario?.data_nascimento))
    setEditando(true)
  }

  function cancelarEdicao() {
    setNomeEditado(usuario?.nome ?? '')
    setTelefoneEditado(formatarTelefone(usuario?.telefone ?? ''))
    setCpfEditado(formatarCpf(usuario?.cpf ?? ''))
    setNascimentoEditado(normalizarDataInput(usuario?.data_nascimento))
    setEditando(false)
  }

  async function confirmarDesativarConta() {
    if (desativando) return

    if (!usuario?.id || !usuario?.jwt) {
      toast.error('Sua sessão não está válida. Entre novamente para continuar.')
      return
    }

    setDesativando(true)

    try {
      await desativarContaAPI(usuario.id, usuario.jwt)
      toast.success('Sua conta foi desativada.')
      setConfirmarDesativacao(false)
      aoSair()
    } catch (erro) {
      toast.error(erro.message || 'Não foi possível desativar sua conta.')
    } finally {
      setDesativando(false)
    }
  }

  async function salvarPerfil() {
    const nome = nomeEditado.trim()
    const telefone = telefoneEditado.replace(/\D/g, '')
    const cpf = cpfEditado.replace(/\D/g, '')
    const dataNascimento = nascimentoEditado.trim()

    if (nome.length < 2 || nome.length > 80) {
      toast.error('O nome deve ter entre 2 e 80 caracteres.')
      return
    }

    if (telefone.length > 0 && (telefone.length < 10 || telefone.length > 11)) {
      toast.error('Informe um telefone com DDD (10 ou 11 dígitos).')
      return
    }

    if (cpf.length > 0 && cpf.length !== 11) {
      toast.error('Informe um CPF com 11 dígitos ou deixe o campo vazio.')
      return
    }

    if (!dataNascimento || dataNascimento > dataHoje) {
      toast.error('Informe uma data de nascimento válida.')
      return
    }

    if (!usuario?.id || !usuario?.jwt) {
      toast.error('Sua sessão não está válida. Entre novamente para continuar.')
      return
    }

    const dadosAtualizados = {
      nome,
      telefone: telefone || null,
      cpf: cpf || null,
      data_nascimento: dataNascimento
    }

    setSalvando(true)

    try {
      await atualizarPerfilAPI(usuario.id, usuario.jwt, dadosAtualizados)

      atualizarUsuario(dadosAtualizados)
      setEditando(false)
      toast.success('Perfil atualizado com sucesso!')
    } catch (erro) {
      toast.error(erro.message || 'Não foi possível atualizar seu perfil.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
    <motion.section className="minha-conta" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: "easeOut" }}>
      <button
        type="button"
        className="minha-conta-voltar"
        onClick={aoVoltar}
      >
        <ArrowLeft size={18} />
        Voltar
      </button>

      <motion.div className="minha-conta-card" initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, delay: 0.05 }}>
        <motion.div className="minha-conta-capa" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <div className="minha-conta-avatar">
            {usuario?.foto ? (
              <img src={usuario.foto} alt={`Foto de ${nome}`} />
            ) : (
              gerarIniciais(nome)
            )}
          </div>

          <h1>{nome}</h1>
          <p>Minha Conta • Cuidador</p>
        </motion.div>

        <motion.div className="minha-conta-conteudo" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.14 }}>
          <div className="minha-conta-cabecalho-acoes">
            <h2>Informações pessoais</h2>

            <div className="minha-conta-acoes">
              {!editando ? (
                <button
                  type="button"
                  className="minha-conta-botao minha-conta-botao-primario"
                  onClick={iniciarEdicao}
                >
                  <Pencil size={16} aria-hidden="true" />
                  Editar perfil
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="minha-conta-botao minha-conta-botao-secundario"
                    onClick={cancelarEdicao}
                    disabled={salvando}
                  >
                    <X size={16} aria-hidden="true" />
                    Cancelar
                  </button>

                  <button
                    type="button"
                    className="minha-conta-botao minha-conta-botao-primario"
                    onClick={salvarPerfil}
                    disabled={salvando}
                  >
                    <Save size={16} aria-hidden="true" />
                    {salvando ? 'Salvando...' : 'Salvar alterações'}
                  </button>
                </>
              )}

              <button
                type="button"
                className="minha-conta-sair"
                onClick={aoSair}
              >
                <LogOut size={17} aria-hidden="true" />
                Sair da conta
              </button>
            </div>
          </div>

          <motion.div className="minha-conta-grid" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}>
            {editando ? (
              <label className="minha-conta-campo">
                <UserRound size={20} aria-hidden="true" />
                <div>
                  <span>Nome completo</span>
                  <input
                    type="text"
                    value={nomeEditado}
                    onChange={(e) => setNomeEditado(e.target.value)}
                    maxLength={80}
                    minLength={2}
                    autoComplete="name"
                    disabled={salvando}
                  />
                </div>
              </label>
            ) : (
              <Campo icon={UserRound} titulo="Nome completo" valor={nome} />
            )}
            <Campo icon={Mail} titulo="E-mail" valor={email} />
            {editando ? (
              <label className="minha-conta-campo">
                <Phone size={20} aria-hidden="true" />
                <div>
                  <span>Telefone</span>
                  <input
                    type="tel"
                    value={telefoneEditado}
                    onChange={(e) => setTelefoneEditado(formatarTelefone(e.target.value))}
                    placeholder="(11) 91234-5678"
                    inputMode="tel"
                    autoComplete="tel"
                    disabled={salvando}
                  />
                </div>
              </label>
            ) : (
              <Campo icon={Phone} titulo="Telefone" valor={telefone} />
            )}
            {editando ? (
              <label className="minha-conta-campo">
                <CalendarDays size={20} aria-hidden="true" />
                <div>
                  <span>Data de nascimento</span>
                  <input
                    type="date"
                    value={nascimentoEditado}
                    onChange={(e) => setNascimentoEditado(e.target.value)}
                    max={dataHoje}
                    autoComplete="bday"
                    disabled={salvando}
                  />
                </div>
              </label>
            ) : (
              <Campo icon={CalendarDays} titulo="Nascimento" valor={nascimento} />
            )}
            {editando ? (
              <label className="minha-conta-campo">
                <IdCard size={20} aria-hidden="true" />
                <div>
                  <span>CPF</span>
                  <input
                    type="text"
                    value={cpfEditado}
                    onChange={(e) => setCpfEditado(formatarCpf(e.target.value))}
                    placeholder="000.000.000-00"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={14}
                    disabled={salvando}
                  />
                </div>
              </label>
            ) : (
              <Campo icon={IdCard} titulo="CPF" valor={cpfMascarado} />
            )}
            <Campo
              icon={ShieldCheck}
              titulo="Verificação de e-mail"
              valor={usuario?.email_verificado ? 'Verificado' : 'Não verificado'}
            />
          </motion.div>

          <section className="minha-conta-zona-perigo" aria-labelledby="titulo-zona-perigo">
            <div className="minha-conta-zona-perigo-texto">
              <div className="minha-conta-zona-perigo-titulo">
                <AlertTriangle size={19} aria-hidden="true" />
                <h2 id="titulo-zona-perigo">Zona de perigo</h2>
              </div>
              <h3>Desativar conta</h3>
              <p>
                Sua conta ficará inativa e você perderá o acesso ao MedTime.
                Seus dados permanecerão armazenados no sistema.
              </p>
            </div>

            <button
              type="button"
              className="minha-conta-botao-desativar"
              onClick={() => setConfirmarDesativacao(true)}
              disabled={editando || desativando}
            >
              <UserX size={17} aria-hidden="true" />
              Desativar minha conta
            </button>
          </section>

          <AnimatePresence>
            {confirmarDesativacao && (
              <motion.div
                className="minha-conta-modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <motion.div
                  className="minha-conta-modal"
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="titulo-confirmar-desativacao"
                  aria-describedby="descricao-confirmar-desativacao"
                >
                  <div className="minha-conta-modal-icone">
                    <AlertTriangle size={24} aria-hidden="true" />
                  </div>

                  <h2 id="titulo-confirmar-desativacao">Desativar sua conta?</h2>
                  <p id="descricao-confirmar-desativacao">
                    Sua conta ficará inativa e você será desconectado do MedTime.
                    Não será possível entrar novamente enquanto ela estiver desativada.
                  </p>
                  <p className="minha-conta-modal-aviso">
                    Seus dados não serão apagados do banco de dados.
                  </p>

                  <div className="minha-conta-modal-acoes">
                    <button
                      type="button"
                      className="minha-conta-modal-cancelar"
                      onClick={() => setConfirmarDesativacao(false)}
                      disabled={desativando}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      className="minha-conta-modal-confirmar"
                      onClick={confirmarDesativarConta}
                      disabled={desativando}
                    >
                      {desativando ? 'Desativando...' : 'Desativar conta'}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.section>
    </MotionConfig>
  )
}

function Campo({ icon: Icone, titulo, valor }) {
  return (
    <motion.div className="minha-conta-campo" variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: 0.25 }}>
      <Icone size={20} />
      <div>
        <span>{titulo}</span>
        <strong>{valor}</strong>
      </div>
    </motion.div>
  )
}

export default MinhaConta