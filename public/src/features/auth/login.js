import { authShell, bindShellActions } from '../../ui/shell.js';
import { field } from '../../ui/components.js';
import { authService } from '../../services/auth-service.js';
import { validateForm, validators } from '../../core/validate.js';
import { friendlyError } from '../../core/errors.js';
import { toast } from '../../ui/toast.js';
import { navigate } from '../../core/router.js';

export function renderLogin(){
  document.getElementById('app').innerHTML=authShell(`<section class="card auth-card auth-card-login">
    <a class="auth-card-brand" href="#/home" aria-label="Gwangju Café home"><img src="./assets/images/logo.png" alt="Gwangju Café"></a>
    <header class="auth-card-header"><span class="auth-eyebrow">WELCOME BACK</span><h1>Sign in</h1><p>Good to see you again.</p></header>
    <form id="login-form" novalidate><div class="stack auth-form-stack">${field({name:'email',label:'Email',type:'email',required:true,autocomplete:'email',placeholder:'you@example.com'})}${field({name:'password',label:'Password',type:'password',required:true,autocomplete:'current-password',placeholder:'Your password'})}<button class="btn btn-primary auth-submit" type="submit" data-submit>Sign in</button></div></form>
    <div class="auth-divider"><span>New to Gwangju Café?</span></div>
    <a class="btn btn-secondary auth-create" href="#/register">Create account</a>
    <a class="auth-back" href="#/home">Back to café</a>
  </section>`);
  bindShellActions(); const form=document.getElementById('login-form');
  form.addEventListener('submit',async e=>{e.preventDefault(); if(!validateForm(form,{email:[v=>validators.required(v,'Email'),validators.email],password:v=>validators.required(v,'Password')}))return; const btn=form.querySelector('[data-submit]'); btn.disabled=true; btn.textContent='Signing in...'; try{const user=await authService.login(form.email.value.trim(),form.password.value); toast('Signed in successfully.','success'); navigate(user?.role==='admin'?'/admin/dashboard':'/menu');}catch(err){toast(friendlyError(err),'error');}finally{btn.disabled=false;btn.textContent='Sign in';}});
}
