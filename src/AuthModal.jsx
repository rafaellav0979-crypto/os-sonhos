import React, { useEffect, useState } from 'react';
import { X, LogIn, UserPlus, ShieldCheck, Eye, EyeOff, Mail, Lock, Sparkles, ArrowLeft } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

export default function AuthModal({ onClose, onSignedIn }) {
 const [mode,setMode] = useState('login');
 const [name,setName] = useState('');
 const [email,setEmail] = useState('');
 const [password,setPassword] = useState('');
 const [confirmPassword,setConfirmPassword] = useState('');
 const [showPassword,setShowPassword] = useState(false);
 const [busy,setBusy] = useState(false);
 const [message,setMessage] = useState('');
 useEffect(() => {
  if (!supabase) return;
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
   if (event === 'PASSWORD_RECOVERY') { setMode('update'); setMessage('Defina uma nova senha para sua conta.'); }
  });
  return () => subscription.unsubscribe();
 }, []);
 async function submit(e) {
  e.preventDefault();
  if (!isSupabaseConfigured) { setMessage('O banco exclusivo do OS SONHOS ainda não foi conectado.'); return; }
  setBusy(true); setMessage('');
  try {
   if (mode === 'forgot') {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    if (error) throw error;
    setMessage('Se houver uma conta vinculada a este e-mail, enviaremos um link para redefinir sua senha. Verifique também a caixa de spam.');
   } else if (mode === 'update') {
    if (password.length < 8) throw new Error('A nova senha precisa ter pelo menos 8 caracteres.');
    if (password !== confirmPassword) throw new Error('As senhas não coincidem.');
    const { data,error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    setMessage('Senha atualizada com sucesso. Você já pode acessar sua conta.');
    if (data.user) onSignedIn(data.user);
   } else if (mode === 'signup') {
    const { data,error } = await supabase.auth.signUp({ email,password,options:{ data:{ display_name:name } } });
    if (error) throw error;
    setMessage(data.session ? 'Conta criada e acesso iniciado.' : 'Cadastro recebido. Verifique seu e-mail para confirmar a conta.');
    if (data.session) onSignedIn(data.user);
   } else {
    const { data,error } = await supabase.auth.signInWithPassword({ email,password });
    if (error) throw error;
    onSignedIn(data.user);
   }
  } catch (err) { setMessage(err.message || 'Não foi possível concluir. Tente novamente.'); }
  finally { setBusy(false); }
 }
 const heading = mode==='forgot' ? 'Recuperar acesso' : mode==='update' ? 'Criar nova senha' : mode==='login' ? 'Entre na sua conta' : 'Crie sua conta';
 return <div className="modal-backdrop" onClick={onClose}><form className="modal oxala-modal" onClick={e=>e.stopPropagation()} onSubmit={submit}>
  <button type="button" className="modal-close oxala-close" onClick={onClose} aria-label="Fechar"><X/></button>
  <div className="oxala-art">
   <div className="oxala-halo"/><div className="oxala-star">✧</div>
   <div className="oxala-overline"><Sparkles size={13}/> PAZ • LUZ • ACOLHIMENTO</div>
   <div className="oxala-wordmark">OS SONHOS</div><div className="oxala-subtitle">UMBANDA</div>
   <div className="oxala-divider">✧</div>
   <div className="oxala-blessing">Que a paz e a luz de Oxalá<br/>iluminem o seu caminho.</div>
  </div>
  <div className="oxala-form">
   <div className="oxala-heading"><span>{mode==='login'?'SEJA BEM-VINDO':mode==='signup'?'COMECE SUA JORNADA':mode==='forgot'?'RECUPERAÇÃO DE CONTA':'SEGURANÇA DA CONTA'}</span><h2>{heading}</h2><p>{mode==='login'?'Acesse sua comunidade e seus conteúdos.':mode==='signup'?'Faça seu cadastro para acessar os conteúdos públicos.':mode==='forgot'?'Informe o e-mail cadastrado para receber o link de recuperação.':'Informe e confirme sua nova senha.'}</p></div>
   {mode==='signup'&&<label>Nome completo<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Seu nome"/></label>}
   {mode!=='update'&&<label><span className="oxala-label"><Mail size={15}/> E-mail</span><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="seu@email.com"/></label>}
   {(mode==='login'||mode==='signup'||mode==='update')&&<label><span className="oxala-label"><Lock size={15}/> {mode==='update'?'Nova senha':'Senha'}</span><span className="oxala-password"><input required type={showPassword?'text':'password'} minLength="8" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='login'?'current-password':'new-password'} placeholder={mode==='login'?'Sua senha':'Mínimo de 8 caracteres'}/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?'Ocultar senha':'Mostrar senha'}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span></label>}
   {mode==='update'&&<label><span className="oxala-label"><Lock size={15}/> Confirme a nova senha</span><input required type={showPassword?'text':'password'} minLength="8" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} autoComplete="new-password" placeholder="Digite novamente a senha"/></label>}
   <button className="primary full oxala-submit" disabled={busy} type="submit">{busy?'Aguarde...':mode==='login'?'Entrar':mode==='signup'?'Criar conta':mode==='forgot'?'Enviar link de recuperação':'Salvar nova senha'} <span>✧</span></button>
   {mode==='login'&&<button type="button" className="text-link auth-switch oxala-switch" onClick={()=>{setMode('forgot');setMessage('')}}>Esqueci minha senha</button>}
   {mode==='forgot'&&<button type="button" className="text-link auth-switch oxala-switch" onClick={()=>{setMode('login');setMessage('')}}><ArrowLeft size={14}/> Voltar para entrar</button>}
   {(mode==='signup'||mode==='login')&&<button type="button" className="text-link auth-switch oxala-switch" onClick={()=>{setMode(mode==='login'?'signup':'login');setMessage('')}}>{mode==='login'?'Ainda não tem conta? Cadastre-se':'Já tem conta? Entrar'}</button>}
   {message&&<div className="notice"><ShieldCheck size={16}/>{message}</div>}
   {!isSupabaseConfigured&&<small className="privacy-note">Autenticação aguardando a configuração do Supabase.</small>}
   <small className="oxala-footnote">O acesso aos terreiros permanece exclusivo por convite.</small>
  </div>
 </form></div>;
}
