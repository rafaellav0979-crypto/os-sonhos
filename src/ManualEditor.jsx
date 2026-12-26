import React, { useEffect, useState } from 'react';
import { X, Save, Plus, LogOut, BookOpen, Folder, FileText, Upload, Trash2, Download } from 'lucide-react';
import { supabase } from './lib/supabase';

const emptyArticle = { id:'', category:'Orixás', title:'', summary:'', body:'', points:'', published:true, sort_order:0 };
const emptyWitch = { id:'', parent_id:'', content_type:'section', title:'', summary:'', body:'', published:true, sort_order:0 };
const MAX_PDF_SIZE = 50 * 1024 * 1024;
const PDF_TOPICS = ['Orixás','Cartomancia','Bruxaria','Linhas de trabalho','Pontos cantados','Manifestações espirituais','Duendes e elementais','Bonecas assombradas','Casas assombradas','Objetos assombrados','Geral'];

export default function ManualEditor({ user, onClose, onSignOut }) {
  const [tab,setTab] = useState('bruxaria');
  const [items,setItems] = useState([]);
  const [witchItems,setWitchItems] = useState([]);
  const [pdfItems,setPdfItems] = useState([]);
  const [form,setForm] = useState(emptyArticle);
  const [witchForm,setWitchForm] = useState(emptyWitch);
  const [pdfForm,setPdfForm] = useState({title:'',description:'',file:null,published:true,knowledge_topic:'Geral'});
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');

  async function loadArticles() {
    const { data,error } = await supabase.from('knowledge_articles').select('id,category,title,summary,body,points,published,sort_order').order('sort_order');
    if (error) setMessage('Não foi possível carregar os conteúdos: '+error.message);
    else setItems(data || []);
  }
  async function loadWitch() {
    const { data,error } = await supabase.from('bruxaria_content').select('*').order('sort_order').order('title');
    if (error) setMessage('Não foi possível carregar Bruxaria: '+error.message);
    else setWitchItems(data || []);
  }
  async function loadPdfs() {
    const { data,error } = await supabase.from('pdf_library').select('*').order('created_at',{ascending:false});
    if (error) setMessage('Não foi possível carregar os PDFs: '+error.message);
    else setPdfItems(data || []);
  }
  useEffect(()=>{ loadArticles(); loadWitch(); loadPdfs(); },[]);
  function editArticle(item) { setForm({...item,points:(item.points || []).join('\\n')}); setMessage(''); }
  function editWitch(item) { setWitchForm({...item}); setMessage(''); }
  async function saveArticle(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    const payload = { category:form.category.trim(), title:form.title.trim(), summary:form.summary.trim(), body:form.body.trim(), points:form.points.split('\\n').map(x=>x.trim()).filter(Boolean), published:form.published, sort_order:Number(form.sort_order)||0, updated_at:new Date().toISOString() };
    try {
      const result = form.id ? await supabase.from('knowledge_articles').update(payload).eq('id',form.id) : await supabase.from('knowledge_articles').insert({...payload,id:'artigo-'+crypto.randomUUID(),created_by:user.id});
      if (result.error) throw result.error;
      setMessage('Conteúdo salvo com sucesso.'); setForm(emptyArticle); await loadArticles();
    } catch(err) { setMessage(err.message || 'Erro ao salvar.'); } finally { setBusy(false); }
  }
  async function saveWitch(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    const payload = { parent_id:witchForm.parent_id || null, content_type:witchForm.content_type, title:witchForm.title.trim(), summary:witchForm.summary.trim(), body:witchForm.body.trim(), published:witchForm.published, sort_order:Number(witchForm.sort_order)||0, updated_by:user.id, updated_at:new Date().toISOString() };
    try {
      const result = witchForm.id ? await supabase.from('bruxaria_content').update(payload).eq('id',witchForm.id) : await supabase.from('bruxaria_content').insert({...payload,created_by:user.id});
      if (result.error) throw result.error;
      setMessage('Conteúdo de Bruxaria salvo.'); setWitchForm(emptyWitch); await loadWitch();
    } catch(err) { setMessage(err.message || 'Erro ao salvar Bruxaria.'); } finally { setBusy(false); }
  }
  async function uploadPdf(e) {
    e.preventDefault();
    const file = pdfForm.file;
    if (!file) { setMessage('Selecione um arquivo PDF.'); return; }
    if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) { setMessage('Envie somente arquivos PDF.'); return; }
    if (file.size > MAX_PDF_SIZE) { setMessage('O arquivo ultrapassa o limite de 50 MiB. Comprima o PDF e tente novamente.'); return; }
    setBusy(true); setMessage('');
    const safeName = file.name.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-zA-Z0-9._-]/g,'-');
    const storagePath = user.id + '/' + crypto.randomUUID() + '-' + safeName;
    try {
      const uploaded = await supabase.storage.from('site-pdfs').upload(storagePath,file,{contentType:'application/pdf',upsert:false});
      if (uploaded.error) throw uploaded.error;
      const inserted = await supabase.from('pdf_library').insert({title:pdfForm.title.trim(),description:pdfForm.description.trim(),file_name:file.name,storage_path:storagePath,file_size:file.size,published:pdfForm.published,created_by:user.id,knowledge_topic:pdfForm.knowledge_topic});
      if (inserted.error) {
        await supabase.storage.from('site-pdfs').remove([storagePath]);
        throw inserted.error;
      }
      setPdfForm({title:'',description:'',file:null,published:true,knowledge_topic:'Geral'});
      const picker = document.getElementById('pdf-upload-file'); if (picker) picker.value = '';
      setMessage('PDF enviado e cadastrado com sucesso.'); await loadPdfs();
    } catch(err) { setMessage(err.message || 'Não foi possível enviar o PDF.'); } finally { setBusy(false); }
  }
  async function updatePdfTopic(item, knowledge_topic) {
    setBusy(true); const {error}=await supabase.from('pdf_library').update({knowledge_topic,updated_at:new Date().toISOString()}).eq('id',item.id);
    setBusy(false); if(error) setMessage(error.message); else {setMessage('Tópico do PDF atualizado.');await loadPdfs();}
  }
  async function togglePdf(item) {
    setBusy(true); const {error}=await supabase.from('pdf_library').update({published:!item.published,updated_at:new Date().toISOString()}).eq('id',item.id);
    setBusy(false); if(error) setMessage(error.message); else {setMessage(item.published?'PDF retirado da biblioteca pública.':'PDF publicado na biblioteca.');await loadPdfs();}
  }
  async function removePdf(item) {
    if (!window.confirm('Excluir este PDF permanentemente?')) return;
    setBusy(true); const removed=await supabase.storage.from('site-pdfs').remove([item.storage_path]);
    if (removed.error) {setBusy(false);setMessage(removed.error.message);return;}
    const {error}=await supabase.from('pdf_library').delete().eq('id',item.id);
    setBusy(false); if(error) setMessage(error.message); else {setMessage('PDF excluído.');await loadPdfs();}
  }
  async function removeArticle() {
    if (!form.id || !window.confirm('Excluir este conteúdo permanentemente?')) return;
    setBusy(true); const {error} = await supabase.from('knowledge_articles').delete().eq('id',form.id); setBusy(false);
    if (error) setMessage(error.message); else { setMessage('Conteúdo excluído.'); setForm(emptyArticle); await loadArticles(); }
  }
  async function removeWitch() {
    if (!witchForm.id || !window.confirm('Excluir este item e seus subtópicos?')) return;
    setBusy(true); const {error} = await supabase.from('bruxaria_content').delete().eq('id',witchForm.id); setBusy(false);
    if (error) setMessage(error.message); else { setMessage('Item excluído.'); setWitchForm(emptyWitch); await loadWitch(); }
  }
  const roots = witchItems.filter(x=>!x.parent_id);
  return <div className="knowledge-editor-backdrop" onClick={onClose}><section className="knowledge-editor manual-admin-editor" onClick={e=>e.stopPropagation()}>
    <header className="knowledge-editor-head"><div><div className="section-kicker">ADMINISTRAÇÃO EXCLUSIVA</div><h2>Editar conteúdo do site</h2><small>Conectado como {user.email}</small></div><button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar"><X/></button></header>
    <div className="manual-admin-toolbar"><button type="button" className="primary" onClick={()=>{setForm(emptyArticle);setWitchForm(emptyWitch);setPdfForm({title:'',description:'',file:null,published:true,knowledge_topic:'Geral'});setMessage('Novo conteúdo.');}}><Plus size={16}/> Novo conteúdo</button><button type="button" className="secondary" onClick={onSignOut}><LogOut size={15}/> Sair</button></div>
    <div className="witch-tabs"><button className={tab==='bruxaria'?'selected':''} onClick={()=>{setTab('bruxaria');setMessage('');}}>Bruxaria ({witchItems.length})</button><button className={tab==='knowledge'?'selected':''} onClick={()=>{setTab('knowledge');setMessage('');}}>Conhecimento ({items.length})</button><button className={tab==='pdfs'?'selected':''} onClick={()=>{setTab('pdfs');setMessage('');}}>Biblioteca PDF ({pdfItems.length})</button></div>
    {tab==='bruxaria' ? <>
      <div className="manual-admin-list"><b>Estrutura de Bruxaria — tópicos e subtópicos</b>{witchItems.map(item=><button type="button" key={item.id} onClick={()=>editWitch(item)}><Folder size={15}/><span>{item.title}<small>{item.parent_id ? 'Subtópico' : 'Tópico principal'} · {item.content_type} · {item.published?'Publicado':'Rascunho'}</small></span></button>)}</div>
      <form onSubmit={saveWitch}>
        <label>Tipo de conteúdo<select value={witchForm.content_type} onChange={e=>setWitchForm({...witchForm,content_type:e.target.value})}><option value="section">Tópico principal</option><option value="topic">Subtópico</option><option value="article">Artigo</option></select></label>
        <label>Adicionar dentro de<select value={witchForm.parent_id||''} onChange={e=>setWitchForm({...witchForm,parent_id:e.target.value})}><option value="">Nenhum — nível principal</option>{roots.filter(x=>x.id!==witchForm.id).map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
        <label>Título<input required value={witchForm.title} onChange={e=>setWitchForm({...witchForm,title:e.target.value})}/></label>
        <label>Resumo<textarea value={witchForm.summary} onChange={e=>setWitchForm({...witchForm,summary:e.target.value})}/></label>
        <label>Conteúdo completo<textarea rows="10" value={witchForm.body} onChange={e=>setWitchForm({...witchForm,body:e.target.value})}/></label>
        <label>Ordem de exibição<input type="number" value={witchForm.sort_order} onChange={e=>setWitchForm({...witchForm,sort_order:e.target.value})}/></label>
        <label className="manual-admin-publish"><input type="checkbox" checked={!!witchForm.published} onChange={e=>setWitchForm({...witchForm,published:e.target.checked})}/> Publicar conteúdo</label>
        {message && <div className="notice">{message}</div>}
        <div className="knowledge-editor-actions">{witchForm.id && <button type="button" className="secondary" disabled={busy} onClick={removeWitch}>Excluir</button>}<button type="submit" className="primary" disabled={busy}><Save size={16}/>{busy?'Salvando...':'Salvar conteúdo de Bruxaria'}</button></div>
      </form>
    </> : tab==='knowledge' ? <>
      <div className="manual-admin-list"><b>Conteúdos cadastrados ({items.length})</b>{items.map(item=><button type="button" key={item.id} onClick={()=>editArticle(item)}><BookOpen size={15}/><span>{item.title}<small>{item.category} · {item.published?'Publicado':'Rascunho'}</small></span></button>)}</div>
      <form onSubmit={saveArticle}>
        <label>Categoria<input required value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></label>
        <label>Título<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
        <label>Resumo<textarea required value={form.summary} onChange={e=>setForm({...form,summary:e.target.value})}/></label>
        <label>Texto completo<textarea required rows="9" value={form.body} onChange={e=>setForm({...form,body:e.target.value})}/></label>
        <label>Tópicos (um por linha)<textarea rows="4" value={form.points} onChange={e=>setForm({...form,points:e.target.value})}/></label>
        <label>Ordem de exibição<input type="number" value={form.sort_order} onChange={e=>setForm({...form,sort_order:e.target.value})}/></label>
        <label className="manual-admin-publish"><input type="checkbox" checked={!!form.published} onChange={e=>setForm({...form,published:e.target.checked})}/> Publicar conteúdo</label>
        {message && <div className="notice">{message}</div>}
        <div className="knowledge-editor-actions">{form.id && <button type="button" className="secondary" disabled={busy} onClick={removeArticle}>Excluir</button>}<button type="submit" className="primary" disabled={busy}><Save size={16}/>{busy?'Salvando...':'Salvar alterações'}</button></div>
      </form>
    </> : <>
      <div className="manual-admin-list"><b>PDFs cadastrados ({pdfItems.length})</b>{pdfItems.map(item=><div className="pdf-admin-row" key={item.id}><span><b>{item.title}</b><small>{item.file_name} · {(item.file_size/1048576).toFixed(1)} MiB · {item.published?'Publicado':'Rascunho'}</small><select aria-label={'Tópico de '+item.title} value={item.knowledge_topic||'Geral'} disabled={busy} onChange={e=>updatePdfTopic(item,e.target.value)}>{PDF_TOPICS.map(topic=><option key={topic} value={topic}>{topic}</option>)}</select></span><div><button type="button" className="secondary" disabled={busy} onClick={()=>togglePdf(item)}>{item.published?'Retirar':'Publicar'}</button><button type="button" className="secondary" disabled={busy} onClick={()=>removePdf(item)} aria-label="Excluir PDF"><Trash2 size={15}/></button></div></div>)}</div>
      <form onSubmit={uploadPdf}>
        <h3>Enviar novo PDF</h3>
        <label>Título<input required value={pdfForm.title} onChange={e=>setPdfForm({...pdfForm,title:e.target.value})} placeholder="Título que aparecerá na biblioteca"/></label>
        <label>Descrição<textarea value={pdfForm.description} onChange={e=>setPdfForm({...pdfForm,description:e.target.value})} placeholder="Breve descrição do arquivo"/></label>
        <label>Tópico<select required value={pdfForm.knowledge_topic} onChange={e=>setPdfForm({...pdfForm,knowledge_topic:e.target.value})}>{PDF_TOPICS.map(topic=><option key={topic} value={topic}>{topic}</option>)}</select></label>
        <label>Arquivo PDF<input id="pdf-upload-file" type="file" accept="application/pdf,.pdf" required onChange={e=>setPdfForm({...pdfForm,file:e.target.files?.[0]||null})}/></label>
        <small>Somente PDF. Tamanho máximo: 50 MiB. Arquivos maiores precisam ser comprimidos antes do envio.</small>
        <label className="manual-admin-publish"><input type="checkbox" checked={!!pdfForm.published} onChange={e=>setPdfForm({...pdfForm,published:e.target.checked})}/> Publicar imediatamente na biblioteca</label>
        {message && <div className="notice">{message}</div>}
        <div className="knowledge-editor-actions"><button type="submit" className="primary" disabled={busy}><Upload size={16}/>{busy?'Enviando...':'Enviar PDF'}</button></div>
      </form>
    </>}
    {tab!=='pdfs' && message && <div className="notice">{message}</div>}
  </section></div>;
}
