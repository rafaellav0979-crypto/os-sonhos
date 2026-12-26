import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileText, Search, Heart, FolderOpen } from 'lucide-react';
import { supabase } from './lib/supabase';

const topicOrder = ['Orixás','Cartomancia','Bruxaria','Linhas de trabalho','Pontos cantados','Manifestações espirituais','Duendes e elementais','Bonecas assombradas','Casas assombradas','Objetos assombrados','Geral'];

export default function PdfLibrary() {
  const [items,setItems]=useState([]);
  const [busy,setBusy]=useState(true);
  const [query,setQuery]=useState('');
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    async function load(){
      if(!supabase){setError('A biblioteca está temporariamente indisponível.');setBusy(false);return;}
      const {data,error}=await supabase.from('pdf_library').select('id,title,description,file_name,file_size,storage_path,created_at,knowledge_topic').eq('published',true).order('created_at',{ascending:false});
      if(!active)return;
      if(error)setError('Não foi possível carregar os arquivos PDF.');
      else setItems(data||[]);
      setBusy(false);
    }
    load();
    return()=>{active=false;};
  },[]);
  const visible=items.filter(item=>(item.title+' '+item.description+' '+item.file_name+' '+(item.knowledge_topic||'Geral')).toLowerCase().includes(query.toLowerCase()));
  const groups=useMemo(()=>{
    const grouped=new Map();
    for(const item of visible){
      const topic=(item.knowledge_topic||'').trim()||'Geral';
      if(!grouped.has(topic))grouped.set(topic,[]);
      grouped.get(topic).push(item);
    }
    return [...grouped.entries()].sort((a,b)=>{
      const ai=topicOrder.indexOf(a[0]),bi=topicOrder.indexOf(b[0]);
      if(ai<0&&bi<0)return a[0].localeCompare(b[0],'pt-BR');
      if(ai<0)return 1;if(bi<0)return -1;return ai-bi;
    });
  },[visible]);
  return <div className="pdf-library-page">
    <section className="knowledge-hero"><div><div className="eyebrow"><FileText size={15}/> BIBLIOTECA DIGITAL</div><h1>Biblioteca de PDFs</h1><p>Materiais organizados por assunto, para encontrar cada documento no tópico correspondente.</p></div><div className="knowledge-emblem"><FileText size={48}/></div></section>
    <div className="knowledge-intro"><div><div className="section-kicker">ARQUIVOS DISPONÍVEIS</div><h2>Explore por tópico</h2><p>Os documentos ficam separados por assunto.</p></div><div className="knowledge-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar PDF ou tópico..."/></div></div>
    {busy?<div className="empty-state"><FileText size={32}/><h3>Carregando arquivos...</h3></div>:error?<div className="notice">{error}</div>:groups.length?<div className="pdf-topic-groups">{groups.map(([topic,docs])=><section className="pdf-topic-group" key={topic}><header><FolderOpen size={19}/><div><h2>{topic}</h2><small>{docs.length} {docs.length===1?'documento':'documentos'}</small></div></header><div className="pdf-public-grid">{docs.map(item=>{const url=supabase.storage.from('site-pdfs').getPublicUrl(item.storage_path).data.publicUrl;return <article className="pdf-public-card" key={item.id}><div className="pdf-public-icon"><FileText size={25}/></div><div className="pdf-public-copy"><h3>{item.title}</h3><p>{item.description||'Documento em PDF.'}</p><small>{item.file_name} · {(item.file_size/1048576).toFixed(1)} MiB</small></div><a className="primary" href={url} target="_blank" rel="noopener noreferrer"><Download size={16}/> Abrir / baixar</a></article>;})}</div></section>)}</div>:<div className="empty-state"><FileText size={32}/><h3>{items.length?'Nenhum resultado encontrado':'Ainda não há PDFs publicados'}</h3><p>{items.length?'Tente outro termo de busca.':'Novos materiais serão adicionados em breve.'}</p></div>}
    <div className="knowledge-footer"><Heart size={17}/><p>Respeite os direitos autorais e as condições de uso indicadas em cada material.</p></div>
  </div>;
}
