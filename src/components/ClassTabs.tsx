import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CLASSES, CLASS_LIST, type ClassKey } from '../lib/classes'
import { useFxMode } from '../lib/fxMode'

/** Abas de classe de ativo (?c=) das telas que atendem todos os mercados.
    No modo câmbio não existem abas: a tela fica travada em Câmbio. */
export function useClassTabs(): { k: ClassKey; tabs: ReactNode } {
  const [params, setParams] = useSearchParams()
  const [fxOnly] = useFxMode()
  const param = params.get('c')
  const k = (fxOnly ? 'fx' : (param as ClassKey) in CLASSES ? param : 'fx') as ClassKey
  if (fxOnly) return { k, tabs: null }
  return {
    k,
    tabs: (
      <div className="class-switch heat-switch" role="tablist" aria-label="Classe de ativo">
        {CLASS_LIST.map((x) => (
          <button key={x.key} role="tab" aria-selected={k === x.key} className={k === x.key ? 'on' : ''} onClick={() => setParams(x.key === 'fx' ? {} : { c: x.key })}>
            {x.emoji} {x.label}
          </button>
        ))}
      </div>
    ),
  }
}
