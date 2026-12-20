import { readStore } from '../lib/store';
import Shop from '../components/Shop';
import Social from '../components/Social';

export const dynamic = 'force-dynamic';

const WORDS = ['MUJER', 'HOMBRE', 'ACCESORIOS', 'ENTRENA', 'CORRE', 'JUEGA'];
const TAPE = (WORDS.join('   ///   ') + '   ///   ').repeat(4);

export default async function Home() {
  const { products, settings } = await readStore();
  const items = [...products].sort((a, b) => b.order - a.order);
  const imgs = items.map((p) => p.image);
  const cols = imgs.length >= 3 ? [0, 1, 2, 3].map((c) => {
    const set = imgs.filter((_, k) => k % 4 === c);
    const use = set.length ? set : imgs;
    return [...use, ...use];
  }) : [];

  return (
    <>
      <header className="top">
        <div className="logo">DEPORTE<i> TOTAL</i></div>
        <nav><a className="btn sm" href="#catalogo">Catálogo</a></nav>
      </header>
      <main>
        <div className="hero">
          <div className="cols" aria-hidden="true">
            {cols.map((col, i) => (
              <div className="col" key={i}>{col.map((src, k) => <img key={k} src={src} alt="" loading="lazy" />)}</div>
            ))}
          </div>
          <div>
            <h1 className="h1"><span><b>Deporte</b></span><span><b>Total</b></span></h1>
            <p className="lead">Ropa y accesorios para entrenar, correr y jugar.</p>
            <a className="btn" href="#catalogo">Ver catálogo</a>
            <Social settings={settings} />
          </div>
        </div>
        <div className="tape" aria-hidden="true"><div>{TAPE}</div></div>
        <section className="shop" id="catalogo">
          <h2>Catálogo</h2>
          <Shop products={items} whatsapp={settings.whatsapp} />
          <Social settings={settings} />
        </section>
      </main>
      <footer>
        <Social settings={settings} />
        Deporte Total
      </footer>
    </>
  );
}
