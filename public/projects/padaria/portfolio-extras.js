/* global document, window */

const reviews = [
  'Os croissants da Bella Massa são simplesmente divinos! Não encontro nada parecido em nenhum outro lugar. A massa é perfeita, crocante por fora e macia por dentro.',
  'O pão francês deles me lembra da minha infância. Acordo cedo só para garantir o meu pãozinho fresquinho. A qualidade é incomparável!',
  'Encomendei o bolo de aniversário do meu filho e superou todas as expectativas. Bonito, saboroso e feito com muito carinho. Recomendo demais!',
  'O café especial é o melhor que já tomei. Combinado com um sonho de creme, é a receita perfeita para começar o dia. Ambiente acolhedor e atendimento impecável.',
]

const loader = document.createElement('div')
loader.className = 'bakery-loading'
loader.setAttribute('role', 'status')
loader.innerHTML = `
  <div class="bakery-loading-inner">
    <div class="bakery-loading-croissant" aria-hidden="true">
      🥐<span></span><span></span><span></span>
    </div>
    <strong>Bella Massa</strong>
    <span>Preparando delícias…</span>
    <div class="bakery-loading-progress" aria-hidden="true"></div>
  </div>
`
document.body.append(loader)
const removeLoader = () => {
  loader.remove()
  window.removeEventListener('keydown', skipLoader)
}
const skipLoader = (event) => {
  if (event.key === 'Tab' || event.key === 'Escape') removeLoader()
}
window.addEventListener('keydown', skipLoader)
window.setTimeout(removeLoader, 3000)

function mountReviews() {
  const gallery = document.getElementById('galeria')
  if (!gallery || document.getElementById('avaliacoes')) return

  const section = document.createElement('section')
  section.id = 'avaliacoes'
  section.className = 'bakery-reviews'
  section.setAttribute('aria-labelledby', 'bakery-reviews-title')
  section.innerHTML = `
    <div class="bakery-reviews-inner">
      <h2 id="bakery-reviews-title">Avaliações <em>ilustrativas</em></h2>
      <p>Exemplos para demonstrar a seção de avaliações da padaria.</p>
      <div class="bakery-review-card" aria-live="polite" aria-atomic="true">
        <span class="bakery-review-quote" aria-hidden="true">“</span>
        <div class="bakery-review-stars" role="img" aria-label="5 de 5 estrelas">★★★★★</div>
        <blockquote></blockquote>
        <span class="bakery-review-number"></span>
      </div>
      <div class="bakery-review-controls" role="group" aria-label="Navegar pelas avaliações">
        <button type="button" data-direction="-1" aria-label="Avaliação anterior"><span aria-hidden="true">‹</span></button>
        <div class="bakery-review-dots"></div>
        <button type="button" data-direction="1" aria-label="Próxima avaliação"><span aria-hidden="true">›</span></button>
      </div>
    </div>
  `
  const quote = section.querySelector('blockquote')
  const number = section.querySelector('.bakery-review-number')
  const dots = section.querySelector('.bakery-review-dots')
  const buttons = reviews.map((_, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-label', `Mostrar avaliação ${index + 1}`)
    button.addEventListener('click', () => showReview(index))
    dots.append(button)
    return button
  })
  let active = 0

  function showReview(index) {
    active = (index + reviews.length) % reviews.length
    quote.textContent = reviews[active]
    number.textContent = `Exemplo ${active + 1} de ${reviews.length}`
    buttons.forEach((button, position) => button.setAttribute('aria-current', String(position === active)))
  }

  section.querySelectorAll('[data-direction]').forEach((button) => {
    button.addEventListener('click', () => showReview(active + Number(button.dataset.direction)))
  })
  showReview(0)
  gallery.before(section)
}

// The public export signals when React has committed the navigation and the gallery exists.
if (window.bellaMassaReady) mountReviews()
else window.addEventListener('bella-massa-ready', mountReviews, { once: true })
