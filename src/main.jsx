import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const MEDIA = {
  hero: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-1.webp',
  biz: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-2.webp',
  r15: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-3.webp',
  sahara: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-4.webp',
  titan: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-5.webp',
}

const categories = ['Econômicas e urbanas', 'Esportivas', 'Aventureiras e robustas', 'Street e versáteis', 'Seminovas']
const categoryLabels = ['Urbanas', 'Esportivas', 'Aventureiras', 'Street', 'Seminovas']
const bikes = [
  { id: 'honda-biz', brand: 'Honda', model: 'Biz 125', category: categories[0], year: 2026, cc: 125, condition: '0 km', status: 'A confirmar', image: MEDIA.biz, featured: true },
  { id: 'honda-pop-110', brand: 'Honda', model: 'Pop 110i', category: categories[0], year: 2026, cc: 110, condition: '0 km', status: 'A confirmar', image: MEDIA.biz },
  { id: 'honda-cg-fan', brand: 'Honda', model: 'CG 160 Fan', category: categories[3], year: 2026, cc: 160, condition: '0 km', status: 'A confirmar', image: MEDIA.titan, featured: true },
  { id: 'yamaha-r15', brand: 'Yamaha', model: 'R15', category: categories[1], year: 2025, cc: 155, condition: '0 km', status: 'A confirmar', image: MEDIA.r15, featured: true },
  { id: 'honda-bros-160', brand: 'Honda', model: 'Bros 160', category: categories[2], year: 2025, cc: 160, condition: '0 km', status: 'A confirmar', image: MEDIA.sahara, featured: true },
  { id: 'honda-sahara-300', brand: 'Honda', model: 'Sahara 300 Adventure', category: categories[2], year: 2025, cc: 300, condition: '0 km', status: 'A confirmar', image: MEDIA.sahara, featured: true },
  { id: 'honda-titan', brand: 'Honda', model: 'Titan', category: categories[3], year: 2025, cc: 160, condition: 'Seminova', status: 'A confirmar', image: MEDIA.titan },
  { id: 'yamaha-fazer-250', brand: 'Yamaha', model: 'Fazer 250', category: categories[3], year: 2025, cc: 250, condition: 'Seminova', status: 'A confirmar', image: MEDIA.titan, featured: true },
]

const benefits = [
  ['Até 18x no cartão', 'Consulte as condições de parcelamento.'],
  ['Sua usada na entrada', 'Aceitamos sua moto mediante avaliação.'],
  ['Entrega no Maranhão', 'Gratuita, conforme condições da loja.'],
  ['Capacete e tanque cheio', 'Benefícios conforme a oferta vigente.'],
]
const faqs = [
  ['A loja entrega em todo o Maranhão?', 'Sim. A Samuel Motos oferece entrega gratuita em todo o Maranhão, conforme as condições da loja. Consulte os detalhes para sua cidade.'],
  ['A moto acompanha capacete e tanque cheio?', 'Sim, conforme as condições comerciais e a oferta vigente da loja. Confirme esses benefícios com o vendedor.'],
  ['Posso usar minha moto como entrada?', 'Sim. Sua moto usada pode fazer parte da negociação, mediante avaliação.'],
  ['A Samuel Motos faz financiamento?', 'Sim. A simulação é gratuita. A aprovação do financiamento depende da análise de crédito realizada pelo banco.'],
  ['A loja aceita cartão de crédito?', 'Sim. Há possibilidade de parcelamento em até 18x, conforme as condições da operação.'],
  ['Como confirmar a disponibilidade de uma moto?', 'Escolha o modelo e fale com a equipe. Confirmamos as unidades, cores, anos e condições disponíveis para você.'],
]

function navigate(path) { window.history.pushState({}, '', path); window.dispatchEvent(new PopStateEvent('popstate')) }
function money(value) { return value ? Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '' }
function whatsapp(number, text) { window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer') }

function Header({ onSimulate }) {
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const submit = (e) => { e.preventDefault(); navigate(`/?busca=${encodeURIComponent(query)}#catalogo`); setMenu(false) }
  return <header className="site-header">
    <a className="brand" href="/" onClick={(e) => { e.preventDefault(); navigate('/') }} aria-label="Samuel Motos início"><span className="brand-mark">SM</span><span className="brand-name">SAMUEL<small>MOTOS</small></span></a>
    <form className="header-search" onSubmit={submit} role="search"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Qual moto você procura?" aria-label="Qual moto você procura?" /><button className="btn" type="submit">Buscar</button></form>
    <button className="menu-button" onClick={() => setMenu(!menu)} aria-expanded={menu}>Menu</button>
    <nav className={menu ? 'main-nav open' : 'main-nav'}>
      <a href="/#catalogo" onClick={(e) => { e.preventDefault(); navigate('/#catalogo'); setMenu(false) }}>Motos</a>
      <a href="/#vantagens" onClick={(e) => { e.preventDefault(); navigate('/#vantagens'); setMenu(false) }}>Vantagens</a>
      <a href="/contato/" onClick={(e) => { e.preventDefault(); navigate('/contato/'); setMenu(false) }}>Contato</a>
      <button className="btn" onClick={() => { onSimulate(); setMenu(false) }}>Simular grátis</button>
    </nav>
  </header>
}

function Footer() { return <footer><div><strong>SAMUEL MOTOS</strong><p>Realizando sonhos.</p></div><div><a href="https://www.instagram.com/samuelmotoss10/" target="_blank" rel="noreferrer">@samuelmotoss10</a><p>Miranda do Norte · MA</p></div><small>Imagens ilustrativas dos fabricantes. Consulte disponibilidade, ano, versão e condições. Financiamento sujeito à análise e aprovação do banco.</small></footer> }
function Eyebrow({ children }) { return <span className="eyebrow">{children}</span> }
function Benefits() { return <section className="section advantages" id="vantagens"><Eyebrow>POR QUE A SAMUEL MOTOS</Eyebrow><h2>Facilidades para sua conquista.</h2><div className="benefits">{benefits.map(([title, text], index) => <div key={title}><span className="benefit-number">0{index + 1}</span><h3>{title}</h3><p>{text}</p></div>)}</div></section> }
function Cta({ onSimulate }) { return <section className="cta"><div><Eyebrow>DÊ O PRÓXIMO PASSO</Eyebrow><h2>Sua próxima moto<br /><em>começa aqui.</em></h2><p>Simulação gratuita. Financiamento sujeito à análise e aprovação do banco.</p></div><button className="btn dark simulation-primary" onClick={onSimulate}>Fazer minha simulação gratuita</button></section> }
function Faq() { return <section className="section faq"><Eyebrow>TIRE SUAS DÚVIDAS</Eyebrow><h2>Dúvidas frequentes</h2>{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section> }

function CategoryTiles() { return <section className="category-section"><div className="categories">{categoryLabels.map((label, i) => <a key={label} className="category" href={`/?categoria=${i}#catalogo`} onClick={(e) => { e.preventDefault(); navigate(`/?categoria=${i}#catalogo`) }}><span className="category-photo"><img src={[MEDIA.biz, MEDIA.r15, MEDIA.sahara, MEDIA.titan, MEDIA.biz][i]} alt="" /></span><strong>{label}</strong></a>)}</div></section> }
function Hero() {
  const [slide, setSlide] = useState(0); const [paused, setPaused] = useState(false)
  useEffect(() => { if (paused) return; const id = setInterval(() => setSlide((s) => (s + 1) % 2), 5000); return () => clearInterval(id) }, [paused])
  return <section className="hero-slider"><div className="hero-slides">
    <article className={`hero-slide ${slide === 0 ? 'is-active' : ''}`}><img src={MEDIA.hero} alt="Motociclista na estrada ao pôr do sol" /><div className="hero-copy"><Eyebrow>SAMUEL MOTOS</Eyebrow><h1>Sua próxima conquista<br /><em>começa aqui.</em></h1><p>Encontre a moto que combina com você.</p><a className="btn" href="#catalogo">Explorar motos</a></div></article>
    <article className={`hero-slide product-slide ${slide === 1 ? 'is-active' : ''}`}><img src={MEDIA.sahara} alt="Honda Sahara 300 Adventure" /><div className="hero-copy"><Eyebrow>DESTAQUE DA SEMANA</Eyebrow><h2>Novos caminhos.<br />Novas conquistas.</h2><p>Conheça a Sahara Adventure.</p><a className="btn" href="/motos/honda-sahara-300/" onClick={(e) => { e.preventDefault(); navigate('/motos/honda-sahara-300/') }}>Ver modelo</a></div></article>
  </div><div className="slide-controls">{[0, 1].map((i) => <button key={i} className={`slide-dot ${slide === i ? 'active' : ''}`} onClick={() => setSlide(i)} aria-label={`Mostrar slide ${i + 1}`} />)}<button className="slide-pause" onClick={() => setPaused(!paused)}>{paused ? 'Retomar' : 'Pausar'}</button></div></section>
}

function BikeCard({ bike, onSimulate }) { return <article className="card"><a href={`/motos/${bike.id}/`} onClick={(e) => { e.preventDefault(); navigate(`/motos/${bike.id}/`) }}><div className="bike-photo">{bike.featured && <span className="badge">Destaque da semana</span>}<img className="model-photo" src={bike.image} alt={`${bike.brand} ${bike.model}`} loading="lazy" /></div></a><div className="card-body"><span className="brand">{bike.brand}</span><h3><a href={`/motos/${bike.id}/`} onClick={(e) => { e.preventDefault(); navigate(`/motos/${bike.id}/`) }}>{bike.model} {bike.year}</a></h3><p className="meta">{bike.category}</p><p className="price">Consulte as condições</p><div className="card-actions"><button className="btn dark" onClick={() => navigate(`/motos/${bike.id}/`)}>Ver moto</button><button className="btn" onClick={() => onSimulate(bike)}>Simular grátis</button></div></div></article> }
function Catalog({ onSimulate }) {
  const params = new URLSearchParams(window.location.search)
  const [filters, setFilters] = useState({ search: params.get('busca') || '', brand: '', category: params.get('categoria') !== null ? categories[Number(params.get('categoria'))] || '' : '', sort: 'default', year: '', cc: '', condition: '', status: '', model: '' })
  const [more, setMore] = useState(false)
  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value }))
  const filtered = useMemo(() => { let list = bikes.filter((b) => `${b.brand} ${b.model}`.toLowerCase().includes(filters.search.toLowerCase()) && (!filters.brand || b.brand === filters.brand) && (!filters.category || b.category === filters.category) && (!filters.year || b.year === Number(filters.year)) && (!filters.cc || b.cc === Number(filters.cc)) && (!filters.condition || b.condition === filters.condition) && (!filters.status || b.status === filters.status) && (!filters.model || b.model.toLowerCase().includes(filters.model.toLowerCase()))); if (filters.sort === 'az') list.sort((a, b) => a.model.localeCompare(b.model)); if (filters.sort === 'za') list.sort((a, b) => b.model.localeCompare(a.model)); return list }, [filters])
  const clear = () => setFilters({ search: '', brand: '', category: '', sort: 'default', year: '', cc: '', condition: '', status: '', model: '' })
  return <section className="section catalog" id="catalogo"><div className="section-head"><div><Eyebrow>ENCONTRE A SUA</Eyebrow><h2>Nossas motos</h2></div><p>Escolha seu modelo e consulte as condições.</p></div><div className="filters"><input value={filters.search} onChange={(e) => set('search', e.target.value)} placeholder="Buscar marca ou modelo" aria-label="Buscar marca ou modelo" /><select value={filters.brand} onChange={(e) => set('brand', e.target.value)}><option value="">Todas as marcas</option><option>Honda</option><option>Yamaha</option></select><select value={filters.category} onChange={(e) => set('category', e.target.value)}><option value="">Todas as categorias</option>{categories.map((c) => <option key={c}>{c}</option>)}</select><select value={filters.sort} onChange={(e) => set('sort', e.target.value)}><option value="default">Ordenar: apresentação</option><option value="az">Nome: A a Z</option><option value="za">Nome: Z a A</option></select><button className="filter-more" onClick={() => setMore(!more)}>{more ? 'Menos filtros −' : 'Mais filtros +'}</button></div>{more && <div className="extra"><input value={filters.year} onChange={(e) => set('year', e.target.value)} type="number" placeholder="Ano" /><input value={filters.cc} onChange={(e) => set('cc', e.target.value)} type="number" placeholder="Cilindrada (cc)" /><select value={filters.condition} onChange={(e) => set('condition', e.target.value)}><option value="">Todas as condições</option><option>0 km</option><option>Seminova</option></select><select value={filters.status} onChange={(e) => set('status', e.target.value)}><option value="">Qualquer disponibilidade</option><option>A confirmar</option><option>Disponível</option></select><input value={filters.model} onChange={(e) => set('model', e.target.value)} placeholder="Modelo específico" /></div>}<div className="results"><span>{filtered.length} modelos encontrados</span><button className="text-btn" onClick={clear}>Limpar filtros</button></div><div className="grid">{filtered.length ? filtered.map((bike) => <BikeCard key={bike.id} bike={bike} onSimulate={onSimulate} />) : <div className="empty">Nenhum modelo corresponde aos filtros. Tente outro modelo ou limpe os filtros.</div>}</div></section>
}

function Contact() { return <section className="section contact"><div><Eyebrow>VENHA NOS VISITAR</Eyebrow><h2>Samuel Motos</h2><p>Avenida do Comércio<br />Miranda do Norte – MA</p><p>Segunda a sexta, das 8h às 18h.</p><a className="instagram-link" href="https://www.instagram.com/samuelmotoss10/" target="_blank" rel="noreferrer">@samuelmotoss10</a><div className="actions"><button className="btn dark" onClick={() => whatsapp('5598985176792', 'Olá! Quero falar com um vendedor da Samuel Motos.')}>Falar com vendedor</button><a className="btn outline" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=Avenida+do+Comercio+Miranda+do+Norte+MA">Como chegar</a></div></div><div className="contact-note"><h3>Escolha. Simule. Conquiste.</h3><p>Vendas: (98) 98517-6792<br />Simulação: (98) 98400-7609</p><p>Seu modelo escolhido já vai na mensagem para facilitar o atendimento.</p></div></section> }
function About() { return <><section className="section about"><Eyebrow>DE MIRANDA DO NORTE PARA O MARANHÃO</Eyebrow><h2>Samuel Motos,<br />realizando sonhos.</h2><p>Encontre sua próxima moto com atendimento próximo e condições para sua conquista.</p></section><Benefits /><Cta onSimulate={() => window.dispatchEvent(new CustomEvent('open-simulation'))} /><Faq /></> }
function Home({ onSimulate }) { return <><CategoryTiles /><Hero /><Catalog onSimulate={onSimulate} /><Benefits /><Cta onSimulate={onSimulate} /><Contact /><Faq /></> }

function SimulationDialog({ bike, open, onClose }) {
  const [selected, setSelected] = useState(bike?.id || '')
  useEffect(() => setSelected(bike?.id || ''), [bike, open])
  if (!open) return null
  const submit = (e) => { e.preventDefault(); const data = new FormData(e.currentTarget); const selectedBike = bikes.find((b) => b.id === data.get('bike')); const lines = ['Olá! Quero fazer uma simulação gratuita.', `Nome: ${data.get('name')}`, `Cidade: ${data.get('city')}`, `Moto: ${selectedBike ? `${selectedBike.brand} ${selectedBike.model}` : 'quero ajuda para escolher'}`]; if (data.get('color')) lines.push(`Cor desejada: ${data.get('color')}`); if (data.get('downpayment')) lines.push(`Entrada: ${money(data.get('downpayment'))}`); lines.push(`Pagamento: ${data.get('payment')}`); if (data.get('notes')) lines.push(`Obs.: ${data.get('notes')}`); if (selectedBike) lines.push(`${window.location.origin}/motos/${selectedBike.id}/`); whatsapp('5598984007609', lines.join('\n')); onClose() }
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><dialog open className="simulation-dialog"><button className="close" onClick={onClose} aria-label="Fechar">×</button><Eyebrow>SEM CUSTO PARA SIMULAR</Eyebrow><h2>Sua conquista começa aqui.</h2><p className="chosen-bike">{bike ? `${bike.brand} ${bike.model}` : 'Escolha uma moto ou peça ajuda para encontrar a ideal.'}</p><div className="bank-notice"><strong>Simular é grátis.</strong> A aprovação do financiamento é feita pelo banco, após análise de crédito.</div><form className="simulation-form" onSubmit={submit}><label>Qual moto você gostou?<select name="bike" value={selected} onChange={(e) => setSelected(e.target.value)}><option value="">Quero ajuda para escolher</option>{bikes.map((b) => <option key={b.id} value={b.id}>{b.brand} {b.model}</option>)}</select></label><label>Seu nome<input name="name" required maxLength="100" placeholder="Como podemos chamar você?" /></label><label>Cidade / UF<input name="city" required maxLength="100" placeholder="Ex.: Miranda do Norte / MA" /></label><label>Cor de preferência (opcional)<input name="color" maxLength="60" placeholder="Quero conhecer as cores disponíveis" /></label><label>Entrada desejada (opcional)<input name="downpayment" type="number" min="0" step="0.01" placeholder="Valor em R$" /></label><label>Como deseja comprar?<select name="payment"><option>Financiamento</option><option>Cartão em até 18x</option><option>À vista</option><option>Moto usada na entrada</option><option>Quero orientação</option></select></label><label>Observações (opcional)<textarea name="notes" maxLength="500" placeholder="Conte o que procura" /></label><p className="status">Ao continuar, a ficha será aberta no WhatsApp de simulação: (98) 98400-7609. Revise a mensagem e envie por lá.</p><button className="btn" type="submit">Continuar no WhatsApp</button></form></dialog></div>
}

function Detail({ bike, onSimulate }) { return <><div className="page-title"><Eyebrow>CONHEÇA O MODELO</Eyebrow><h1>{bike.brand} {bike.model}</h1><p><a href="/" onClick={(e) => { e.preventDefault(); navigate('/') }}>Início</a> / Nossas motos / {bike.model}</p></div><section className="section detail"><div><div className="bike-photo detail-photo">{bike.featured && <span className="badge">Destaque da semana</span>}<img className="model-photo" src={bike.image} alt={`${bike.brand} ${bike.model}`} /></div><p className="status">Imagem ilustrativa. Consulte a versão e as cores disponíveis.</p></div><div><Eyebrow>{bike.category}</Eyebrow><h2>{bike.brand} {bike.model}</h2><div className="notice">Consulte disponibilidade, cores e condições com a equipe.</div><h3>Consulte as condições</h3><p className="intro">Conheça as opções para encontrar a motocicleta que combina com sua rotina. Consulte nossa equipe sobre este modelo e as condições de negociação.</p><dl className="specs">{[['Marca', bike.brand], ['Modelo', bike.model], ['Ano/modelo', bike.year], ['Cilindrada', `${bike.cc} cc`], ['Condição', bike.condition], ['Disponibilidade', bike.status]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><div className="actions"><button className="btn" onClick={() => whatsapp('5598985176792', `Olá! Tenho interesse na ${bike.brand} ${bike.model}.`)}>Tenho interesse nesta moto</button><button className="btn dark" onClick={() => onSimulate(bike)}>Simular financiamento gratuitamente</button><button className="text-btn" onClick={() => navigate('/#catalogo')}>Continuar escolhendo motos</button></div></div></section><Benefits /><Cta onSimulate={() => onSimulate(bike)} /><Faq /></> }
function Admin() { return <><div className="page-title"><Eyebrow>GESTÃO DO CATÁLOGO</Eyebrow><h1>Área administrativa</h1><p>Estrutura para preparação do cadastro</p></div><section className="section"><div className="notice"><b>Integração pendente — esta interface não é um painel autenticado.</b><br />Autenticação, permissões, banco de dados e armazenamento de fotos ainda precisam ser configurados.</div><h2>Preparar cadastro de moto</h2><p className="intro">Preencha e exporte um rascunho JSON para revisão.</p><form className="admin-form" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); const data = Object.fromEntries(fd.entries()); data.featured = fd.has('featured'); const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'samuel-motos-rascunho.json'; a.click(); URL.revokeObjectURL(a.href) }}><label>Marca<input name="brand" /></label><label>Modelo<input name="model" /></label><label>Ano/modelo<input name="year" type="number" /></label><label>Cilindrada<input name="cc" type="number" /></label><label>Categoria<select name="category">{categories.map((c) => <option key={c}>{c}</option>)}</select></label><label>Condição<select name="condition"><option>A confirmar</option><option>0 km</option><option>Seminova</option></select></label><label className="full">Descrição<textarea name="description" /></label><label><input name="featured" type="checkbox" /> Destacar na página inicial</label><div className="full"><button className="btn dark" type="submit">Exportar rascunho JSON ↓</button></div></form></section></> }

function App() {
  const [route, setRoute] = useState(window.location.pathname)
  const [sim, setSim] = useState(false); const [selectedBike, setSelectedBike] = useState(null)
  useEffect(() => { const onPop = () => setRoute(window.location.pathname); window.addEventListener('popstate', onPop); const onOpen = () => { setSelectedBike(null); setSim(true) }; window.addEventListener('open-simulation', onOpen); return () => { window.removeEventListener('popstate', onPop); window.removeEventListener('open-simulation', onOpen) } }, [])
  const onSimulate = (bike = null) => { setSelectedBike(bike); setSim(true) }
  let content
  if (route.startsWith('/motos/')) { const bike = bikes.find((b) => b.id === route.split('/')[2]); content = bike ? <Detail bike={bike} onSimulate={onSimulate} /> : <section className="section"><h1>Modelo não encontrado.</h1><button className="btn" onClick={() => navigate('/')}>Voltar ao catálogo</button></section> }
  else if (route.startsWith('/contato')) content = <><Contact /><Cta onSimulate={onSimulate} /><Faq /></>
  else if (route.startsWith('/sobre')) content = <About />
  else if (route.startsWith('/admin')) content = <Admin />
  else content = <Home onSimulate={onSimulate} />
  return <><Header onSimulate={() => onSimulate()} /><main>{content}</main><Footer /><button className="floating" onClick={() => onSimulate()}>WhatsApp</button><SimulationDialog bike={selectedBike} open={sim} onClose={() => setSim(false)} /></>
}

createRoot(document.getElementById('root')).render(<App />)
