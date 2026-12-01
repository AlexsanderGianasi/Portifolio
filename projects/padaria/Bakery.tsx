import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Croissant, Menu, X, ZoomIn } from 'lucide-react'

const photo = (name: string) => `../../demo-media/padaria/${name}.webp`
const menu = [
  { name: 'Croissant Artesanal', description: 'Camadas folhadas de massa amanteigada, assadas até ficarem douradas.', price: 'R$ 8,90', image: 'croissant' },
  { name: 'Pão Francês Premium', description: 'Receita tradicional com casca crocante e miolo macio.', price: 'R$ 1,50', image: 'french-bread' },
  { name: 'Sonho de Creme', description: 'Massa macia recheada com creme de baunilha.', price: 'R$ 7,50', image: 'sonho' },
  { name: 'Bolo Artesanal', description: 'Camadas de chocolate com recheio cremoso.', price: 'R$ 89,90', image: 'cake' },
  { name: 'Café Especial', description: 'Grãos selecionados com notas de chocolate e caramelo.', price: 'R$ 12,90', image: 'coffee' },
]
const gallery = [
  'Seleção de produtos frescos', 'Pão de fermentação natural fatiado', 'Rolinhos de canela',
  'Focaccia com alecrim', 'Pain au chocolat', 'Variedade de pães artesanais',
]
const navigation = [
  { label: 'Cardápio', href: '#cardapio' }, { label: 'Sobre', href: '#sobre' },
  { label: 'Galeria', href: '#galeria' }, { label: 'Contato', href: '#contato' },
]

export function Bakery() {
  const drawer = useRef<HTMLDetailsElement>(null)
  const drawerButton = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const galleryTrigger = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  function follow(href: string) {
    if (drawer.current) drawer.current.open = false
    document.querySelector<HTMLElement>(href)?.focus({ preventScroll: true })
  }

  function simulate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    event.currentTarget.reset()
    setSubmitted(true)
  }

  return (
    <div className="bakery">
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <header className="top">
        <div className="wrap header">
          <a href="#inicio" className="brand"><Croissant size={28} strokeWidth={1.55} /> Bella Massa</a>
          <nav className="desktop" aria-label="Navegação principal">{navigation.map(({ label, href }) => <a href={href} key={href}>{label}</a>)}</nav>
          <a className="button header-order" href="#contato">Simular pedido</a>
          <details className="mobile" ref={drawer} onKeyDown={(event) => {
            if (event.key === 'Escape' && drawer.current?.open) {
              drawer.current.open = false
              drawerButton.current?.focus()
            }
          }}>
            <summary ref={drawerButton}><Menu size={20} />Menu</summary>
            <nav aria-label="Navegação móvel">{navigation.map(({ label, href }) => <a href={href} key={href} onClick={() => follow(href)}>{label}</a>)}</nav>
          </details>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <section id="inicio" className="hero" aria-labelledby="hero-title">
          <img src={photo('hero-bread')} width="1200" height="1200" alt="" fetchPriority="high" />
          <div className="wrap hero-copy">
            <h1 id="hero-title">O sabor artesanal que <em>aquece seu dia.</em></h1>
            <p>Pães frescos, croissants dourados, doces e cafés especiais.</p>
            <div className="actions">
              <a className="button" href="#cardapio">Ver cardápio <ArrowDown size={17} /></a>
              <a className="button outline" href="#contato">Simular pedido <ArrowRight size={17} /></a>
            </div>
          </div>
        </section>
        <section id="cardapio" className="wrap section" aria-labelledby="menu-title" tabIndex={-1}>
          <div className="heading"><h2 id="menu-title">Cardápio artesanal</h2><p>Uma seleção de pães, doces e cafés. Valores ilustrativos.</p></div>
          <div className="products">
            {menu.map((item) => <article key={item.name}>
              <img src={photo(item.image)} width="620" height="620" alt="" loading="lazy" />
              <div><h3>{item.name}</h3><p>{item.description}</p><strong>{item.price}</strong></div>
            </article>)}
          </div>
        </section>
        <section id="sobre" className="about section" aria-labelledby="about-title" tabIndex={-1}>
          <div className="wrap about-grid">
            <img src={photo('bakery-interior')} width="620" height="620" alt="Interior da padaria com balcão de pães" loading="lazy" />
            <div className="heading"><h2 id="about-title">Conheça a Bella Massa</h2><p>Uma padaria artesanal, com vitrine de pães, doces e cafés. Da primeira fornada ao último café da tarde, a ideia é reunir sabores que fazem parte da rotina.</p><a className="text-link" href="#galeria">Explorar a galeria <ArrowRight size={17} /></a></div>
          </div>
        </section>
        <section className="wrap section" aria-labelledby="special-title">
          <div className="special">
            <img src={photo('baker-hands')} width="620" height="620" alt="Mãos abrindo uma massa artesanal" loading="lazy" />
            <div><h2 id="special-title">Café e croissant</h2><p>Uma sugestão da vitrine para uma pausa ou um café da manhã.</p><a className="text-link" href="#contato">Simular pedido <ArrowRight size={17} /></a></div>
          </div>
        </section>
        <section id="galeria" className="wrap section" aria-labelledby="gallery-title" tabIndex={-1}>
          <div className="heading"><h2 id="gallery-title">Galeria</h2><p>Veja de perto a produção e os detalhes do cardápio.</p></div>
          <div className="gallery">
            {gallery.map((alt, index) => <button key={alt} type="button" aria-label={`Ampliar imagem: ${alt}`} onClick={(event) => {
              galleryTrigger.current = event.currentTarget
              setSelected(index)
              dialog.current?.showModal()
            }}><img src={photo(`gallery-${index + 1}`)} alt={alt} width="620" height="620" loading="lazy" /><ZoomIn size={21} /></button>)}
          </div>
        </section>
        <section id="contato" className="contact section" aria-labelledby="contact-title" tabIndex={-1}>
          <div className="wrap contact-grid">
            <div className="heading"><h2 id="contact-title">Quer fazer um pedido?</h2><p>Esta é uma demonstração do formulário da padaria. Use informações fictícias para experimentar o fluxo.</p></div>
            <form onSubmit={simulate} onInput={() => { if (submitted) setSubmitted(false) }}>
              <label>Nome de exemplo<input name="nome" required maxLength={80} /></label>
              <label>E-mail de exemplo<input name="email" type="email" required maxLength={120} /></label>
              <label>Seu pedido<textarea name="pedido" rows={3} required maxLength={500} /></label>
              <button className="button" type="submit">Simular pedido <ArrowRight size={17} /></button>
              <p role="status">{submitted ? 'Pedido simulado. Nenhum dado foi enviado.' : ''}</p>
            </form>
          </div>
        </section>
      </main>
      <footer><div className="wrap footer-inner"><a href="#inicio" className="brand"><Croissant size={23} /> Bella Massa</a><span>Demonstração de portfólio</span><a href="../../#portfolio"><ArrowLeft size={16} /> Voltar ao portfólio</a></div></footer>
      <dialog ref={dialog} aria-label="Imagem da galeria" onClose={() => { setSelected(null); galleryTrigger.current?.focus() }} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
        {selected !== null && <figure>
          <button className="close" type="button" aria-label="Fechar imagem" autoFocus onClick={() => dialog.current?.close()}><X size={23} /></button>
          <img src={photo(`gallery-${selected + 1}`)} alt={gallery[selected]} width="620" height="620" />
          <figcaption>{gallery[selected]}</figcaption>
        </figure>}
      </dialog>
    </div>
  )
}
