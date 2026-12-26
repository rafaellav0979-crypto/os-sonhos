import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileText, Image, Upload, Trash2, Search, FolderOpen } from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const MAX_SIZE = 50 * 1024 * 1024;
const ACCEPTED = new Set(['application/pdf','image/jpeg','image/png','image/webp','image/gif','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.oasis.opendocument.text']);
const CATEGORIES = ['Arcanos Maiores','Arcanos Menores','Métodos de tiragem','Combinações de cartas','Apostilas e referências','Outros materiais'];
function fileKind(item) { return item.content_type?.startsWith('image/') ? 'Imagem' : 'Documento'; }

export default function TarotLibrary({ user }) {
  const [items,setItems]=useState([]), [title,setTitle]=useState(''), [description,setDescription]=useState('');
  const [category,setCategory]=useState(CATEGORIES[0]), [file,setFile]=useState(null), [query,setQuery]=useState('');
  const [busy,setBusy]=useState(false), [loading,setLoading]=useState(true), [message,setMessage]=useState('');

  async function load() {
    if (!isSupabaseConfigured || !supabase) { setItems([]); setLoading(false); setMessage('A biblioteca precisa da configuração do Supabase e da aplicação da migração SQL incluída no projeto.'); return; }
    const {data,error}=await supabase.from('tarot_library').select('id,title,description,category,file_name,file_size,content_type,storage_path,created_at').eq('published',true).order('created_at',{ascending:false});
    if(error)setMessage('Não foi possível carregar a biblioteca do Tarô. Verifique a configuração do banco de dados.');
    else setItems(data||[]);
    setLoading(false);
  }
  useEffect(()=>{load();},[]);
  const filtered=useMemo(()=>{const q=query.trim().toLocaleLowerCase('pt-BR');return items.filter(item=>!q||[item.title,item.description,item.category,item.file_name].join(' ').toLocaleLowerCase('pt-BR').includes(q));},[items,query]);

  async function upload(event) {
    event.preventDefault();
    if(!user){setMessage('Entre na conta administrativa para publicar materiais.');return;}
    if(!file){setMessage('Selecione um arquivo.');return;}
    const ext=file.name.split('.').pop()?.toLowerCase();
    if(!ACCEPTED.has(file.type)&&!['pdf','jpg','jpeg','png','webp','gif','doc','docx','odt'].includes(ext)){setMessage('Formato não permitido. Envie PDF, imagem ou documento DOC, DOCX ou ODT.');return;}
    if(file.size>MAX_SIZE){setMessage('O arquivo ultrapassa 50 MiB.');return;}
    if(!supabase){setMessage('O Supabase não está configurado.');return;}
    setBusy(true);setMessage('');
    const safe=file.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]/g,'-');
    const path=`${user.id}/tarot/${crypto.randomUUID()}-${safe}`;
    try {
      const up=await supabase.storage.from('site-pdfs').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});
      if(up.error)throw up.error;
      const ins=await supabase.from('tarot_library').insert({title:title.trim(),description:description.trim(),category,file_name:file.name,file_size:file.size,content_type:file.type||'application/octet-stream',storage_path:path,published:true,created_by:user.id});
      if(ins.error){await supabase.storage.from('site-pdfs').remove([path]);throw ins.error;}
      setTitle('');setDescription('');setFile(null);const picker=document.getElementById('tarot-library-file');if(picker)picker.value='';
      setMessage('Material publicado na Biblioteca de Estudos do Tarô.');await load();
    } catch(error){setMessage(error?.message||'Não foi possível publicar o arquivo.');}
    finally{setBusy(false);}
  }
  async function remove(item) {
    if(!user||!supabase||!window.confirm(`Excluir “${item.title}” da biblioteca do Tarô?`))return;
    setBusy(true);setMessage('');
    const del=await supabase.from('tarot_library').delete().eq('id',item.id);
    if(del.error){setMessage(del.error.message);setBusy(false);return;}
    const rm=await supabase.storage.from('site-pdfs').remove([item.storage_path]);setBusy(false);
    setMessage(rm.error?'O registro foi excluído, mas o arquivo não pôde ser removido do armazenamento.':'Material excluído.');await load();
  }
  return <section className="tarot-library">
    <div className="tarot-library-heading"><div><div className="section-kicker"><FolderOpen size={14}/> ACERVO INDEPENDENTE</div><h2>Biblioteca de Estudos do Tarô</h2><p>Imagens das lâminas, documentos e materiais complementares em um espaço separado de Conhecimento.</p></div><div className="tarot-library-mark"><FileText size={34}/></div></div>
    {user&&<form className="tarot-upload-form" onSubmit={upload}><h3><Upload size={17}/> Adicionar materiais</h3><div className="tarot-upload-fields">
      <label>Título<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex.: O Louco — simbologia"/></label>
      <label>Categoria<select value={category} onChange={e=>setCategory(e.target.value)}>{CATEGORIES.map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="tarot-upload-wide">Descrição<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Contexto ou observações (opcional)"/></label>
      <label className="tarot-upload-wide">Arquivo<input id="tarot-library-file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.doc,.docx,.odt,application/pdf,image/*" required onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
    </div><div className="tarot-upload-bottom"><small>PDF, JPG, PNG, WEBP, GIF, DOC, DOCX e ODT. Máximo: 50 MiB.</small><button className="primary" type="submit" disabled={busy}><Upload size={15}/>{busy?'Publicando...':'Publicar material'}</button></div></form>}
    {!user&&<p className="tarot-library-readonly">Acervo de consulta pública. A publicação e a exclusão são restritas à administração.</p>}
    <div className="tarot-library-tools"><div><div className="section-kicker">MATERIAIS PUBLICADOS</div><h3>Explore o acervo</h3></div><label className="knowledge-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar material..."/></label></div>
    {loading?<div className="empty-state"><FileText size={30}/><p>Carregando materiais...</p></div>:filtered.length?<div className="tarot-material-grid">{filtered.map(item=>{const url=supabase.storage.from('site-pdfs').getPublicUrl(item.storage_path).data.publicUrl;const img=item.content_type?.startsWith('image/');return <article className="tarot-material-card" key={item.id}><div className="tarot-material-preview">{img?<Image size={26}/>:<FileText size={26}/>}<span>{fileKind(item)}</span></div><div className="tarot-material-copy"><small>{item.category}</small><h4>{item.title}</h4><p>{item.description||'Material de estudo do Tarô.'}</p><span>{item.file_name} · {(item.file_size/1048576).toFixed(1)} MiB</span></div><div className="tarot-material-actions"><a className="primary" href={url} target="_blank" rel="noopener noreferrer"><Download size={15}/>{img?'Visualizar':'Abrir / baixar'}</a>{user&&<button className="secondary" type="button" disabled={busy} onClick={()=>remove(item)} aria-label={`Excluir ${item.title}`}><Trash2 size={15}/></button>}</div></article>;})}</div>:<div className="empty-state"><FolderOpen size={30}/><h3>{items.length?'Nenhum resultado encontrado':'Ainda não há materiais publicados'}</h3><p>{items.length?'Tente outro termo de busca.':'Os materiais adicionados pela administração aparecerão aqui.'}</p></div>}
    {message&&<div className="notice">{message}</div>}
    <div className="knowledge-footer"><FileText size={16}/><p>Publique apenas materiais próprios ou cujo uso e compartilhamento você tenha autorização.</p></div>
  </section>;
}
