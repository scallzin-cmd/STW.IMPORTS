import React, { useEffect, useMemo, useState } from 'react';
import {
  Shirt, Footprints, ShoppingBag, Search, Menu, X, Instagram, Plus,
  Pencil, Trash2, LogIn, LogOut, ImagePlus, Package, LayoutDashboard,
  ChevronDown, Tag, MessageCircle, ArrowUpRight
} from 'lucide-react';
import { isSupabaseReady, supabase } from './supabase';

const CATEGORIES = [
  { name: 'Camisetas', icon: Shirt },
  { name: 'Moletons', icon: Package },
  { name: 'Calças', icon: Tag },
  { name: 'Calções', icon: Shirt },
  { name: 'Chinelos', icon: Footprints },
];
const demo = [
  { id:'demo-1', name:'Camiseta Oversized', category:'Camisetas', price:89.90, description:'Modelagem confortável para o dia a dia.', image_url:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=85', active:true },
  { id:'demo-2', name:'Moletom Street', category:'Moletons', price:159.90, description:'Visual urbano e confortável.', image_url:'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900&q=85', active:true },
  { id:'demo-3', name:'Calça Cargo', category:'Calças', price:139.90, description:'Estilo streetwear com ótimo caimento.', image_url:'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=900&q=85', active:true },
  { id:'demo-4', name:'Calção Casual', category:'Calções', price:79.90, description:'Leve e versátil.', image_url:'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=900&q=85', active:true },
];
const money = n => Number(n || 0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const blank = { name:'', category:'Camisetas', price:'', description:'', image_url:'', stock:0, active:true };

export default function App() {
  const [products,setProducts] = useState(demo);
  const [category,setCategory] = useState('Todos');
  const [search,setSearch] = useState('');
  const [adminOpen,setAdminOpen] = useState(false);
  const [session,setSession] = useState(null);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [loginError,setLoginError] = useState('');
  const [editing,setEditing] = useState(null);
  const [form,setForm] = useState(blank);
  const [saving,setSaving] = useState(false);
  const [notice,setNotice] = useState('');
  const [mobileMenu,setMobileMenu] = useState(false);

  useEffect(() => {
    if (!isSupabaseReady) return;
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s)=>setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  async function loadProducts() {
    if (!isSupabaseReady) return;
    const {data,error} = await supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false});
    if (!error) setProducts(data || []);
  }
  useEffect(() => { loadProducts(); }, []);

  const visible = useMemo(()=>products.filter(p =>
    (category==='Todos' || p.category===category) &&
    `${p.name} ${p.description||''}`.toLowerCase().includes(search.toLowerCase())
  ),[products,category,search]);

  async function login(e) {
    e.preventDefault(); setLoginError('');
    if (!isSupabaseReady) { setLoginError('Configure primeiro as chaves do Supabase no arquivo .env.'); return; }
    const {error} = await supabase.auth.signInWithPassword({email,password});
    if (error) setLoginError('Não foi possível entrar. Confira seu e-mail e senha.');
    else { setPassword(''); setNotice('Login realizado.'); }
  }
  async function logout() { await supabase.auth.signOut(); setEditing(null); setAdminOpen(false); }
  function startNew() { setEditing('new'); setForm(blank); }
  function startEdit(p) { setEditing(p.id); setForm({...p,price:String(p.price),stock:String(p.stock ?? 0)}); }
  async function saveProduct(e) {
    e.preventDefault();
    if (!session || !isSupabaseReady) return;
    setSaving(true); setNotice('');
    const payload = {...form,price:Number(form.price),stock:Number(form.stock||0),updated_at:new Date().toISOString()};
    delete payload.id; delete payload.created_at;
    let result;
    if (editing==='new') result = await supabase.from('products').insert(payload);
    else result = await supabase.from('products').update(payload).eq('id',editing);
    setSaving(false);
    if (result.error) { setNotice('Erro ao salvar: '+result.error.message); return; }
    setNotice('Produto salvo com sucesso!'); setEditing(null); await loadProducts();
  }
  async function deleteProduct(id) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    const {error} = await supabase.from('products').delete().eq('id',id);
    setNotice(error ? 'Não foi possível excluir.' : 'Produto excluído.');
    await loadProducts();
  }
  async function uploadImage(file) {
    if (!file || !session || !isSupabaseReady) return;
    const ext = file.name.split('.').pop();
    const path = `${crypto.randomUUID()}.${ext}`;
    const {error} = await supabase.storage.from('product-images').upload(path,file,{upsert:false});
    if (error) { setNotice('Erro no envio da imagem: '+error.message); return; }
    const {data} = supabase.storage.from('product-images').getPublicUrl(path);
    setForm(f=>({...f,image_url:data.publicUrl}));
    setNotice('Imagem enviada.');
  }

  const categoryPhotos = {
    'Camisetas':'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=85',
    'Moletons':'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=85',
    'Calças':'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=85',
    'Calções':'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&q=85',
    'Chinelos':'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=500&q=85'
  };
  return <div className="app">
    <div className="announcement">STW.IMPORTS — ESTILO QUE FALA POR VOCÊ <span>•</span> CONFIRA AS NOVIDADES</div>
    <header className="topbar">
      <button className="icon-btn mobile-toggle" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Menu">{mobileMenu?<X/>:<Menu/>}</button>
      <a className="brand" href="#inicio">STW<span>.</span>IMPORTS</a>
      <label className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="O que você está buscando?"/></label>
      <div className="head-actions">
        <button className="header-link" onClick={()=>setAdminOpen(true)}><LayoutDashboard size={19}/><span>Minha conta</span></button>
        <a className="header-link" href="#produtos"><ShoppingBag size={19}/><span>Produtos</span></a>
      </div>
      <nav className={mobileMenu?'nav open':'nav'}>
        <a href="#inicio" onClick={()=>setMobileMenu(false)}>Início</a>
        {CATEGORIES.map(c=><a href="#categorias" key={c.name} onClick={()=>{setCategory(c.name);setMobileMenu(false)}}>{c.name}</a>)}
        <a href="#promocoes" onClick={()=>setMobileMenu(false)}>Promoções</a>
      </nav>
    </header>

    <main>
      <section className="hero" id="inicio">
        <img className="hero-photo" src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1900&q=90" alt="Coleção de moda streetwear"/>
        <div className="hero-shade"></div>
        <div className="hero-content">
          <span className="eyebrow">NOVA COLEÇÃO • STW.IMPORTS</span>
          <h1>SEU ESTILO.<br/><em>SUA IDENTIDADE.</em></h1>
          <p>Peças selecionadas para quem não tem medo de expressar sua personalidade.</p>
          <a className="white-btn" href="#produtos">COMPRAR AGORA <ArrowUpRight size={17}/></a>
        </div>
        <div className="hero-pagination"><b></b><i></i><i></i></div>
      </section>

      <section className="categories section" id="categorias">
        <div className="section-heading"><div><span className="eyebrow">ESCOLHA SUA PEÇA</span><h2>CATEGORIAS</h2></div><button className="see-all" onClick={()=>setCategory('Todos')}>VER TODAS ↗</button></div>
        <div className="category-strip">
          {CATEGORIES.map(({name,icon:Icon})=><button className={'category-card '+(category===name?'selected':'')} key={name} onClick={()=>{setCategory(category===name?'Todos':name);document.querySelector('#produtos')?.scrollIntoView({behavior:'smooth'});}}>
            <span className="category-photo"><img src={categoryPhotos[name]} alt={name}/><span className="category-icon"><Icon size={17}/></span></span><strong>{name}</strong>
          </button>)}
        </div>
      </section>

      <section className="products section" id="produtos">
        <div className="section-heading"><div><span className="eyebrow">SELECIONADOS PARA VOCÊ</span><h2>{category==='Todos'?'MAIS PROCURADOS':category.toUpperCase()}</h2></div>
          <button className="see-all" onClick={()=>setCategory('Todos')}>VER TODOS ↗</button>
        </div>
        {!isSupabaseReady && <div className="setup-note">Prévia da loja: conecte o Supabase para publicar e administrar seus produtos.</div>}
        <div className="product-grid">
          {visible.map((p,i)=><article className="product-card" key={p.id}>
            <div className="product-image">{p.image_url?<img src={p.image_url} alt={p.name}/>:<div className="image-placeholder"><ImagePlus size={32}/></div>}<span className="product-tag">{i===0?'DESTAQUE':'STW.IMPORTS'}</span><button className="quick-buy" onClick={()=>window.open(`https://wa.me/?text=${encodeURIComponent(`Olá! Tenho interesse em ${p.name} por ${money(p.price)}. Ainda está disponível?`)}`,'_blank')}>COMPRAR</button></div>
            <div className="product-info"><div><span className="product-cat">{p.category}</span><h3>{p.name}</h3><p>{p.description}</p></div><strong>{money(p.price)}</strong></div>
            <a className="product-cta" href={`https://wa.me/?text=${encodeURIComponent(`Olá! Tenho interesse em ${p.name} por ${money(p.price)}. Ainda está disponível?`)}`} target="_blank" rel="noreferrer">COMPRAR PELO WHATSAPP <ArrowUpRight size={15}/></a>
          </article>)}
        </div>
        {visible.length===0 && <div className="empty">Nenhum produto encontrado nesta categoria.</div>}
      </section>

      <section className="promo-banner" id="promocoes">
        <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800&q=85" alt="Moda e estilo"/>
        <div className="promo-overlay"></div><div className="promo-copy"><span className="eyebrow">STW.IMPORTS • DROP EXCLUSIVO</span><h2>SEU PRÓXIMO<br/>LOOK ESTÁ AQUI.</h2><p>Descubra peças que combinam com você.</p><a className="white-btn" href="#produtos">CONFERIR COLEÇÃO ↗</a></div>
      </section>

      <section className="benefits">
        <div><Package/><strong>ENVIO PARA TODO O BRASIL</strong><span>Consulte condições de entrega</span></div>
        <div><ShoppingBag/><strong>COMPRA FÁCIL</strong><span>Atendimento direto pelo WhatsApp</span></div>
        <div><Tag/><strong>NOVIDADES SEMPRE</strong><span>Fique de olho nos novos drops</span></div>
      </section>

      <section className="testimonials section">
        <div className="section-heading"><div><span className="eyebrow">QUEM COMPRA, RECOMENDA</span><h2>O QUE DIZEM NOSSOS CLIENTES</h2></div></div>
        <div className="testimonial-grid">
          <article><div className="stars">★★★★★</div><p>“Produto muito bom, chegou certinho e gostei demais da qualidade!”</p><strong>Cliente STW.</strong></article>
          <article><div className="stars">★★★★★</div><p>“Atendimento rápido e peças estilosas. Com certeza vou comprar de novo.”</p><strong>Cliente STW.</strong></article>
          <article><div className="stars">★★★★★</div><p>“Curti muito o caimento e o visual. Recomendo!”</p><strong>Cliente STW.</strong></article>
        </div>
      </section>

      <section className="newsletter">
        <div><span className="eyebrow">FIQUE POR DENTRO</span><h2>RECEBA AS NOVIDADES<br/>DA STW.IMPORTS</h2><p>Novas coleções, lançamentos e ofertas especiais.</p></div>
        <a href="https://wa.me/?text=Olá! Quero receber novidades da STW.IMPORTS." target="_blank" rel="noreferrer" className="white-btn">QUERO RECEBER <ArrowUpRight size={16}/></a>
      </section>
    </main>
    <footer>
      <div className="footer-main"><div className="footer-brand"><a className="brand" href="#inicio">STW<span>.</span>IMPORTS</a><p>Seu estilo. Sua identidade.<br/>Vista sua personalidade.</p><a className="instagram-link" href="https://instagram.com/" target="_blank" rel="noreferrer"><Instagram size={18}/> Instagram</a></div>
        <div><strong>INSTITUCIONAL</strong><a href="#inicio">Início</a><a href="#categorias">Categorias</a><a href="#promocoes">Promoções</a></div>
        <div><strong>ATENDIMENTO</strong><a href="https://wa.me/" target="_blank" rel="noreferrer">Fale conosco</a><a href="#produtos">Produtos</a><a href="#inicio">Dúvidas frequentes</a></div>
        <div><strong>MINHA CONTA</strong><button onClick={()=>setAdminOpen(true)}>Painel administrativo</button><span>Gerencie sua loja</span></div>
      </div>
      <div className="footer-bottom"><span>© 2026 STW.IMPORTS — TODOS OS DIREITOS RESERVADOS.</span><span>FEITO PARA QUEM TEM ESTILO.</span></div>
    </footer>
    <a className="whatsapp-float" href="https://wa.me/?text=Olá! Vim pelo site da STW.IMPORTS." target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={23}/></a>

    {adminOpen && <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setAdminOpen(false);}}>
      <aside className="admin-panel">
        <div className="admin-head"><div><span className="eyebrow">ÁREA RESTRITA</span><h2>PAINEL ADMIN</h2></div><button className="icon-btn" onClick={()=>setAdminOpen(false)}><X/></button></div>
        {!session ? <form className="login-form" onSubmit={login}><div className="admin-icon"><LogIn/></div><h3>Entrar na administração</h3><p>Use o e-mail e a senha cadastrados no Supabase.</p>
          <label>E-MAIL<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="seuemail@exemplo.com"/></label>
          <label>SENHA<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Sua senha"/></label>
          {loginError&&<p className="error">{loginError}</p>}<button className="black-btn" type="submit">ENTRAR <ArrowUpRight size={16}/></button>
          {!isSupabaseReady&&<p className="hint">O painel ficará disponível depois de conectar o projeto Supabase e criar seu usuário administrador.</p>}
        </form> : <div className="admin-body">
          <div className="admin-welcome"><div><span className="eyebrow">BEM-VINDO(A)</span><h3>Gerencie sua loja.</h3></div><button className="text-btn" onClick={logout}><LogOut size={15}/> Sair</button></div>
          {notice&&<div className="notice">{notice}</div>}
          {editing ? <form className="product-form" onSubmit={saveProduct}><h3>{editing==='new'?'Adicionar produto':'Editar produto'}</h3>
            <label>Nome do produto<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label>
            <label>Categoria<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATEGORIES.map(c=><option key={c.name}>{c.name}</option>)}</select></label>
            <label>Preço (R$)<input type="number" min="0" step="0.01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required/></label>
            <label>Estoque / quantidade<input type="number" min="0" step="1" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label>
            <label>Descrição<textarea rows="3" value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></label>
            <label>Link da imagem<input value={form.image_url||''} onChange={e=>setForm({...form,image_url:e.target.value})} placeholder="https://..."/></label>
            <label className="upload-label">OU ENVIAR FOTO<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0])}/></label>
            <label className="check-label"><input type="checkbox" checked={!!form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Produto visível na loja</label>
            <div className="form-actions"><button type="button" className="light-btn" onClick={()=>setEditing(null)}>CANCELAR</button><button className="black-btn" disabled={saving}>{saving?'SALVANDO...':'SALVAR PRODUTO'}</button></div>
          </form> : <>
            <button className="black-btn add-btn" onClick={startNew}><Plus size={17}/> ADICIONAR PRODUTO</button>
            <div className="admin-list-title"><strong>PRODUTOS CADASTRADOS</strong><span>{products.length} itens</span></div>
            {products.map(p=><div className="admin-product" key={p.id}><div className="admin-thumb">{p.image_url&&<img src={p.image_url} alt=""/>}</div><div className="admin-product-name"><strong>{p.name}</strong><span>{p.category} · {money(p.price)}</span></div><button className="icon-btn" onClick={()=>startEdit(p)}><Pencil size={16}/></button><button className="icon-btn danger" onClick={()=>deleteProduct(p.id)}><Trash2 size={16}/></button></div>)}
          </>}
        </div>}
      </aside>
    </div>}
  </div>;
}
