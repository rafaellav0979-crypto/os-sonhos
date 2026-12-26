import React, { useEffect, useState } from 'react';
import { Download, FileText, Upload, Trash2 } from 'lucide-react';
import { supabase } from './lib/supabase';

const MAX_SIZE = 50 * 1024 * 1024;
export default function KnowledgeTopicPdfs({ topic, user }) {
  const [items,setItems]=useState([]);
  const [title,setTitle]=useState('');
  const [description,setDescription]=useState('');
  const [file,setFile]=useState(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  async function load(){
    const {data,error}=await supabase.from('pdf_library').select('id,title,description,file_name,file_size,storage_path,created_at').eq('knowledge_topic',topic).eq('published',true).order('created_at',{ascending:false});
    if(error)setMessage('Não foi possível carregar os PDFs deste tópico.');
    else setItems(data||[]);
  }
  useEffect(()=>{load();},[topic]);
  async function upload(e){
    e.preventDefault();
    if(!user){setMessage('Entre na conta administrativa para adicionar PDFs.');return;}
    if(!file || file.type!=='application/pdf'){setMessage('Selecione um arquivo PDF válido.');return;}
    if(file.size>MAX_SIZE){setMessage('O arquivo ultrapassa 50 MiB. Comprima antes de enviar.');return;}
    setBusy(true);setMessage('');
    const slug=topic.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
    const safe=file.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]/g,'-');
    const path=user.id+'/knowledge/'+slug+'/'+crypto.randomUUID()+'-'+safe;
    try{
      const up=await supabase.storage.from('site-pdfs').upload(path,file,{contentType:'application/pdf',upsert:false});
      if(up.error)throw up.error;
      const ins=await supabase.from('pdf_library').insert({title:title.trim(),description:description.trim(),file_name:file.name,storage_path:path,file_size:file.size,published:true,created_by:user.id,knowledge_topic:topic});
      if(ins.error){await supabase.storage.from('site-pdfs').remove([path]);throw ins.error;}
      setTitle('');setDescription('');setFile(null);
      const input=document.getElementById('topic-pdf-'+slug);if(input)input.value='';
      setMessage('PDF publicado neste tópico.');await load();
    }catch(err){setMessage(err.message||'Falha ao enviar PDF.');}
    finally{setBusy(false);}
  }
  async function remove(item){
    if(!user || !window.confirm('Excluir este PDF deste tópico?'))return;
    setBusy(true);
    const rm=await supabase.storage.from('site-pdfs').remove([item.storage_path]);
    if(rm.error){setMessage(rm.error.message);setBusy(false);return;}
    const del=await supabase.from('pdf_library').delete().eq('id',item.id);
    setBusy(false);if(del.error)setMessage(del.error.message);else{setMessage('PDF excluído.');await load();}
  }
  return <section className="topic-pdf-section">
    <div className="section-kicker">MATERIAIS EM PDF</div><h3>PDFs sobre {topic}</h3>
    {items.length?<div className="topic-pdf-list">{items.map(item=><article className="pdf-public-card" key={item.id}><div className="pdf-public-icon"><FileText size={22}/></div><div className="pdf-public-copy"><h3>{item.title}</h3><p>{item.description||'Documento em PDF.'}</p><small>{item.file_name} · {(item.file_size/1048576).toFixed(1)} MiB</small></div><a className="primary" href={supabase.storage.from('site-pdfs').getPublicUrl(item.storage_path).data.publicUrl} target="_blank" rel="noopener noreferrer"><Download size={15}/> Abrir / baixar</a>{user&&<button type="button" className="secondary" disabled={busy} onClick={()=>remove(item)} aria-label="Excluir PDF"><Trash2 size={15}/></button>}</article>)}</div>:<p className="topic-pdf-empty">Ainda não há PDFs publicados neste tópico.</p>}
    {user&&<form className="topic-pdf-upload" onSubmit={upload}><h4><Upload size={16}/> Adicionar PDF em {topic}</h4><label>Título<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Título do documento"/></label><label>Descrição<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Descrição (opcional)"/></label><label>Arquivo PDF<input id={'topic-pdf-'+topic.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')} type="file" accept="application/pdf,.pdf" required onChange={e=>setFile(e.target.files?.[0]||null)}/></label><small>Máximo de 50 MiB. O arquivo ficará associado somente a este tópico.</small><button className="primary" type="submit" disabled={busy}><Upload size={15}/>{busy?'Enviando...':'Adicionar PDF'}</button></form>}
    {message&&<div className="notice">{message}</div>}
  </section>;
}