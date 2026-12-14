import { brl, commercialCopy } from './commercial'
import type { Service } from './commercial'
import type { Locale } from './content'

export function ServicePrice({ service, locale }: { service: Service; locale: Locale }) {
  const text = commercialCopy[locale]
  return <p className="store-price">
    {service.price != null
      ? <><span>{text.from}</span><strong>{brl(service.price)}{service.monthly && <small>{text.perMonth}</small>}</strong></>
      : <strong>{service.quoteOnly ? text.quoteOnly : text.consultation}</strong>}
  </p>
}
