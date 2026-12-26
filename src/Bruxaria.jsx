import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Leaf, Droplets, Flame, Gem, Sparkles, ShieldCheck, Search } from 'lucide-react';
import { supabase } from './lib/supabase';

const sections = [
  { id: 'historia', label: 'História da bruxaria', icon: BookOpen },
  { id: 'ervas', label: 'Ervas mágicas', icon: Leaf },
  { id: 'banhos', label: 'Banhos de ervas', icon: Droplets },
  { id: 'velas', label: 'Velas e cores', icon: Flame },
  { id: 'cristais', label: 'Cristais de A a Z', icon: Gem },
  { id: 'consagracao', label: 'Consagração de objetos', icon: Sparkles },
  { id: 'instrumentos', label: 'Instrumentos e símbolos', icon: ShieldCheck },
];

const herbs = [
  ['Alecrim','Associado tradicionalmente à proteção, clareza e lembrança.','Em algumas práticas aparece em sachês, defumações e banhos simbólicos.'],
  ['Arruda','Ligada popularmente à proteção e ao afastamento de negatividade.','É uma planta que pode causar irritação e reações na pele; não usar em banhos ou ingerir. Evitar especialmente na gravidez.'],
  ['Artemísia','Associada a sonhos, intuição e ciclos naturais.','Seu uso varia entre tradições; não ingerir nem aplicar sem orientação especializada.'],
  ['Camomila','Simboliza tranquilidade, serenidade e harmonia.','Aparece em práticas simbólicas de acolhimento. Pode causar alergia em pessoas sensíveis a plantas da família Asteraceae.'],
  ['Canela','Tradicionalmente ligada à prosperidade, vitalidade e movimento.','Mais comum como elemento simbólico; o pó pode irritar pele e vias respiratórias.'],
  ['Erva-doce','Associada à doçura, harmonia e acolhimento.','Usada simbolicamente em algumas tradições; não confundir simbolismo com indicação medicinal.'],
  ['Guiné','Associada popularmente à limpeza e proteção espiritual.','A identificação correta é essencial: não ingerir nem aplicar na pele sem orientação botânica e profissional.'],
  ['Hortelã','Ligada à renovação, frescor e disposição.','Pode irritar peles sensíveis; óleos essenciais concentrados exigem cuidado.'],
  ['Lavanda','Simboliza calma, equilíbrio e descanso.','Muito usada em sachês e práticas aromáticas; fragrâncias podem desencadear alergias.'],
  ['Louro','Associado à vitória, realização e prosperidade.','Folhas aparecem em rituais simbólicos e escritos de intenção; não queimar em locais sem ventilação.'],
  ['Manjericão','Ligado à harmonia, proteção e prosperidade.','Presente em tradições populares; lavar bem e evitar uso tópico se houver sensibilidade.'],
  ['Melissa (erva-cidreira)','Associada à serenidade, alegria e suavidade.','Há espécies diferentes conhecidas como erva-cidreira; confirmar a identificação antes de qualquer uso.'],
  ['Rosa','Simboliza amor, afeto, beleza e autoestima.','Pétalas podem compor práticas simbólicas; usar apenas flores sem pesticidas e interromper se houver irritação.'],
  ['Sálvia','Associada à sabedoria, purificação e renovação.','Existem muitas espécies; algumas não são próprias para consumo. Evitar fumaça em ambientes fechados.'],
];

const candleColors = [
  ['Amarela','Alegria, criatividade, comunicação e clareza mental.'],
  ['Azul-clara','Tranquilidade, serenidade, harmonia e diálogo.'],
  ['Azul-escura','Sabedoria, introspecção e firmeza emocional.'],
  ['Branca','Paz, equilíbrio, simplicidade e intenção ampla.'],
  ['Dourada','Sucesso, reconhecimento, abundância e realização.'],
  ['Laranja','Entusiasmo, coragem, criatividade e movimento.'],
  ['Lilás','Espiritualidade, transformação interior e contemplação.'],
  ['Marrom','Estabilidade, raízes, segurança e conexão com a terra.'],
  ['Preta','Proteção, encerramento de ciclos e introspecção; seu sentido varia muito entre tradições.'],
  ['Prateada','Intuição, ciclos, sensibilidade e simbolismo lunar.'],
  ['Rosa','Amor, carinho, amizade, autoestima e conciliação.'],
  ['Roxa','Espiritualidade, sabedoria, transmutação e contemplação.'],
  ['Verde','Natureza, renovação, crescimento, saúde simbólica e prosperidade.'],
  ['Vermelha','Paixão, força, vitalidade, coragem e ação.'],
];

const crystals = [
  ['Ágata','Equilíbrio e estabilidade, segundo tradições contemporâneas.'],
  ['Água-marinha','Calma, comunicação e coragem serena.'],
  ['Amazonita','Harmonia, expressão e equilíbrio emocional.'],
  ['Ametista','Espiritualidade, serenidade e contemplação.'],
  ['Aventurina verde','Oportunidades, crescimento e prosperidade simbólica.'],
  ['Calcita laranja','Criatividade, alegria e motivação.'],
  ['Citrino','Abundância, confiança e vitalidade.'],
  ['Cornalina','Coragem, iniciativa e energia criativa.'],
  ['Fluorita','Foco, organização e clareza.'],
  ['Granada','Paixão, força e determinação.'],
  ['Hematita','Aterramento, firmeza e proteção simbólica.'],
  ['Howlita','Paciência, tranquilidade e equilíbrio.'],
  ['Jade','Harmonia, sabedoria e prosperidade.'],
  ['Lápis-lazúli','Sabedoria, expressão e autoconhecimento.'],
  ['Ônix','Firmeza, proteção e disciplina.'],
  ['Pedra da lua','Intuição, ciclos e sensibilidade.'],
  ['Pirita','Prosperidade, confiança e realização.'],
  ['Quartzo fumê','Aterramento, estabilidade e transformação.'],
  ['Quartzo rosa','Amor, acolhimento e autoestima.'],
  ['Quartzo transparente','Clareza, amplificação simbólica e equilíbrio.'],
  ['Sodalita','Raciocínio, comunicação e serenidade.'],
  ['Turmalina negra','Proteção e aterramento.'],
  ['Turquesa','Proteção, comunicação e coragem.'],
];

function InfoCards({ items, search }) {
  const filtered = items.filter(item => item.join(' ').toLowerCase().includes(search.toLowerCase()));
  if (!filtered.length) return <div className="empty-state"><Search size={28}/><h3>Nenhum resultado encontrado</h3><p>Tente outra palavra.</p></div>;
  return <div className="witch-card-grid">{filtered.map(([name, meaning, use]) => <article className="witch-card" key={name}><span className="witch-card-letter">{name.charAt(0).toUpperCase()}</span><h3>{name}</h3><p>{meaning}</p>{use && <small>{use}</small>}</article>)}</div>;
}

export default function Bruxaria() {
  const [section, setSection] = useState('historia');
  const [search, setSearch] = useState('');
  const [editableItems, setEditableItems] = useState([]);
  useEffect(() => { let active = true; supabase.from('bruxaria_content').select('id,parent_id,title,summary,body,content_type,sort_order').eq('published', true).order('sort_order').then(({data}) => { if (active) setEditableItems(data || []); }); return () => { active = false; }; }, []);
  const current = sections.find(item => item.id === section) || sections[0];
  const Icon = current.icon;
  const orderedCrystals = useMemo(() => [...crystals].sort((a,b) => a[0].localeCompare(b[0], 'pt-BR')), []);
  const orderedHerbs = useMemo(() => [...herbs].sort((a,b) => a[0].localeCompare(b[0], 'pt-BR')), []);
  return <div className="witch-page">
    <section className="knowledge-hero witch-hero"><div><div className="eyebrow"><Sparkles size={15}/> ESTUDOS, HISTÓRIA E TRADIÇÕES</div><h1>Bruxaria</h1><p>Um espaço de estudo sobre a história da bruxaria, ervas, banhos, velas, cristais e práticas tradicionais. Consulte os temas com respeito às diferentes culturas e caminhos.</p></div><div className="knowledge-emblem"><Sparkles size={60}/></div></section>
    <div className="knowledge-intro"><div><div className="section-kicker">BIBLIOTECA DE BRUXARIA</div><h2>Explore os assuntos</h2><p>Conteúdos introdutórios, objetivos e organizados para consulta.</p></div></div>
    <div className="witch-tabs">{sections.map(item => { const TabIcon = item.icon; return <button key={item.id} className={section === item.id ? 'selected' : ''} onClick={() => {setSection(item.id);setSearch('');}}><TabIcon size={15}/>{item.label}</button>; })}</div>
    <section className="witch-content">
      <div className="witch-section-title"><div className="topic-icon"><Icon size={21}/></div><div><div className="section-kicker">OS SONHOS · BRUXARIA</div><h2>{current.label}</h2></div></div>
      {['ervas','cristais','velas'].includes(section) && <label className="knowledge-search witch-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={section === 'cristais' ? 'Buscar cristal...' : section === 'ervas' ? 'Buscar erva...' : 'Buscar cor de vela...'}/></label>}
      {section === 'historia' && <div className="witch-reading">
        <p>A história da bruxaria é extensa e não corresponde a uma única religião ou tradição. Ela reúne práticas mágicas, crenças populares, conhecimentos sobre plantas, rituais, espiritualidades e diferentes formas de compreender a relação entre seres humanos e natureza.</p>
        <h3>1. Práticas mágicas na Antiguidade</h3>
        <p>Muito antes de existir a palavra <i>bruxaria</i>, diferentes povos já realizavam práticas que hoje poderiam ser associadas à magia.</p>
        <ul>
          <li><b>Mesopotâmia:</b> havia rituais de proteção, encantamentos e práticas para afastar doenças e influências consideradas malignas.</li>
          <li><b>Egito Antigo:</b> a magia, conhecida como <i>heka</i>, fazia parte da vida religiosa e cotidiana. Era utilizada em orações, amuletos, rituais de proteção e cerimônias.</li>
          <li><b>Grécia Antiga:</b> existiam práticas de adivinhação, encantamentos, consultas aos mortos e devoção a divindades associadas à magia, como Hécate.</li>
        </ul>
        <p>Essas práticas não eram necessariamente chamadas de bruxaria. Faziam parte das culturas e religiões de cada sociedade.</p>
        <h3>2. Povos antigos, natureza e conhecimentos populares</h3>
        <p>Em diversas comunidades, conhecimentos sobre plantas, ciclos da natureza, parto, cuidados com o corpo e tradições espirituais eram transmitidos entre gerações.</p>
        <p>Curandeiros, parteiras, benzedeiras e pessoas conhecedoras de ervas ocupavam papéis importantes em suas comunidades. É importante não confundir todas essas pessoas com bruxas: suas funções e crenças variavam muito de acordo com o lugar e a época.</p>
        <h3>3. Idade Média e perseguições</h3>
        <p>Durante a Idade Média, a relação entre magia, religião e sociedade passou por transformações. Algumas práticas foram condenadas por autoridades religiosas, enquanto outras continuaram existindo na cultura popular.</p>
        <p>Entre os séculos XV e XVIII, especialmente na Europa, ocorreram perseguições e julgamentos por acusações de bruxaria. Muitas pessoas foram acusadas injustamente, frequentemente em contextos de conflitos sociais, tensões religiosas, medo e disputas locais.</p>
        <p>O livro <i>Malleus Maleficarum</i>, publicado em 1486 ou 1487, tornou-se uma obra conhecida na literatura europeia sobre perseguição à bruxaria. Ele não representa todas as crenças da época, mas ajudou a divulgar ideias persecutórias.</p>
        <h3>4. Bruxaria na Idade Moderna</h3>
        <p>Com o passar dos séculos, a visão sobre magia e bruxaria começou a mudar em diferentes regiões. O desenvolvimento do pensamento científico, as transformações religiosas e as mudanças sociais alteraram a maneira como essas práticas eram interpretadas.</p>
        <p>Ao mesmo tempo, conhecimentos populares, tradições familiares, práticas de cura e costumes regionais continuaram sendo transmitidos.</p>
        <h3>5. O surgimento da Wicca e a bruxaria contemporânea</h3>
        <p>No século XX, especialmente a partir da década de 1950, a Wicca ganhou visibilidade como uma religião moderna associada à natureza, aos ciclos sazonais e a práticas ritualísticas.</p>
        <ul>
          <li>Wicca é uma religião específica.</li>
          <li>Bruxaria é um termo mais amplo, que pode designar práticas religiosas, mágicas, espirituais ou populares.</li>
          <li>Nem toda pessoa que pratica bruxaria é wiccana.</li>
          <li>Existem praticantes que não seguem religião alguma.</li>
        </ul>
        <h3>6. Bruxaria no Brasil</h3>
        <p>No Brasil, a história das práticas populares relacionadas à magia e à cura é marcada pelo encontro de diferentes tradições culturais, incluindo conhecimentos indígenas, africanos e europeus.</p>
        <p>Benzimentos, uso tradicional de ervas, simpatias, rezas e práticas populares fazem parte de diferentes histórias regionais. Essas tradições não devem ser todas classificadas como bruxaria: cada uma possui suas próprias origens, significados e contextos.</p>
        <p>Também é importante distinguir a bruxaria contemporânea das religiões afro-brasileiras, como a Umbanda e o Candomblé, que possuem fundamentos, tradições e organizações próprias.</p>
        <div className="witch-safety"><BookOpen size={18}/><p><b>PDF — História da Bruxaria</b><br/>Material de leitura indicado: <i>História da Bruxaria</i>, de Jeffrey B. Russell. <a href="https://t.me/BibliotecaMistica/95132" target="_blank" rel="noopener noreferrer">Acessar o PDF pelo Telegram</a>.</p></div>
        <h3>Uma observação histórica importante</h3>
        <p>A imagem popular da bruxa — chapéu pontudo, caldeirão, vassoura e gato preto — foi construída ao longo de muitos séculos por representações culturais, literatura, folclore e cinema. Ela não descreve, necessariamente, como eram as pessoas acusadas de bruxaria ou como os praticantes históricos realizavam seus rituais.</p>
        <div className="knowledge-note"><ShieldCheck size={18}/><div><b>Estudo responsável</b><span>Este conteúdo apresenta contextos históricos e tradições culturais. Práticas e interpretações variam entre povos, épocas e caminhos espirituais.</span></div></div>
      </div>}
      {section === 'ervas' && <><p className="witch-intro">Abaixo estão simbolismos encontrados em diferentes práticas populares e esotéricas. “Propriedade mágica” é uma atribuição cultural ou espiritual, não um efeito científico comprovado.</p><InfoCards items={orderedHerbs} search={search}/></>}
      {section === 'banhos' && <div className="witch-reading"><p>Banhos de ervas aparecem em diferentes tradições populares e religiosas, com sentidos de acolhimento, renovação, oração ou purificação simbólica. As receitas e regras variam: não existe uma fórmula universal.</p><h3>Como abordar essa prática com segurança</h3><ul><li>Prefira conhecer a tradição de origem e seguir orientações de pessoas qualificadas daquela tradição.</li><li>Não ingira preparos destinados ao banho e não aplique plantas desconhecidas na pele.</li><li>Não use arruda, guiné ou óleos essenciais concentrados no corpo sem orientação especializada; algumas plantas podem ser tóxicas, irritantes ou fotossensibilizantes.</li><li>Evite banhos quentes se houver tontura, irritação ou mal-estar. Interrompa o uso ao primeiro sinal de reação.</li><li>Banhos espirituais não substituem cuidados médicos, dermatológicos ou psicológicos.</li></ul><h3>Ervas frequentemente citadas em tradições populares</h3><p><b>Lavanda e camomila:</b> associadas simbolicamente à tranquilidade. <b>Alecrim:</b> lembrado em práticas de renovação e proteção. <b>Manjericão:</b> associado à harmonia. A identificação botânica e a segurança vêm antes de qualquer uso.</p></div>}
      {section === 'velas' && <><p className="witch-intro">As cores abaixo são correspondências simbólicas comuns em algumas correntes esotéricas. Elas mudam conforme a cultura, a tradição e a intenção de quem pratica; não são regras universais.</p><InfoCards items={candleColors.map(([name,meaning])=>[name,meaning,'Correspondência simbólica tradicional; pode variar entre linhas e autores.'])} search={search}/><div className="witch-safety"><Flame size={18}/><p><b>Segurança com velas:</b> mantenha longe de cortinas, crianças e animais; use suporte firme e resistente ao calor; nunca deixe uma chama acesa sem supervisão e apague antes de sair ou dormir.</p></div></>}
      {section === 'cristais' && <><p className="witch-intro">Lista em ordem alfabética. Os significados são atribuídos por tradições contemporâneas de cristaloterapia e espiritualidade; não há comprovação científica de que cristais produzam efeitos terapêuticos ou energéticos.</p><InfoCards items={orderedCrystals} search={search}/><div className="witch-safety"><Gem size={18}/><p><b>Cuidados:</b> não ingerir cristais, não preparar elixires com pedras na água e não usar minerais desconhecidos sobre a pele. Alguns minerais podem conter metais ou liberar substâncias; água, sol e produtos de limpeza também podem danificar certas pedras.</p></div></>}
      {section === 'consagracao' && <div className="witch-reading"><p>Consagrar um objeto é dedicar simbolicamente esse item a uma intenção, prática ou caminho espiritual. O significado e o procedimento dependem da tradição; não existe um método único.</p><h3>Uma abordagem simples e respeitosa</h3><ol><li>Defina a intenção e a finalidade do objeto.</li><li>Limpe-o fisicamente de acordo com o material, sem produtos que possam danificá-lo.</li><li>Escolha uma forma simbólica segura de dedicação, como uma oração, reflexão ou palavra de compromisso.</li><li>Guarde o objeto de maneira apropriada e respeite as regras da tradição que estiver seguindo.</li></ol><p>Evite fogo, fumaça, líquidos, sal ou exposição ao sol quando o material puder ser danificado. Não use substâncias tóxicas ou inflamáveis.</p></div>}
      {section === 'instrumentos' && <div className="witch-reading"><p>Instrumentos aparecem em algumas tradições para marcar espaço, organizar práticas ou representar ideias. Seu uso não é obrigatório e varia bastante.</p><ul><li><b>Caldeirão:</b> transformação, recipiente e simbolismo do fogo ou da criação.</li><li><b>Cálice:</b> receptividade, água e celebração em algumas correntes.</li><li><b>Athame:</b> instrumento ritual simbólico, geralmente uma lâmina sem uso cotidiano em certas tradições.</li><li><b>Pentáculo:</b> símbolo geométrico usado em algumas práticas como representação dos elementos ou proteção.</li><li><b>Vassoura:</b> associada simbolicamente à limpeza e à passagem entre espaços.</li><li><b>Livro das Sombras:</b> caderno pessoal de registros, estudos, rituais e experiências.</li></ul><p>Esses significados não são universais. Algumas tradições não utilizam esses objetos ou atribuem a eles outros sentidos.</p></div>}
      <div className="knowledge-note"><ShieldCheck size={18}/><div><b>Estudo responsável</b><span>Esta seção apresenta história, folclore, crenças e correspondências espirituais como tradições culturais. Não substitui orientação profissional, cuidados de saúde ou fontes históricas especializadas.</span></div></div>
    </section>
    {editableItems.length > 0 && <section className="witch-content witch-custom-content"><div className="section-kicker">CONTEÚDOS ADICIONAIS</div><h2>Mais conteúdos de Bruxaria</h2><p className="witch-intro">Materiais complementares publicados pela administração.</p>{editableItems.filter(item=>!item.parent_id).map(parent => <article className="witch-reading" key={parent.id}><h3>{parent.title}</h3>{parent.summary && <p><b>{parent.summary}</b></p>}{parent.body && <p>{parent.body}</p>}{editableItems.filter(child=>child.parent_id===parent.id).map(child=><div key={child.id}><h3>{child.title}</h3>{child.summary && <p>{child.summary}</p>}{child.body && <p>{child.body}</p>}</div>)}</article>)}</section>}
  </div>;
}
