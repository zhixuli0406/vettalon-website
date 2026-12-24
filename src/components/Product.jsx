import { Check } from 'lucide-react';
import { useT, useLocale } from '../locale.js';

export default function Product() {
  const { product } = useT();
  const en = useLocale() === 'en';
  return (
    <section className="sect capabilities" id="product" aria-labelledby="product-title">
      <header className="sect__head">
        <h2 className="sect__title" id="product-title">
          {en ? 'Keep code boundaries under your control.' : '程式碼的去向，由你決定。'}
        </h2>
        <p className="sect__lead">{product.lead}</p>
      </header>
      <div className="capability-list">
        {product.cards.map((card) => (
          <article className="capability-row" key={card.name}>
            <div className="capability-row__main">
              <h3>{card.name}</h3>
              <p>{card.desc}</p>
            </div>
            <ul className="checks">
              {card.points.map((point) => (
                <li key={point}><Check aria-hidden="true" />{point}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
