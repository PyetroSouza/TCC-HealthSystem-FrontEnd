const cores = [
    { fundo: '#15183F', texto: '#FFFFFF' },
    { fundo: '#005FAE', texto: '#FFFFFF' },
    { fundo: '#0077D7', texto: '#FFFFFF' },
    { fundo: '#1592D0', texto: '#15183F' }
]

export function gerarCorAvatar(nome) {
    if (!nome) return cores[0]

    let numero = 0

    for (const letra of nome.toLowerCase()) {
        numero += letra.charCodeAt(0)
    }

    const indice = numero % cores.length

    return cores[indice]
}