import { useEffect, useState } from 'react'

/* Modo câmbio: muitos assinantes usam só a parte de câmbio. Com a chavinha ligada
   (no popup do primeiro acesso, em Conta → Modo câmbio ou no menu), a plataforma inteira passa a falar só de câmbio: o menu
   esconde o que é de outras classes, as abas de classe de ativo desaparecem e toda
   tela que aceita classe fica travada em Câmbio. É uma preferência deste navegador,
   como o tema — nada muda no servidor. */
const KEY = 'treend-v2-fx-mode'
const EVT = 'treend-v2-fx-mode-change'

export const isFxMode = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

/** `data-fx` no <html> deixa o CSS ajustar o que não dá para esconder em React (abas soltas, ilustrações). */
export function applyFxMode(on = isFxMode()) {
  try {
    if (on) document.documentElement.dataset.fx = '1'
    else delete document.documentElement.dataset.fx
  } catch {
    /* sem DOM (teste/SSR) */
  }
}

export function setFxMode(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch {
    /* o estado em memória ainda funciona */
  }
  applyFxMode(on)
  window.dispatchEvent(new Event(EVT))
}

/** [ligado, alternar] — sincronizado entre telas e entre abas do navegador. */
export function useFxMode() {
  const [on, setOn] = useState(isFxMode)
  useEffect(() => {
    const sync = () => setOn(isFxMode())
    window.addEventListener(EVT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return [on, setFxMode] as const
}
