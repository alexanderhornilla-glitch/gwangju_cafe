import { authShell, bindShellActions } from '../../ui/shell.js';
import { field } from '../../ui/components.js';
import { authService } from '../../services/auth-service.js';
import { validateForm, validators } from '../../core/validate.js';
import { friendlyError } from '../../core/errors.js';
import { toast } from '../../ui/toast.js';
import { navigate } from '../../core/router.js';

export function renderRegister(){
  document.getElementById('app').innerHTML=authShell(`<section class="card auth-card"><header class="auth-card-header"><div class="brand-wordmark auth-wordmark">GWANGJU CAFÉ</div><h1>Create account</h1></header><form id="register-form" novalidate><div class="stack">${field({name:'name',label:'Full name',required:true,autocomplete:'name'})}${field({name:'email',label:'Email',type:'email',required:true,autocomplete:'email'})}${field({name:'phone',label:'Mobile number',type:'tel',required:true,autocomplete:'tel',placeholder:'09171234567'})}${field({name:'password',label:'Password',type:'password',required:true,autocomplete:'new-password',placeholder:'At least 8 characters'})}<button class="btn btn-primary" type="submit" data-submit>Create account</button></div></form><p class="auth-switch">Already registered? <a href="#/login">Sign in</a></p><p class="auth-switch"><a href="#/home">Back to café</a></p></section>`); bindShellActions();
  const form=document.getElementById('register-form'); form.addEventListener('submit',async e=>{e.preventDefault(); if(!validateForm(form,{name:v=>validators.required(v,'Full name'),email:[v=>validators.required(v,'Email'),validators.email],phone:[v=>validators.required(v,'Mobile number'),validators.phone],password:validators.password}))return; const btn=form.querySelector('[data-submit]');btn.disabled=true;btn.textContent='Creating account...';try{await authService.register({name:form.name.value.trim(),email:form.email.value.trim(),phone:form.phone.value.trim(),password:form.password.value});toast('Account created.','success');navigate('/menu');}catch(err){toast(friendlyError(err),'error');}finally{btn.disabled=false;btn.textContent='Create account';}});
}
