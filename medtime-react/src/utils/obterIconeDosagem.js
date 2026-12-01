import {
  Tablets,
  Pill,
  PillBottle,
  Droplets,
  Droplet,
  FlaskConical,
  FlaskRound,
  Syringe,
  Bandage,
  SprayCan
} from 'lucide-react'

const iconesDosagem = {
  comprimido: Tablets,
  capsula: Pill,
  gotas: Droplets,
  solucao: FlaskConical,
  xarope: PillBottle, // ou GlassWater / FlaskRound
  suspensao: FlaskRound,
  injecao: Syringe,
  pomada: Bandage,
  creme: Droplet,
  spray: SprayCan
}

export function obterIconeDosagem(tipoDosagem) {
  const tipo = String(tipoDosagem ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  return iconesDosagem[tipo] ?? Pill
}