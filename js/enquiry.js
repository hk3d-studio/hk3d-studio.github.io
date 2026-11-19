(function(){
'use strict';
var q=function(id){return document.getElementById(id);};
if(!q('genBtn'))return;
var desc=q('cDesc'),message='';
desc.addEventListener('input',function(){desc.setCustomValidity('');});
q('genBtn').addEventListener('click',function(){
 var en=window.i18n&&i18n.get()==='en';
 if(!desc.value.trim()){desc.setCustomValidity(en?'Please describe your requirements.':'請填寫需求說明');desc.reportValidity();return;}
 desc.setCustomValidity('');
 message=(en?'3D printing enquiry':'【3D 打印查詢】')+'\n'+(en?'Name: ':'稱呼：')+(q('cName').value.trim()||'-')+'\n'+(en?'Contact: ':'聯絡：')+(q('cContact').value.trim()||'-')+'\n'+(en?'Service: ':'類型：')+q('cType').selectedOptions[0].textContent+'\n'+(en?'Requirements: ':'需求：')+desc.value.trim();
 if(q('cWhen'))message+='\n'+(en?'Requested timing: ':'希望完成時間：')+q('cWhen').selectedOptions[0].textContent;
 var box=q('genMsg');box.textContent=message;box.classList.add('on');
 q('waSend').href=window.waLink(message);q('copyRow').style.display='flex';
});
q('copyBtn').addEventListener('click',async function(){
 if(!message)return;
 try{await navigator.clipboard.writeText(message);q('copyBtn').textContent=i18n.get()==='en'?'Copied':'已複製';}
 catch(e){var area=document.createElement('textarea');area.value=message;document.body.appendChild(area);area.select();var ok=document.execCommand('copy');area.remove();q('copyBtn').textContent=ok?'Copied':'Please select and copy the message.';}
});
})();