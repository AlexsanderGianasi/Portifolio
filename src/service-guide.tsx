import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ArrowUpRight, BookOpen, Check, ChevronDown, CircleHelp, ClipboardList, Target } from 'lucide-react'
import { local, services } from './commercial'
import type { Service } from './commercial'
import type { Locale } from './content'
import { serviceGuides } from './service-details'
import { portfolioHref } from './site-metadata'

const tabs = [
  { id: 'overview', label: local('Visão geral', 'Overview'), icon: BookOpen },
  { id: 'included', label: local('O que está incluso', 'What’s included'), icon: ClipboardList },
  { id: 'benefits', label: local('Benefícios', 'Benefits'), icon: Target },
  { id: 'faq', label: local('Dúvidas frequentes', 'FAQs'), icon: CircleHelp },
] as const

export function ServiceGuide({ service, locale }: { service: Service; locale: Locale }) {
  const [active, setActive] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const motion = useRef<Animation[]>([])
  const guide = serviceGuides[service.slug]
  const alternate = services.find(item => item.slug === guide?.comparison?.slug)
  const audience = guide?.audience ?? (service.audience ? [service.audience] : [])
  const tabId = (index: number) => `store-tab-${tabs[index].id}`

  useEffect(() => {
    const animations = motion
    return () => animations.current.forEach(animation => animation.cancel())
  }, [])

  function select(index: number) {
    const frame = panel.current
    const content = frame?.firstElementChild
    motion.current.forEach(animation => animation.cancel())
    motion.current = []
    if (index === active) return
    if (!frame || !content || !frame.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(index)
      return
    }
    const from = frame.getBoundingClientRect().height
    const exit = content.animate([{ opacity: 1 }, { opacity: .35 }], { duration: 90, fill: 'forwards' })
    motion.current = [exit]
    void exit.finished.then(() => {
      if (motion.current[0] !== exit || frame.closest('[data-service-closing]')) return
      flushSync(() => setActive(index))
      exit.cancel()
      const next = frame.firstElementChild
      if (!next) return
      const to = frame.getBoundingClientRect().height
      const ease = 'cubic-bezier(.22,.75,.2,1)'
      frame.setAttribute('data-tab-resizing', '')
      const height = frame.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 350, easing: ease })
      motion.current = [height, ...Array.from(next.children).map((block, order) => block.animate([
        { opacity: .28, filter: 'blur(3px)', translate: '0 4px' }, { opacity: 1, filter: 'none', translate: '0 0' },
      ], { duration: 340, delay: Math.min(order, 3) * 32, easing: ease, fill: 'backwards' }))]
      void height.finished.then(() => frame.removeAttribute('data-tab-resizing'), () => frame.removeAttribute('data-tab-resizing'))
    }, () => {})
  }

  if (!guide) return <section className="store-dialog-fact">
    <h3>{local('Como o serviço ajuda', 'How it helps')[locale]}</h3><p>{service.benefit[locale]}</p>
    {service.deliverables?.map(item => <p key={item.pt}>{item[locale]}</p>)}
  </section>

  return <div className="store-service-guide">
    <div role="tablist" className="store-service-tabs" data-active-tab={active} aria-label={local('Informações do serviço', 'Service information')[locale]}>
      {tabs.map(({ id, label, icon: Icon }, index) => <button type="button" key={id} id={tabId(index)} role="tab" aria-selected={active === index}
        aria-controls="store-service-panel" tabIndex={active === index ? 0 : -1} onClick={() => select(index)} onKeyDown={event => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
          event.preventDefault()
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
            : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
          event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#${tabId(next)}`)?.focus({ preventScroll: true })
          select(next)
        }}><Icon size={17} aria-hidden="true" />{label[locale]}</button>)}
    </div>
    <div ref={panel} className="store-service-panel" role="tabpanel" id="store-service-panel" aria-labelledby={tabId(active)} tabIndex={0}>
      {active === 0 && <div key="overview" className="store-guide-content">
        <div className="store-dialog-bento">
          <section className="store-dialog-fact">
            <h3>{local('O que é e para que serve', 'What it is and what it’s for')[locale]}</h3>
            <p>{guide.overview[locale]}</p><p>{guide.purpose[locale]}</p>
          </section>
          <section className="store-dialog-fact">
            <h3>{local('Quando escolher', 'When to choose it')[locale]}</h3><p>{guide.choose[locale]}</p>
            {!!audience.length && <ul className="store-guide-audience" aria-label={local('Para quem é indicado', 'Who it’s for')[locale]}>
              {audience.map(item => <li key={item.pt}>{item[locale]}</li>)}
            </ul>}
          </section>
        </div>
        <section className="store-guide-example">
          <h3>{local('Exemplo ilustrativo', 'Illustrative example')[locale]}</h3><p>{guide.example[locale]}</p>
          {guide.steps && <ol className="store-guide-steps">{guide.steps.map(step => <li key={step.pt}>{step[locale]}</li>)}</ol>}
        </section>
        {alternate && guide.comparison && <section className="store-guide-compare">
          <h3>{local('Qual opção faz mais sentido?', 'Which option fits best?')[locale]}</h3><p>{guide.comparison.note[locale]}</p>
          <a className="text-link" href={portfolioHref('service', locale, alternate.slug)}>{alternate.title[locale]}<ArrowUpRight size={15} aria-hidden="true" /></a>
        </section>}
      </div>}
      {active === 1 && <div key="included" className="store-guide-content store-dialog-bento">
        {!!service.deliverables?.length && <section className="store-dialog-fact">
          <h3>{local('Entregáveis cadastrados', 'Listed deliverables')[locale]}</h3>
          <ul>{service.deliverables.map(item => <li key={item.pt}><Check size={16} aria-hidden="true" />{item[locale]}</li>)}</ul>
        </section>}
        <section className="store-dialog-fact">
          <h3>{local('A confirmar no orçamento', 'To confirm in the quote')[locale]}</h3><p>{guide.scope[locale]}</p>
        </section>
      </div>}
      {active === 2 && <div key="benefits" className="store-guide-content store-dialog-bento">
        {guide.benefits.map(benefit => <section key={benefit.title.pt} className="store-dialog-fact"><h3>{benefit.title[locale]}</h3><p>{benefit.body[locale]}</p></section>)}
      </div>}
      {active === 3 && <div key="faq" className="store-guide-content store-guide-faq">
        {guide.faq.map(entry => <details key={entry.question.pt} name="store-service-faq">
          <summary>{entry.question[locale]}<ChevronDown size={17} aria-hidden="true" /></summary><p>{entry.answer[locale]}</p>
        </details>)}
      </div>}
    </div>
  </div>
}
