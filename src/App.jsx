import React, { useEffect, useState } from 'react';
import { BookOpen, Heart, Sparkles, Sun, Music2, BookHeart, Leaf, Ghost, House, Package, MessageCircle, ChevronRight, Search, X, MoreVertical, FileText } from 'lucide-react';
import FoolTarotIcon from './FoolTarotIcon';
import { supabase } from './lib/supabase';
import Bruxaria from './Bruxaria';
import AuthModal from './AuthModal';
import ManualEditor from './ManualEditor';
import PdfLibrary from './PdfLibrary';
import KnowledgeTopicPdfs from './KnowledgeTopicPdfs';
import TarotLibrary from './TarotLibrary';

const contactUrl = 'https://wa.me/555397096448?text=Ol%C3%A1%21%20Vim%20pelo%20site%20OS%20SONHOS%20e%20gostaria%20de%20conhecer%20seu%20trabalho.';
const categories = ['Todos', 'Orixás', 'Linhas de trabalho', 'Pontos cantados', 'Manifestações espirituais', 'Duendes e elementais', 'Bonecas assombradas', 'Casas assombradas', 'Objetos assombrados'];
const topics = [
  { icon: Sun, title: 'Orixás', desc: 'Histórias, símbolos e referências de cada Orixá.' },
  { icon: Sparkles, title: 'Linhas de trabalho', desc: 'Conheça as linhas e suas formas de atuação espiritual.' },
  { icon: Music2, title: 'Pontos cantados', desc: 'Pontos de entidades, organizados por linha e falange.' },
  { icon: BookHeart, title: 'Manifestações espirituais', desc: 'Formas de manifestação e expressão da espiritualidade.' },
  { icon: Leaf, title: 'Duendes e elementais', desc: 'Folclore, elementais, cores e práticas simbólicas seguras.' },
  { icon: Ghost, title: 'Bonecas assombradas', desc: 'Haunted Dolls: histórias, lendas e relatos sobre bonecas.' },
  { icon: House, title: 'Casas assombradas', desc: 'Haunted Houses: lugares, folclore e relatos de assombração.' },
  { icon: Package, title: 'Objetos assombrados', desc: 'Haunted Objects: objetos associados a histórias misteriosas.' }
];

export default function App() {
  const [page, setPage] = useState('Início');
  const [articles, setArticles] = useState([]);
  const [busy, setBusy] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [opened, setOpened] = useState('tarot-introducao');
  const [notice, setNotice] = useState('');
  const [pixCopied, setPixCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadArticles() {
      if (!supabase) {
        setBusy(false);
        setNotice('A biblioteca está temporariamente indisponível. Entre em contato para conhecer os atendimentos.');
        return;
      }
      const { data, error } = await supabase
        .from('knowledge_articles')
        .select('id,category,title,summary,body,points,sort_order')
        .eq('published', true)
        .order('sort_order');
      if (!active) return;
      setBusy(false);
      if (error) {
        setNotice('Não foi possível carregar a biblioteca neste momento.');
        return;
      }
      setArticles(data || []);
      if (data && data.length && !data.some(item => item.id === opened)) setOpened(data[0].id);
    }
    loadArticles();
    return () => { active = false; };
  }, []);

  async function verifyEditorAccess(user) {
    const email = (user?.email || '').toLowerCase();
    if (email !== 'rafaellav0979@gmail.com') {
      await supabase.auth.signOut(); setAdminUser(null);
      setNotice('Este e-mail não tem autorização para editar o site.'); return false;
    }
    const { data, error } = await supabase.from('profiles').select('platform_role').eq('id', user.id).maybeSingle();
    if (error || data?.platform_role !== 'national_admin') {
      await supabase.auth.signOut(); setAdminUser(null);
      setNotice('A conta não possui permissão administrativa.'); return false;
    }
    setAdminUser(user); setShowAuth(false); setShowEditor(true); return true;
  }
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => { if (data.session?.user) verifyEditorAccess(data.session.user); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) Promise.resolve().then(() => verifyEditorAccess(session.user));
      else { setAdminUser(null); setShowEditor(false); }
    });
    return () => subscription.unsubscribe();
  }, []);
  async function signOutEditor() { await supabase.auth.signOut(); setAdminUser(null); setShowEditor(false); setNotice('Você saiu da área de edição.'); }  const normalizeText = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const articleCategory = item => normalizeText(item.category);
  const isTarotArticle = item => ['tarot', 'taro'].some(term => articleCategory(item).includes(term));
  const isGypsyDeckArticle = item => ['baralho cigano', 'lenormand'].some(term => articleCategory(item).includes(term));
  const isCardReadingArticle = item => isTarotArticle(item) || isGypsyDeckArticle(item) || articleCategory(item).includes('cartomancia');
  const scopedArticles = page === 'Tarô'
    ? articles.filter(isTarotArticle)
    : page === 'Baralho Cigano'
      ? articles.filter(isGypsyDeckArticle)
      : articles.filter(item => !isCardReadingArticle(item));
  const visibleArticles = scopedArticles.filter(item =>
    ((page === 'Tarô' || page === 'Baralho Cigano') || category === 'Todos' || item.category === category) &&
    (item.title + ' ' + item.summary + ' ' + item.body + ' ' + item.category).toLowerCase().includes(search.toLowerCase())
  );
  const currentArticle = visibleArticles.find(item => item.id === opened) || visibleArticles[0];

  function openCategory(name) {
    if (name === 'Tarot' || name === 'Tarô') {
      setPage('Tarô');
      setCategory('Todos');
    } else if (name === 'Baralho Cigano' || name === 'Lenormand') {
      setPage('Baralho Cigano');
      setCategory('Todos');
    } else {
      setPage('Conhecimento');
      setCategory(name);
    }
    setSearch('');
  }
  function navigateTo(name) {
    setPage(name);
    setCategory('Todos');
    setSearch('');
    setMobileMenuOpen(false);
  }


  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">✧</div>
        <div><strong>OS SONHOS</strong><small>CARTOMANCIA • ESPIRITUALIDADE</small></div>
      </div>
      <div className="side-label">MENU PRINCIPAL</div>
      <nav>
        <button className={'nav-item ' + (page === 'Início' ? 'active' : '')} onClick={() => setPage('Início')}><Sun size={19}/>Início</button>
        <button className={'nav-item ' + (page === 'Conhecimento' ? 'active' : '')} onClick={() => openCategory('Todos')}><BookOpen size={19}/>Conhecimento</button>
        <button className={'nav-item ' + (page === 'Meu trabalho com cartomancia' ? 'active' : '')} onClick={() => setPage('Meu trabalho com cartomancia')}><Sparkles size={19}/>Meu trabalho com cartomancia</button>
        <button className={'nav-item ' + (page === 'Tarô' ? 'active' : '')} onClick={() => navigateTo('Tarô')}><FoolTarotIcon size={22}/>Tarô</button>
        <button className={'nav-item ' + (page === 'Baralho Cigano' ? 'active' : '')} onClick={() => navigateTo('Baralho Cigano')}><Sparkles size={19}/>Baralho Cigano</button>
        <button className={"nav-item " + (page === 'Bruxaria' ? 'active' : '')} onClick={() => setPage('Bruxaria')}><Leaf size={19}/>Bruxaria</button>
        <button className={"nav-item " + (page === 'PDFs' ? 'active' : '')} onClick={() => setPage('PDFs')}><FileText size={19}/>Biblioteca PDF</button>
        <a className="nav-item" href={contactUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/>Meu contato</a>
      </nav>
      <div className="side-card"><div className="side-card-icon"><Heart size={18}/></div><strong>Escuta e acolhimento.</strong><span>Cartomancia e espiritualidade.</span></div>
    </aside>
    <main className="main">
      <header className="topbar">
        <div className="breadcrumb">OS SONHOS <span>/</span> {page}</div>
        <div className="top-actions"><button className="knowledge-edit-button site-edit-access" onClick={() => adminUser ? setShowEditor(true) : setShowAuth(true)}>{adminUser ? 'Editar conteúdo' : 'Editar manualmente'}</button>
          <button className="mobile-menu-trigger" aria-label="Abrir menu principal" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(value => !value)}><MoreVertical size={25}/><span>Menu</span></button><a className="profile" href={contactUrl} target="_blank" rel="noopener noreferrer"><span><MessageCircle size={17}/></span><div><b>Meu contato</b><small>Fale comigo pelo WhatsApp</small></div></a></div>
        {mobileMenuOpen && <><button className="mobile-menu-backdrop" aria-label="Fechar menu" onClick={() => setMobileMenuOpen(false)}></button><nav className="mobile-menu-panel" aria-label="Menu principal"><div className="mobile-menu-heading"><b>MENU PRINCIPAL</b><button onClick={() => setMobileMenuOpen(false)} aria-label="Fechar"><X size={19}/></button></div><button className={page === 'Início' ? 'active' : ''} onClick={() => {setPage('Início');setMobileMenuOpen(false);}}><Sun size={20}/>Início</button><button className={page === 'Conhecimento' ? 'active' : ''} onClick={() => {openCategory('Todos');setMobileMenuOpen(false);}}><BookOpen size={20}/>Conhecimento</button><button className={page === 'Meu trabalho com cartomancia' ? 'active' : ''} onClick={() => {setPage('Meu trabalho com cartomancia');setMobileMenuOpen(false);}}><Sparkles size={20}/>Meu trabalho com cartomancia</button><button className={page === 'Tarô' ? 'active' : ''} onClick={() => navigateTo('Tarô')}><FoolTarotIcon size={22}/>Tarô</button><button className={page === 'Baralho Cigano' ? 'active' : ''} onClick={() => navigateTo('Baralho Cigano')}><Sparkles size={20}/>Baralho Cigano</button><button className={page === 'Bruxaria' ? 'active' : ''} onClick={() => {setPage('Bruxaria');setMobileMenuOpen(false);}}><Leaf size={20}/>Bruxaria</button><button className={page === 'PDFs' ? 'active' : ''} onClick={() => {setPage('PDFs');setMobileMenuOpen(false);}}><FileText size={20}/>Biblioteca PDF</button><a href={contactUrl} target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)}><MessageCircle size={20}/>Meu contato</a></nav></>}
      </header>
      <div className="content">
        {notice && <div className="notice">{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}
        {page === 'Início' && <>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><Sparkles size={15}/> CARTOMANCIA • ESPIRITUALIDADE • AUTOCONHECIMENTO</div>
              <h1>Um espaço para<br/><em>encontrar novos caminhos.</em></h1>
              <p>Apresento meu trabalho com cartomancia e espiritualidade, utilizando o Baralho Cigano e o Tarot como instrumentos de leitura simbólica, reflexão e autoconhecimento.</p>
              <div className="hero-actions">
                <button className="primary" onClick={() => setPage('Meu trabalho com cartomancia')}>Conheça meu trabalho <ChevronRight size={17}/></button>
                <a className="secondary light" href={contactUrl} target="_blank" rel="noopener noreferrer">Fale comigo</a>
              </div>
            </div>
            <div className="hero-art"><div className="sun-ring"></div><div className="hero-symbol">✧</div><div className="hero-caption">INTUIÇÃO • REFLEXÃO • CAMINHOS</div></div>
          </section>
          <section className="welcome-row"><div><div className="section-kicker">MEU TRABALHO</div><h2>Meu trabalho com cartomancia</h2><p>Conheça o Tarot e o Baralho Cigano e explore conteúdos sobre Orixás, linhas de trabalho, pontos cantados, manifestações espirituais, duendes e elementais, bonecas, casas e objetos assombrados.</p></div><button className="text-link" onClick={() => openCategory('Todos')}>Explorar conteúdos <ChevronRight size={16}/></button></section>
          <div className="topic-grid">
            <button className="topic-card" onClick={() => navigateTo('Tarô')}><div className="topic-icon tarot-topic-icon"><FoolTarotIcon size={38}/></div><h3>Tarô</h3><p>78 cartas, Arcanos Maiores e Menores, símbolos e interpretações.</p><span>Conhecer <ChevronRight size={14}/></span></button>
            <button className="topic-card" onClick={() => navigateTo('Baralho Cigano')}><div className="topic-icon"><Sparkles size={21}/></div><h3>Baralho Cigano</h3><p>O sistema Lenormand e a leitura das combinações entre cartas.</p><span>Conhecer <ChevronRight size={14}/></span></button>
            {topics.map(({icon:Icon,title,desc}) => <button className="topic-card" key={title} onClick={() => openCategory(title)}><div className="topic-icon"><Icon size={21}/></div><h3>{title}</h3><p>{desc}</p><span>Explorar <ChevronRight size={14}/></span></button>)}
          </div>
          <section className="bottom-grid">
            <div className="panel"><div className="panel-head"><div><div className="section-kicker">ATENDIMENTOS</div><h2>Quer conversar comigo?</h2></div></div><p>Para saber mais sobre meu trabalho ou consultar disponibilidade de atendimento, fale diretamente comigo.</p><a className="primary" href={contactUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> Entrar em contato</a></div>
            <div className="quote-panel"><div className="quote-mark">“</div><p>Que cada leitura seja um convite à reflexão, ao cuidado e ao autoconhecimento.</p><span>ESPIRITUALIDADE</span><div className="quote-decoration">✧</div></div>
          </section>
        </>}
        {page === 'Meu trabalho com cartomancia' && <>
          <section className="knowledge-hero"><div><div className="eyebrow"><Sparkles size={15}/> ATENDIMENTOS E VALORES</div><h1>Meu trabalho com a cartomancia</h1><p>Conheça os baralhos, escolha sua tiragem e entre em contato para agendar sua leitura.</p></div><div className="knowledge-emblem">✧</div></section>
          <section className="cartomancy-section"><div className="section-kicker">BARALHOS</div><h2>Escolha seu baralho</h2><div className="cartomancy-grid"><article className="cartomancy-card"><div className="topic-icon"><Sparkles size={22}/></div><h3>Baralho Cigano</h3><p>Leituras com o sistema Lenormand, explorando símbolos e combinações das cartas.</p></article><article className="cartomancy-card"><div className="topic-icon"><BookOpen size={22}/></div><h3>Tarô</h3><p>Leituras com os Arcanos Maiores e Menores para reflexão e autoconhecimento.</p></article></div></section>
          <section className="cartomancy-section"><div className="section-kicker">VALORES DAS TIRAGENS</div><h2>Tipos de consulta</h2><div className="cartomancy-prices"><article className="price-card"><h3>Sim ou Não</h3><p>Uma pergunta objetiva.</p><div className="price-line"><span>Baralho Cigano</span><b>R$ 3,50</b></div><div className="price-line"><span>Tarô</span><b>R$ 5,50</b></div></article><article className="price-card"><h3>Tiragem Direta</h3><p>Uma leitura focada em uma situação.</p><div className="price-line"><span>Baralho Cigano</span><b>R$ 5,00</b></div><div className="price-line"><span>Tarô</span><b>R$ 7,00</b></div></article><article className="price-card"><h3>Tiragem Completa</h3><p>Uma leitura mais ampla e detalhada.</p><div className="price-line"><span>Baralho Cigano</span><b>R$ 10,00</b></div><div className="price-line"><span>Tarô</span><b>R$ 12,00</b></div></article></div></section>
          <section className="cartomancy-payment"><div className="section-kicker">PAGAMENTO E CONTATO</div><h2>Faça seu pagamento via Pix</h2><p className="pix-key">053 355 920 01</p><button className="primary" onClick={async () => { try { await navigator.clipboard.writeText('053 355 920 01'); setPixCopied(true); } catch { setNotice('Não foi possível copiar automaticamente. Selecione a chave Pix para copiar.'); } }}> {pixCopied ? 'Chave Pix copiada' : 'Copiar chave Pix'}</button><p>Depois, entre em contato para combinar sua consulta.</p><a className="primary contact-cta" href={contactUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> Falar pelo WhatsApp</a></section>
        </>}
        {(page === 'Conhecimento' || page === 'Tarô' || page === 'Baralho Cigano') && <>
          <section className="knowledge-hero"><div><div className="eyebrow"><BookOpen size={15}/> {page === 'Tarô' ? 'BIBLIOTECA DE TARÔ' : page === 'Baralho Cigano' ? 'BIBLIOTECA DE BARALHO CIGANO' : 'BIBLIOTECA DE ESPIRITUALIDADE E CONHECIMENTO'}</div><h1>{page === 'Tarô' ? 'Estudos de Tarô.' : page === 'Baralho Cigano' ? 'Estudos do Baralho Cigano.' : 'Conhecimento que ilumina.'}</h1><p>{page === 'Tarô' ? 'Conheça os Arcanos Maiores e Menores, os símbolos e os métodos de leitura do Tarô.' : page === 'Baralho Cigano' ? 'Estude o sistema Lenormand, os símbolos e as combinações das cartas.' : 'Conteúdos sobre tradições afro-brasileiras, folclore e espiritualidade, distinguindo história, crenças e interpretações contemporâneas.'}</p></div><div className="knowledge-emblem">✧</div></section>
          <div className="knowledge-intro"><div><div className="section-kicker">{page === 'Tarô' ? 'TRILHAS DE TARÔ' : page === 'Baralho Cigano' ? 'TRILHAS DO BARALHO CIGANO' : 'TRILHAS DE APRENDIZADO'}</div><h2>{page === 'Tarô' ? 'Explore os estudos de Tarô' : page === 'Baralho Cigano' ? 'Explore os estudos do Baralho Cigano' : 'Explore os conteúdos'}</h2><p>Leia no seu ritmo e conheça diferentes referências.</p></div><div className="knowledge-search"><Search size={17}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder={page === 'Tarô' ? 'Buscar arcano, carta, tiragem...' : page === 'Baralho Cigano' ? 'Buscar carta, combinação, tiragem...' : 'Buscar Orixá, linha, entidade...'}/></div></div>
          <div className="knowledge-filters">{((page === 'Tarô' || page === 'Baralho Cigano') ? ['Todos'] : categories).map(item => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
          {busy ? <div className="empty-state"><BookOpen size={32}/><h3>Carregando conteúdos...</h3></div> : <div className="knowledge-layout">
            <div className="knowledge-list">{visibleArticles.map(item => <button key={item.id} className={'knowledge-item ' + ((currentArticle?.id === item.id) ? 'active' : '')} onClick={() => setOpened(item.id)}><span>{item.category}</span><b>{item.title}</b><small>{item.summary}</small><em>Leia o conteúdo <ChevronRight size={14}/></em></button>)}</div>
            <div className="knowledge-detail">{currentArticle ? <article><div className="section-kicker">{currentArticle.category.toUpperCase()}</div><h2>{currentArticle.title}</h2><p className="knowledge-lead">{currentArticle.summary}</p><p>{currentArticle.body}</p>{currentArticle.points?.length > 0 && <><h3>Para guardar</h3><ul>{currentArticle.points.map(point => <li key={point}>{point}</li>)}</ul></>}<div className="knowledge-note"><Heart size={18}/><div><b>Um convite à reflexão</b><span>Os conteúdos distinguem fontes históricas, folclore, crenças religiosas e interpretações contemporâneas. Nomes, histórias e práticas variam entre regiões e tradições; não são apresentados como uma regra única nem como fatos científicos quando não há comprovação.</span></div></div><KnowledgeTopicPdfs topic={currentArticle.category} user={adminUser} /></article> : <div className="empty-state"><BookOpen size={32}/><h3>Nenhum conteúdo encontrado</h3><p>Tente outro assunto ou escolha uma categoria.</p></div>}</div>
          </div>}
          {page === 'Tarô' && <TarotLibrary user={adminUser} />}
          <div className="knowledge-footer"><Heart size={17}/><p>Conteúdos sobre cartomancia e espiritualidade, apresentados com respeito às tradições e às suas diferenças.</p></div>
        </>}
        {page === 'Bruxaria' && <Bruxaria />}
        {page === 'PDFs' && <PdfLibrary />}
        <footer>OS SONHOS <span>•</span> Cartomancia e espiritualidade <span>•</span> <a href={contactUrl} target="_blank" rel="noopener noreferrer">Entre em contato</a></footer>
      </div>
    </main>
    {showAuth && <AuthModal onClose={() => setShowAuth(false)} onSignedIn={user => verifyEditorAccess(user)} />}
    {showEditor && adminUser && <ManualEditor user={adminUser} onClose={() => setShowEditor(false)} onSignOut={signOutEditor} />}
    <a className="whatsapp-float" href={contactUrl} target="_blank" rel="noopener noreferrer" aria-label="Fale comigo pelo WhatsApp"><MessageCircle size={23}/><span>Fale comigo</span></a>
  </div>;
}
