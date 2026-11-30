import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MapPin, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react'
import { brl, local } from '../commercial'
import type { Locale } from '../content'
import { demoImage } from './data'
import type { DemoItem, DemoSite } from './data'
import { dateKey } from './agenda-data'

const copy = {
  badge: local('Demonstração comercial', 'Commercial demo'),
  return: local('Voltar ao portfólio', 'Back to portfolio'),
  explore: local('Explorar serviços', 'Explore services'),
  catalog: local('Ver catálogo', 'View catalog'),
  request: local('Simular uma solicitação', 'Simulate a request'),
  hours: local('Visita e atendimento', 'Visits and appointments'),
  gallery: local('Galeria', 'Gallery'),
  team: local('Perfis ilustrativos da equipe', 'Illustrative team profiles'),
  note: local('Marca fictícia, preços e imagens ilustrativos. Interações de demonstração.', 'Fictional brand with sample prices and imagery. Demo interactions.'),
  faq: local('Perguntas frequentes', 'Frequently asked questions'),
  questions: [
    [local('Como escolho um atendimento?', 'How do I choose an appointment?'), local('Selecione o serviço no formulário. Numa operação real, a equipe avaliaria a solicitação.', 'Choose a service in the form. At a live business, the team would review your request.')],
    [local('O envio confirma um horário?', 'Does this confirm an appointment?'), local('O formulário mostra uma prévia local, sem reservar horários ou enviar dados.', 'The form shows a local preview without reserving a slot or sending data.')],
    [local('Como é calculado o orçamento?', 'How is a quote calculated?'), local('A proposta depende do serviço e dos detalhes informados.', 'The quote depends on the service and details shared.')],
  ],
  service: local('Serviço', 'Service'), kind: local('Tipo de solicitação', 'Request type'),
  quote: local('Orçamento', 'Quote'), booking: local('Agendamento', 'Appointment'), assessment: local('Avaliação', 'Assessment'),
  date: local('Data de preferência', 'Preferred date'), details: local('Detalhes opcionais da simulação', 'Optional demo details'),
  invalidDate: local('Escolha uma data a partir de hoje.', 'Choose today or a later date.'),
  send: local('Gerar prévia', 'Generate preview'), preview: local('Prévia da solicitação', 'Request preview'),
  whatsapp: local('Simular conversa pelo WhatsApp', 'Preview WhatsApp conversation'),
  noDelivery: local('Prévia local. Nenhuma mensagem foi enviada.', 'Local preview. No message was sent.'),
  search: local('Buscar no catálogo', 'Search catalog'), categories: local('Categoria', 'Category'), all: local('Todas', 'All'),
  empty: local('Nenhum produto encontrado.', 'No products found.'), size: local('Tamanho', 'Size'), color: local('Cor', 'Color'),
  product: local('Detalhes do produto', 'Product details'), add: local('Adicionar ao carrinho', 'Add to cart'),
  cart: local('Carrinho demonstrativo', 'Demo cart'), emptyCart: local('Seu carrinho está vazio.', 'Your cart is empty.'),
  decrease: local('Diminuir quantidade', 'Decrease quantity'), increase: local('Aumentar quantidade', 'Increase quantity'),
  total: local('Subtotal', 'Subtotal'), checkout: local('Simular pedido', 'Simulate order'),
  whatsappOrder: local('Prévia de pedido pelo WhatsApp', 'Preview WhatsApp order'),
  order: local('Pedido demonstrativo', 'Sample order'),
  successful: local('Pedido simulado. Nenhuma cobrança ou mensagem foi enviada.', 'Order simulated. No payment or message was sent.'),
}

export function DemoHeader({ name, locale }: { name: string; locale: Locale }) {
  return (
    <header className="demo-header">
      <div className="demo-wrap demo-header-inner">
        <a href={locale === 'pt' ? '../../#portfolio' : '../../en.html#portfolio'}><ArrowLeft size={17} />{copy.return[locale]}</a>
        <span>{copy.badge[locale]}</span>
        <a href={locale === 'pt' ? '?lang=en' : '?lang=pt'} hrefLang={locale === 'pt' ? 'en' : 'pt-BR'} aria-label={locale === 'pt' ? 'EN — Ver em inglês' : 'PT — View in Portuguese'}>{locale === 'pt' ? 'EN' : 'PT'}</a>
      </div>
      <div className="demo-wrap demo-brand">{name}</div>
    </header>
  )
}

function ServiceRequest({ site, locale }: { site: DemoSite; locale: Locale }) {
  const [kind, setKind] = useState(site.theme === 'odonto' ? 'assessment' : 'booking')
  const [preview, setPreview] = useState('')
  const [whatsapp, setWhatsapp] = useState(false)
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const field = kind === 'quote' ? copy.quote : kind === 'assessment' ? copy.assessment : copy.booking
    const date = String(data.get('date') ?? '')
    if (date && date < dateKey()) {
      setPreview('')
      setError(copy.invalidDate[locale])
      return
    }
    setError('')
    const formatted = date ? new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'pt-BR', { dateStyle: 'short', timeZone: 'UTC' }).format(new Date(date)) : ''
    const message = [`${field[locale]} · ${data.get('service')}`, formatted, String(data.get('details') ?? '').trim()].filter(Boolean).join(' — ')
    setWhatsapp(false)
    setPreview(message)
  }

  return (
    <section id="solicitacao" className="demo-request demo-section" aria-labelledby="demo-request-title">
      <div className="demo-contact-info">
        <h2 id="demo-request-title">{copy.request[locale]}</h2>
        {site.info.map((info, index) => <p key={info.pt}>{index === 0 ? <Clock3 size={20} /> : <MapPin size={20} />}{info[locale]}</p>)}
        {site.theme === 'barber' && <button type="button" className="demo-button demo-secondary" onClick={() => {
          setPreview(locale === 'pt' ? 'Olá! Gostaria de consultar um horário para corte e barba.' : 'Hi! I’d like to check availability for a haircut and beard trim.')
          setWhatsapp(true)
          setError('')
        }}><MessageCircle size={18} />{copy.whatsapp[locale]}</button>}
      </div>
      <form className="demo-form" onSubmit={submit}>
        <label>{copy.service[locale]}<select name="service" required>{site.items.map((item) => <option key={item.name.pt}>{item.name[locale]}</option>)}</select></label>
        <label>{copy.kind[locale]}<select value={kind} onChange={(event) => setKind(event.target.value)}>
          <option value="booking">{copy.booking[locale]}</option><option value="quote">{copy.quote[locale]}</option>
          {site.theme === 'odonto' && <option value="assessment">{copy.assessment[locale]}</option>}
        </select></label>
        {kind !== 'quote' && <label>{copy.date[locale]}<input type="date" name="date" aria-invalid={error ? true : undefined} required /></label>}
        <label>{copy.details[locale]}<textarea name="details" maxLength={200} rows={3} /></label>
        <button type="submit" className="demo-button">{copy.send[locale]}<ArrowRight size={18} /></button>
        <div className="demo-output" role="status">{error || (preview && <><strong>{whatsapp ? copy.whatsapp[locale] : copy.preview[locale]}</strong><p>{preview}</p><p>{copy.noDelivery[locale]}</p></>)}</div>
      </form>
    </section>
  )
}

type CartLine = { id: string; name: string; variant: string; price: number; quantity: number }

function ProductOptions({ item, locale, onAdd }: { item: DemoItem; locale: Locale; onAdd: (item: CartLine) => void }) {
  const colors = item.colors?.[locale]
  const [size, setSize] = useState(item.sizes?.[0] ?? '')
  const [color, setColor] = useState(colors?.[0] ?? '')
  return (
    <div className="product-options">
      {item.sizes && <label>{copy.size[locale]}<select value={size} onChange={(event) => setSize(event.target.value)}>{item.sizes.map((value) => <option key={value}>{value}</option>)}</select></label>}
      {colors && <label>{copy.color[locale]}<select value={color} onChange={(event) => setColor(event.target.value)}>{colors.map((value) => <option key={value}>{value}</option>)}</select></label>}
      <button type="button" className="demo-button" onClick={() => onAdd({
        id: [item.name.pt, size, color].join('/'), name: item.name[locale], variant: [size, color].filter(Boolean).join(' · '),
        price: item.price ?? 0, quantity: 1,
      })}>{copy.add[locale]}</button>
    </div>
  )
}

function Shop({ site, locale }: { site: DemoSite; locale: Locale }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [order, setOrder] = useState('')
  const [feedback, setFeedback] = useState('')
  const sacred = site.theme === 'sacred'
  const categories = site.items.flatMap((item) => item.category ? [item.category[locale]] : [])
  const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const products = site.items.map((item, index) => ({ item, image: index + 1 }))
    .filter(({ item }) => (!category || item.category?.[locale] === category) && normalize(`${item.name[locale]} ${item.description[locale]}`).includes(normalize(query.trim())))

  function add(item: CartLine) {
    setCart((current) => current.some((line) => line.id === item.id)
      ? current.map((line) => line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line)
      : [...current, item])
    setOrder('')
    setFeedback(locale === 'pt' ? `${item.name} adicionado ao carrinho.` : `${item.name} added to the cart.`)
  }

  function change(id: string, delta: number) {
    setOrder('')
    setCart((current) => current.map((line) => line.id === id ? { ...line, quantity: line.quantity + delta } : line).filter((line) => line.quantity > 0))
  }

  return (
    <div id="oferta" className="shop-grid demo-section">
      <section aria-labelledby="catalog-title">
        <h2 id="catalog-title">{site.listingTitle[locale]}</h2>
        <div className="shop-filters">
          <label>{copy.search[locale]}<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <label>{copy.categories[locale]}<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">{copy.all[locale]}</option>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
        </div>
        {!products.length && <p role="status">{copy.empty[locale]}</p>}
        <div className="product-grid">
          {products.map(({ item, image }) => (
            <article className="product-card" key={item.name.pt}>
              <img src={demoImage(site.slug, image)} width="380" height="252" alt={item.name[locale]} loading="lazy" />
              <div><p className="product-category">{item.category?.[locale]}</p><h3>{item.name[locale]}</h3><strong>{brl(item.price ?? 0)}</strong>
                <details><summary>{copy.product[locale]}</summary><p>{item.description[locale]}</p></details>
                <ProductOptions item={item} locale={locale} onAdd={add} />
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="shop-cart" aria-labelledby="cart-title">
        <h2 id="cart-title"><ShoppingBag size={22} />{copy.cart[locale]}</h2>
        {!cart.length && <p>{copy.emptyCart[locale]}</p>}
        {cart.map((line) => <div className="cart-line" key={line.id}>
          <strong>{line.name}</strong>{line.variant && <p>{line.variant}</p>}
          <div className="cart-quantity">
            <button type="button" aria-label={`${copy.decrease[locale]} · ${line.name}`} onClick={() => change(line.id, -1)}><Minus size={16} /></button>
            <span>{line.quantity}</span>
            <button type="button" aria-label={`${copy.increase[locale]} · ${line.name}`} onClick={() => change(line.id, 1)}><Plus size={16} /></button>
            <span>{brl(line.price * line.quantity)}</span>
          </div>
        </div>)}
        {!!cart.length && <><p className="cart-total">{copy.total[locale]} <strong>{brl(total)}</strong></p>
          <button type="button" className="demo-button" onClick={() => setOrder(cart.map((line) => `${line.quantity} × ${line.name}${line.variant ? ` (${line.variant})` : ''}`).join(', '))}>{(sacred ? copy.whatsappOrder : copy.checkout)[locale]}</button></>}
        <div className="demo-output" role="status">{order ? <><strong>{copy.order[locale]}</strong><p>{order}</p><p>{copy.successful[locale]}</p></> : feedback}</div>
      </section>
    </div>
  )
}

export function DemoWebsite({ site, locale }: { site: DemoSite; locale: Locale }) {
  const shop = site.category === 'ecommerce'
  return (
    <div className={`demo-shell theme-${site.theme}`}>
      <DemoHeader locale={locale} name={site.name} />
      <main className="demo-wrap">
        <section className="demo-hero" aria-labelledby="demo-title">
          <div><h1 id="demo-title">{site.headline[locale]}</h1><p>{site.intro[locale]}</p>
            <a className="demo-button" href="#oferta">{(shop ? copy.catalog : copy.explore)[locale]}<ArrowRight size={18} /></a>
            {!shop && <a className="demo-button demo-secondary" href="#solicitacao"><CalendarDays size={18} />{copy.request[locale]}</a>}
          </div>
          <img src={demoImage(site.slug, 0)} width="380" height="252" alt="" fetchPriority="high" />
        </section>
        {shop ? <Shop site={site} locale={locale} /> : <>
          <section className="demo-section" id="oferta" aria-labelledby="demo-list-title">
            <h2 id="demo-list-title">{site.listingTitle[locale]}</h2>
            <div className="demo-offerings">{site.items.map((item) => <article key={item.name.pt}><h3>{item.name[locale]}</h3><p>{item.description[locale]}</p>{item.price && <strong>{brl(item.price)}</strong>}</article>)}</div>
          </section>
          <section className="demo-section" aria-labelledby="demo-gallery-title">
            <h2 id="demo-gallery-title">{copy.gallery[locale]}</h2>
            <div className="demo-gallery">{site.gallery.map((caption, index) => <figure key={caption.pt}><img src={demoImage(site.slug, index + 1)} width="380" height="252" alt={caption[locale]} loading="lazy" /><figcaption>{caption[locale]}</figcaption></figure>)}</div>
          </section>
          {!!site.team.length && <section className="demo-section demo-team"><h2>{copy.team[locale]}</h2><div>{site.team.map(({ role, description }) => <article key={role.pt}><h3>{role[locale]}</h3><p>{description[locale]}</p></article>)}</div></section>}
          <ServiceRequest key={site.slug} site={site} locale={locale} />
          {(site.theme === 'odonto' || site.theme === 'ink') && <section className="demo-section demo-faq"><h2>{copy.faq[locale]}</h2>{copy.questions.map(([question, answer]) => <details key={question.pt}><summary>{question[locale]}</summary><p>{answer[locale]}</p></details>)}</section>}
        </>}
      </main>
      <footer className="demo-footer"><div className="demo-wrap"><strong>{site.name}</strong><p>{copy.note[locale]}</p></div></footer>
    </div>
  )
}
