(()=>{
const $=id=>document.getElementById(id), gate=$('sgAuth'), app=document.querySelector('main'), form=$('sgForm');
const incoming=new URL(location.href), hash=new URLSearchParams(incoming.hash.slice(1));
const resetLink=incoming.searchParams.get('recover')==='1'||hash.get('type')==='recovery';
let mode='login', client, busy=false, recovering=resetLink, recoveryReady=false;
const msg=(s,err=false)=>{ $('sgMessage').textContent=s; $('sgMessage').classList.toggle('error',err); };
const splash=$('sgSplash');function finish(){splash.hidden=true;}
function lock(){if(window.sgRhythmUser){window.sgRhythmUser=null;window.dispatchEvent(new Event('sg-rhythm-user'));}if($('homeDialog')?.open)$('homeDialog').close();const sd=$('sgSupportDialog');if(sd?.open)sd.close();$('sgSupportForm')?.reset();if($('sgSupportAccount'))$('sgSupportAccount').value='';if($('sgSupportStatus'))$('sgSupportStatus').textContent='';setTestCheckout(false);if($('sgCheckoutResult').open)$('sgCheckoutResult').close();if($('sgPlans').open)$('sgPlans').close();generation++;app.inert=true;app.style.display='none';$('sgAccess').hidden=true;gate.hidden=false;}
let generation=0, pending=null, currentUser=null;
const testUserId='ceee0be6-8cac-4c4a-8edf-753a3a50c62d';
let canTestCheckout=false;
function setTestCheckout(allowed){canTestCheckout=allowed;for(const id of ['sgExpiredPlans','sgTrialSubscribe']){const b=$(id);b.disabled=!allowed;b.textContent=allowed?'Ver planos de teste':'Assinaturas em breve';}}
function denied(message,offer=false){if(!offer)setTestCheckout(false);finish();app.inert=true;app.style.display='none';gate.hidden=true;$('sgAccess').hidden=false;$('sgAccessMessage').textContent=message;$('sgOffer').hidden=!offer;window.dispatchEvent(new Event('start-module-change'));}
async function unlock(session){
 if(!session||recovering)return;
 const uid=session.user.id;
 if(pending&&pending.uid===uid&&pending.g===generation)return pending.promise;
 const g=++generation;if(currentUser!==uid)setTestCheckout(false);currentUser=uid;
 const task=(async()=>{try{
 const [access,plan]=await Promise.all([client.rpc('has_app_access'),client.from('subscriptions').select('status,trial_ends_at,subscription_ends_at').eq('user_id',uid).maybeSingle()]);
 if(g!==generation||recovering)return;
 if(access.error||plan.error)throw access.error||plan.error;
 setTestCheckout(plan.data?.status==='beta'||(!!plan.data&&uid===testUserId));
 if(access.data!==true){denied(plan.data?'Seu acesso não está vigente.':'Seu acesso ainda não foi configurado.',true);return;}
 if(!plan.data)throw new Error('Plano indisponível');
 const row=plan.data;if(window.sgRhythmUser!==uid){window.sgRhythmUser=uid;window.dispatchEvent(new Event('sg-rhythm-user'));}
 const trial=row.status==='trial', remaining=Math.max(0,Math.min(7,(Date.parse(row.trial_ends_at)-Date.now())/86400000)), days=Math.ceil(remaining);
 $('sgPlan').textContent=row.status==='beta'?'Acesso beta':trial?'':'Assinatura PRO';
 $('sgPlan').hidden=trial;$('sgBetaPlans').hidden=row.status!=='beta';
 $('sgTrial').hidden=!trial;
 if(trial){$('sgTrialDays').textContent=days===1?'1 dia restante':days+' dias restantes';$('sgTrialProgress').value=remaining;$('sgTrial').dataset.level=days<=1?'urgent':days<=3?'warning':'normal';}
 finish();$('sgAccess').hidden=true;gate.hidden=true;app.style.display='';app.inert=false;$('sgAccount').textContent=session.user.user_metadata?.full_name||session.user.email;
 }catch(e){if(g===generation)denied('Não foi possível verificar seu acesso. Confira a conexão e tente novamente.');}})();
 pending={uid,g,promise:task};try{await task;}finally{if(pending?.g===g)pending=null;}
}
async function recheck(){if(recovering)return;try{const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session)await unlock(data.session);else{lock();finish();}}catch(e){denied('Não foi possível verificar seu acesso. Tente novamente.');}}
function setMode(m){mode=m;$('sgMailHint').hidden=m!=='signup'&&m!=='forgot'; $('sgNameRow').hidden=m!=='signup';$('sgEmailRow').hidden=m==='reset';$('sgPassRow').hidden=m==='forgot';$('sgName').required=m==='signup';$('sgEmail').required=m!=='reset';$('sgPass').required=m!=='forgot';$('sgPass').autocomplete=m==='login'?'current-password':'new-password';$('sgPass').minLength=m==='login'?1:8;$('sgTitle').textContent={login:'Entre na sua conta',signup:'Crie sua conta',forgot:'Recuperar senha',reset:'Defina sua nova senha'}[m];$('sgSubmit').textContent={login:'Entrar',signup:'Criar conta',forgot:'Enviar link',reset:'Salvar nova senha'}[m];$('sgSwitch').textContent=m==='login'?'Criar minha conta':'Voltar ao login';$('sgSwitch').hidden=m==='reset';$('sgForgot').hidden=m!=='login';$('sgGoogle').hidden=m!=='login'&&m!=='signup';msg('');}
const redirect=location.origin+'/';
function friendly(e){const s=e?.message||'';if(/invalid login/i.test(s))return 'E-mail ou senha incorretos.';if(/email not confirmed/i.test(s))return 'Confirme seu e-mail antes de entrar. Confira também o spam ou lixo eletrônico.';if(/rate limit/i.test(s))return 'Limite de tentativas atingido. Aguarde e tente novamente.';if(/fetch|network/i.test(s))return 'Falha de conexão. Confira sua internet.';return s||'Não foi possível concluir. Tente novamente.';}
lock();setMode(recovering?'reset':'login');
if(!window.supabase){finish();msg('Não foi possível carregar o serviço de login. Verifique a internet e recarregue.',true);$('sgSubmit').disabled=true;$('sgGoogle').disabled=true;return;}
client=window.supabase.createClient('https://unkarvjmptonfjfsygbh.supabase.co','sb_publishable_0hdwOjMAXuD19GsX8l2y_Q_wbZTnmHz',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
if(recovering){$('sgSubmit').disabled=true;msg('Validando link de recuperação…');}
function ready(session){if(!session)return;finish();recovering=true;recoveryReady=true;lock();setMode('reset');$('sgSubmit').disabled=false;}
function invalid(){finish();recovering=false;recoveryReady=false;lock();setMode('forgot');$('sgSubmit').disabled=false;msg('Link inválido ou expirado. Solicite um novo link.',true);}
client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'){ready(session);}else if(event==='SIGNED_OUT'){recovering=false;recoveryReady=false;currentUser=null;lock();finish();setMode('login');}else if(session&&!recovering){setTimeout(()=>{if(!recovering)recheck();},0);}else if(!session&&!recovering){lock();}});
client.auth.getSession().then(({data,error})=>{if(recovering){if(recoveryReady)return;if(error||hash.has('error')||incoming.searchParams.has('error')||!data.session||(!hash.has('access_token')&&!incoming.searchParams.has('code')))invalid();else ready(data.session);}else if(error)msg(friendly(error),true);else if(data.session)return unlock(data.session);finish();}).catch(error=>{finish();lock();msg(friendly(error),true);});
$('sgGoogle').onclick=async()=>{if(busy)return;busy=true;$('sgGoogle').disabled=true;$('sgSubmit').disabled=true;msg('Conectando ao Google…');try{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:redirect}});if(error)throw error;}catch(e){msg(friendly(e),true);}finally{busy=false;$('sgGoogle').disabled=false;$('sgSubmit').disabled=false;}};
$('sgSwitch').onclick=()=>setMode(mode==='login'?'signup':'login');$('sgForgot').onclick=()=>setMode('forgot');
form.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;$('sgSubmit').disabled=true;msg('Aguarde…');const email=$('sgEmail').value.trim(),password=$('sgPass').value;try{let r;if(mode==='login'){r=await client.auth.signInWithPassword({email,password});if(r.error)throw r.error;await unlock(r.data.session);}else if(mode==='signup'){r=await client.auth.signUp({email,password,options:{data:{full_name:$('sgName').value.trim()},emailRedirectTo:redirect}});if(r.error)throw r.error;if(r.data.session)await unlock(r.data.session);else{setMode('login');$('sgMailHint').hidden=false;msg('Confira sua caixa de entrada e confirme seu e-mail para entrar. Se não encontrar a mensagem, verifique também o spam ou lixo eletrônico.');}}else if(mode==='forgot'){r=await client.auth.resetPasswordForEmail(email,{redirectTo:redirect+'?recover=1'});if(r.error)throw r.error;msg('Se houver uma conta para esse e-mail, você receberá um link de recuperação. Confira também o spam ou lixo eletrônico.');}else{if(!recoveryReady)throw new Error('Solicite um novo link de recuperação.');r=await client.auth.updateUser({password});if(r.error)throw r.error;recovering=false;await client.auth.signOut();history.replaceState(null,'',redirect);setMode('login');msg('Senha atualizada. Entre novamente.');}$('sgPass').value='';}catch(e){msg(friendly(e),true);}finally{busy=false;$('sgSubmit').disabled=false;}});

const plansDialog=$('sgPlans'), planResult=$('sgPlanResult'), resultDialog=$('sgCheckoutResult');
let planBusy=false;
function openPlans(){if(planBusy||!canTestCheckout)return;planResult.textContent='';if(!plansDialog.open)plansDialog.showModal();}
$('sgBetaPlans').onclick=$('sgTrialSubscribe').onclick=$('sgExpiredPlans').onclick=openPlans;
$('sgPlansClose').onclick=()=>{if(!planBusy)plansDialog.close();};
plansDialog.addEventListener('cancel',e=>{if(planBusy)e.preventDefault();});
$('sgCheckoutClose').onclick=()=>resultDialog.close();
const planButtons=[...plansDialog.querySelectorAll('[data-sg-plan]')];
function showResult(ok,title,message,plan,checkout){
 const link=$('sgCheckoutLink');link.hidden=true;link.removeAttribute('href');
 $('sgCheckoutIcon').textContent=ok?'✓':'!';$('sgCheckoutIcon').style.color=ok?'#65d69a':'#ffad60';
 $('sgCheckoutTitle').textContent=title;$('sgCheckoutText').textContent=message;
 $('sgCheckoutPlan').textContent=plan==='monthly'?'R$ 9,99 / mês':'R$ 59,90 / ano';
 if(checkout){link.href=checkout;link.hidden=false;}
 if(plansDialog.open)plansDialog.close();if(!resultDialog.open)resultDialog.showModal();
}
for(const button of planButtons)button.onclick=async()=>{
 if(planBusy)return;planBusy=true;planButtons.forEach(b=>b.disabled=true);$('sgPlansClose').disabled=true;
 const original=button.textContent;button.textContent='Processando, aguarde…';
 planResult.textContent='Preparando checkout de teste. Não feche esta tela.';
 const plan=button.dataset.sgPlan;
 let uid;
 try{
  const {data:sessionData,error:sessionError}=await client.auth.getSession();
  if(sessionError||!sessionData.session)throw new Error('Entre novamente na sua conta.');
  uid=sessionData.session.user.id;
  const {data:row,error:rowError}=await client.from('subscriptions').select('status').eq('user_id',uid).maybeSingle();
  if(rowError||!row||(row.status!=='beta'&&uid!==testUserId))throw new Error('Conta não autorizada para checkout de teste.');
  const {data,error}=await client.functions.invoke('create-subscription',{body:{plan,action:'create_test_checkout'},headers:{Authorization:'Bearer '+sessionData.session.access_token}});
  if(error){let detail;try{detail=await error.context?.json();}catch{}throw new Error(detail?.error||'Servidor não confirmou o checkout. Não repita antes de verificar a tentativa.');}
  if(data?.authenticated!==true||data.environment!=='test'||data.payment_enabled!==false||data.plan!==plan||data.amount!==(plan==='monthly'?9.99:59.90)||data.frequency!==(plan==='monthly'?1:12)||data.frequency_type!=='months'||data.currency!=='BRL'||data.checkout_created!==true||data.status!=='pending')throw new Error('Checkout não confirmado pelo servidor.');
  const checkout=new URL(data.checkout_url);if(checkout.protocol!=='https:'||checkout.hostname!=='www.mercadopago.com.br'||checkout.username||checkout.password)throw new Error('Endereço de checkout inválido.');
  if(currentUser!==uid||recovering)return;
  showResult(true,'Checkout de teste preparado','A assinatura está pendente. Nenhum pagamento foi confirmado. Continue somente com a conta fictícia do comprador.',plan,checkout.href);
 }catch(e){if(!uid||currentUser===uid)showResult(false,'Checkout não confirmado',friendly(e),plan,null);}
 finally{planBusy=false;button.textContent=original;planButtons.forEach(b=>b.disabled=false);$('sgPlansClose').disabled=false;}
};
$('sgAccessRetry').onclick=recheck;document.addEventListener('visibilitychange',()=>{if(!document.hidden&&currentUser&&!recovering)recheck();});setInterval(()=>{if(currentUser&&!recovering&&!document.hidden)recheck();},60000);const exitDialog=document.createElement('dialog');exitDialog.id='sgExitConfirm';exitDialog.style.cssText='width:min(90vw,400px);box-sizing:border-box;background:#191919;color:#eee;border:1px solid #ff9d42;border-radius:18px;padding:22px;z-index:2147483647';exitDialog.innerHTML='<h2>Sair da conta?</h2><p>Tem certeza de que deseja sair da sua conta START Guitar?</p><div style="display:flex;gap:10px"><button type="button" id="sgExitCancel" autofocus style="flex:1;background:#292929;color:#fff;border:1px solid #777">Cancelar</button><button type="button" id="sgExitYes" style="flex:1;background:#ff9d42;color:#111">Sim, sair</button></div>';document.body.append(exitDialog);const exitStyle=document.createElement('style');exitStyle.textContent='#sgExitConfirm::backdrop{background:#000b}';document.head.append(exitStyle);$('sgExitCancel').onclick=()=>exitDialog.close();$('sgAccessLogout').onclick=$('sgLogout').onclick=()=>{if(!exitDialog.open){exitDialog.showModal();$('sgExitCancel').focus();}};$('sgExitYes').onclick=async()=>{const b=$('sgExitYes');if(b.disabled)return;b.disabled=true;try{const {error}=await client.auth.signOut();if(error)throw error;location.replace(redirect);}catch(error){alert(friendly(error));b.disabled=false;}};

const supportDialog=$('sgSupportDialog'), supportForm=$('sgSupportForm'), supportStatus=$('sgSupportStatus'), supportSend=$('sgSupportSend');
let supportBusy=false, supportEpoch=0;
supportDialog.addEventListener('close',()=>{supportEpoch++;supportForm.reset();$('sgSupportAccount').value='';supportStatus.textContent='';supportForm.hidden=false;});
supportDialog.addEventListener('cancel',e=>{if(supportBusy)e.preventDefault();});
$('sgSupportClose').onclick=()=>{if(!supportBusy)supportDialog.close();};
document.addEventListener('click',async e=>{
 if(e.target?.id!=='sgSupportOpen'||supportBusy)return;
 const {data,error}=await client.auth.getSession();
 if(error||!data.session||app.inert)return;
 const u=data.session.user;supportEpoch++;supportForm.reset();supportForm.hidden=false;supportStatus.textContent='';
 $('sgSupportAccount').value=[u.user_metadata?.full_name||u.user_metadata?.name,u.email].filter(Boolean).join(' · ');
 $('homeDialog').close();if(!supportDialog.open)supportDialog.showModal();
});
supportForm.addEventListener('submit',async e=>{
 e.preventDefault();if(supportBusy||!supportForm.reportValidity())return;
 const fields=new FormData(supportForm), epoch=supportEpoch;
 const subject=String(fields.get('subject')||'').trim(),description=String(fields.get('description')||'').trim();
 if(subject.length<3||description.length<10){supportStatus.textContent='Preencha o assunto e a descrição com pelo menos 3 e 10 caracteres.';return;}
 supportBusy=true;supportSend.disabled=true;$('sgSupportClose').disabled=true;supportStatus.textContent='Enviando solicitação…';
 try{
  const {data:sessionData,error:sessionError}=await client.auth.getSession();
  if(sessionError||!sessionData.session)throw new Error('Faça login novamente.');
  const ua=navigator.userAgent||'';
  const browser=/Edg\//.test(ua)?'Edge':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Outro';
  const os=/iPhone|iPad|iPod/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Macintosh/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'Outro';
  const {data,error}=await client.functions.invoke('submit-support-ticket',{headers:{Authorization:'Bearer '+sessionData.session.access_token},body:{category:fields.get('category'),module:fields.get('module'),subject,description,app_version:'0.63',browser,operating_system:os}});
  if(epoch!==supportEpoch||!supportDialog.open)return;
  if(error){let detail;try{detail=await error.context?.json();}catch{}throw new Error(detail?.error||'Não foi possível confirmar o envio. Não repita imediatamente: a solicitação pode ter sido registrada.');}
  if(data?.success!==true||!data.protocol)throw new Error('Não foi possível confirmar o protocolo. Evite repetir imediatamente.');
  supportForm.reset();supportForm.hidden=true;supportStatus.textContent='Solicitação registrada!\nProtocolo #'+data.protocol+(data.notification_sent?'\nNotificação encaminhada ao serviço de e-mail.':'\nA solicitação está salva, mas a notificação por e-mail não foi confirmada.');
 }catch(err){if(epoch===supportEpoch&&supportDialog.open)supportStatus.textContent=err?.message||'Falha ao confirmar o envio.';}
 finally{supportBusy=false;supportSend.disabled=false;$('sgSupportClose').disabled=false;}
});

let accountEpoch=0;
document.addEventListener('click',async e=>{if(e.target?.id!=='sgMyAccount')return;const dialog=$('homeDialog'),host=e.target.closest('.sgSettings');if(!host||app.inert)return;const epoch=++accountEpoch;host.innerHTML='<div id="sgAccountDetails"><h3>Minha Conta</h3><p id="sgAccountInfo" role="status">Carregando…</p><form id="sgEditName"><label>Nome<input id="sgEditNameValue" maxlength="150" required></label><button type="submit" disabled>Salvar nome</button></form><h3>Minha assinatura</h3><p id="sgAccountSubscription"></p><button id="sgAccountPlans" disabled>Ver planos</button><button id="sgAccountPassword" disabled>Enviar link para alterar senha</button><button id="sgAccountSupport">Solicitar ajuda com minha conta</button><button id="sgAccountExit">Sair da conta</button><p id="sgAccountFeedback" role="status"></p></div>';const valid=()=>epoch===accountEpoch&&dialog.open&&host.isConnected&&!app.inert;const feedback=t=>{if(valid())$('sgAccountFeedback').textContent=t};$('sgAccountExit').onclick=()=>{$('sgLogout').click()};$('sgAccountSupport').onclick=()=>{const b=document.createElement('button');b.id='sgSupportOpen';host.append(b);b.click();b.remove()};try{const {data,error}=await client.auth.getUser();if(error||!data.user)throw error||new Error('Sessão inválida');const u=data.user;const r=await client.from('subscriptions').select('status,plan_type,trial_ends_at,subscription_ends_at').eq('user_id',u.id).maybeSingle();if(r.error)throw r.error;if(!valid())return;const row=r.data;const date=v=>v?new Date(v).toLocaleDateString('pt-BR'):'Não informado';$('sgAccountInfo').textContent=u.email||'E-mail não informado';$('sgEditNameValue').value=u.user_metadata?.full_name||u.user_metadata?.name||'';const statuses={beta:'Acesso beta',trial:'Período experimental',active:'Ativa',cancelled:'Cancelada',expired:'Expirada'};$('sgAccountSubscription').textContent=row?[statuses[row.status]||'Situação não informada',row.plan_type==='monthly'?'Mensal':row.plan_type==='annual'?'Anual':'Sem plano comercial',row.status==='trial'?'Teste até '+date(row.trial_ends_at):row.subscription_ends_at?'Acesso até '+date(row.subscription_ends_at):''].filter(Boolean).join(' · '):'Sem assinatura cadastrada';$('sgAccountPlans').disabled=!canTestCheckout;$('sgAccountPlans').textContent=canTestCheckout?'Ver planos de teste':'Assinaturas em breve';$('sgAccountPlans').onclick=()=>{dialog.close();openPlans()};const f=$('sgEditName'),b=f.querySelector('button');b.disabled=false;f.onsubmit=async ev=>{ev.preventDefault();const name=$('sgEditNameValue').value.trim();if(!name||b.disabled)return;b.disabled=true;try{const {error}=await client.auth.updateUser({data:{full_name:name}});if(error)throw error;if(valid()){$('sgAccount').textContent=name;feedback('Nome atualizado.')}}catch(err){feedback(friendly(err))}finally{b.disabled=false}};const pw=$('sgAccountPassword');pw.disabled=!u.email;pw.onclick=async()=>{pw.disabled=true;try{const {error}=await client.auth.resetPasswordForEmail(u.email,{redirectTo:redirect+'?recover=1'});if(error)throw error;feedback('Link enviado ao seu e-mail.')}catch(err){feedback(friendly(err))}finally{pw.disabled=false}};}catch(err){if(valid())$('sgAccountInfo').textContent='Não foi possível carregar os dados da conta. '+friendly(err)}});
})();
