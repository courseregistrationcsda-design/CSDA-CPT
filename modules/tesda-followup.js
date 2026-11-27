/* TESDA reserved-applicant contact and cohort-placement workflow. */
var tesdaFollowupFilter='open';
var tesdaFollowupOpen={};
function tesdaReservedRows(){return(DB.records||[]).filter(function(r){return(r.tesdaApplicationStatus==='applicant_pool'||r.tesdaPathway==='pooling'||r.tesdaPathway==='scholarship')&&isTesdaEnrollmentRecord(r);});}
/* The reservation date is never typed in: it is taken from the calendar entry the
   application was recorded on (acceptance stamp, then save stamp, then form date). */
function tesdaReservationDate(r){var s=(r||{}).tesdaAcceptedAt||(r||{}).savedAt||(r||{}).date||'';return String(s).slice(0,10);}
function tesdaFollowupState(r){if(!r.tesdaFollowup)r.tesdaFollowup={status:'Reserved',nextFollowup:'',lastContactAt:'',lastMethod:'',note:'',cohort:'',placementDate:'',history:[]};var s=r.tesdaFollowup;if(!s.history)s.history=[];if(!s.reservedOn)s.reservedOn=tesdaReservationDate(r)||today();return s;}
function tesdaDateLabel(iso){if(!iso)return '\u2014';var p=String(iso).slice(0,10).split('-');if(p.length!==3)return String(iso);var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return M[+p[1]-1]+' '+(+p[2])+', '+p[0];}
function tesdaShiftDate(iso,days){var d=new Date(String(iso||'').slice(0,10)+'T00:00:00');if(isNaN(d.getTime()))d=new Date();d.setDate(d.getDate()+days);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function tesdaDaysBetween(a,b){var x=new Date(String(a||'').slice(0,10)+'T00:00:00'),y=new Date(String(b||'').slice(0,10)+'T00:00:00');if(isNaN(x.getTime())||isNaN(y.getTime()))return null;return Math.round((y-x)/86400000);}
function tesdaFollowupMatch(r){var s=tesdaFollowupState(r);return tesdaFollowupFilter==='all'||(tesdaFollowupFilter==='open'?s.status!=='Placed'&&s.status!=='Closed':s.status===tesdaFollowupFilter);}
function tesdaPathwayLabel(r){return r.tesdaPathway==='pooling'?'Scholarship pooling':r.tesdaPathway==='standard'?'Paid enrollment':'Scholarship';}
function tesdaCourseLabel(r){return(r.courses||[]).map(function(id){var i=itemById(id);return i?i.n:id;}).join(' \u00b7 ');}
function tesdaReservationBody(r){
  var s=tesdaFollowupState(r),contact=r.student||{},emergency=r.guardian||{},
      waiting=tesdaDaysBetween(s.reservedOn,today()),
      lastContact=s.lastContactAt?tesdaDateLabel(String(s.lastContactAt).slice(0,10))+(s.lastMethod?' \u00b7 '+s.lastMethod:''):'Not contacted yet',
      placement=s.status==='Placed'?(s.cohort||'Cohort not named')+(s.placementDate?' \u00b7 '+tesdaDateLabel(s.placementDate):''):(s.cohort?s.cohort+' (proposed)':'Not placed'),
      last=s.history.length?s.history[s.history.length-1]:null;
  return '<div class="resvfacts">'+
        '<div class="resvfact"><span>Reserved on</span><b>'+esc(tesdaDateLabel(s.reservedOn))+'</b></div>'+
        '<div class="resvfact"><span>Waiting</span><b>'+(waiting===null?'\u2014':esc(String(Math.max(0,waiting)))+(Math.abs(waiting)===1?' day':' days'))+'</b></div>'+
        '<div class="resvfact"><span>Last contact</span><b>'+esc(lastContact)+'</b></div>'+
        '<div class="resvfact"><span>Placement</span><b>'+esc(placement)+'</b></div>'+
      '</div>'+
      '<div class="resvcontact">Follow-up contact: <b>'+esc(contact.name||'Student')+'</b> \u00b7 '+esc(contact.mobile||contact.email||emergency.mobile||'No contact recorded')+
        (emergency.name?' \u00b7 Emergency: '+esc(emergency.name)+(emergency.mobile?' '+esc(emergency.mobile):''):'')+'</div>'+
      '<div class="resvform">'+
        '<label class="resvfield"><span class="flab">Status</span><select class="finp" data-tesda-status>'+['Reserved','Contacted','Follow-up Required','Placed','Closed'].map(function(v){return'<option'+(s.status===v?' selected':'')+'>'+v+'</option>';}).join('')+'</select></label>'+
        '<label class="resvfield"><span class="flab">Next follow-up</span><input class="finp" data-tesda-next type="date" value="'+esc(s.nextFollowup||'')+'"></label>'+
        '<label class="resvfield"><span class="flab">Contact method</span><select class="finp" data-tesda-method>'+['','Phone','SMS','Email','Messenger','In person'].map(function(v){return'<option value="'+esc(v)+'"'+(s.lastMethod===v?' selected':'')+'>'+esc(v||'Not recorded')+'</option>';}).join('')+'</select></label>'+
        '<label class="resvfield"><span class="flab">Cohort / batch</span><input class="finp" data-tesda-cohort placeholder="e.g. Batch 2026-A" value="'+esc(s.cohort||'')+'"></label>'+
        '<label class="resvfield wide"><span class="flab">Contact result or placement note</span><input class="finp" data-tesda-note placeholder="What was agreed or what happens next" value="'+esc(s.note||'')+'"></label>'+
        '<div class="resvact"><button class="btn pri sm" data-tesda-save>Save follow-up</button></div>'+
      '</div>'+
      '<div class="resvhint">Contact and placement dates are stamped automatically from the calendar when you save. Leave the follow-up date blank and a date seven days out is recorded for you.</div>'+
      (last?'<div class="resvhist">Last update '+esc(tesdaDateLabel(String(last.at).slice(0,10)))+' by '+esc(last.by||'Administrator')+' \u00b7 '+esc(last.from||'')+' \u2192 '+esc(last.to||'')+(last.note?' \u00b7 '+esc(last.note):'')+'</div>':'');
}
function tesdaReservationRow(r){
  var s=tesdaFollowupState(r),open=!!tesdaFollowupOpen[r.ref],contact=r.student||{},
      course=tesdaCourseLabel(r),overdue=!!s.nextFollowup&&s.nextFollowup<today(),
      statusKey=String(s.status||'Reserved').toLowerCase().replace(/[^a-z]+/g,'-');
  return '<article class="resv'+(open?' open':'')+'" data-tesda-ref="'+esc(r.ref)+'" data-tesda-state="'+esc(statusKey)+'">'+
    '<button type="button" class="resvrow" data-tesda-toggle aria-expanded="'+(open?'true':'false')+'">'+
      '<span class="resvdot" aria-hidden="true"></span>'+
      '<span class="resvmain"><span class="resvname">'+esc(contact.name||'Unnamed applicant')+'</span>'+
      '<span class="resvsub">'+esc(r.ref)+' \u00b7 '+esc(tesdaPathwayLabel(r))+' \u00b7 '+esc(course||'No programme recorded')+'</span></span>'+
      '<span class="resvwhen"><b>Reserved '+esc(tesdaDateLabel(s.reservedOn))+'</b>'+
      '<i class="'+(overdue?'late':'')+'">'+(s.nextFollowup?(overdue?'Overdue ':'Follow-up ')+esc(tesdaDateLabel(s.nextFollowup)):'No follow-up set')+'</i></span>'+
      '<span class="resvpill">'+esc(s.status)+'</span>'+
      '<span class="resvchev" aria-hidden="true"></span>'+
    '</button>'+
    '<div class="resvbody">'+(open?tesdaReservationBody(r):'')+'</div>'+
  '</article>';
}
/* The follow-up form is only built for rows that are actually opened, so a large
   applicant pool stays light; once built it keeps whatever is typed into it. */
function tesdaOpenReservation(card,on){
  if(!card)return;
  var ref=card.getAttribute('data-tesda-ref'),btn=card.querySelector('[data-tesda-toggle]'),box=card.querySelector('.resvbody'),
      r=(DB.records||[]).find(function(x){return x.ref===ref;});
  if(on&&box&&!box.innerHTML&&r){box.innerHTML=tesdaReservationBody(r);if(typeof enhanceCustomControls==='function')enhanceCustomControls(box);}
  tesdaFollowupOpen[ref]=!!on;
  card.classList.toggle('open',!!on);
  if(btn)btn.setAttribute('aria-expanded',on?'true':'false');
}
function adminTesdaFollowups(){
  var all=tesdaReservedRows(),rows=all.filter(tesdaFollowupMatch),
      openCount=all.filter(function(r){var s=tesdaFollowupState(r);return s.status!=='Placed'&&s.status!=='Closed';}).length,
      overdue=all.filter(function(r){var s=tesdaFollowupState(r);return s.nextFollowup&&s.nextFollowup<today()&&s.status!=='Placed'&&s.status!=='Closed';}).length,
      counts={};
  all.forEach(function(r){var s=tesdaFollowupState(r);counts[s.status]=(counts[s.status]||0)+1;});
  var tabs=[['open','Open',openCount],['Reserved','Reserved',counts.Reserved||0],['Contacted','Contacted',counts.Contacted||0],['Follow-up Required','Follow-up required',counts['Follow-up Required']||0],['Placed','Placed',counts.Placed||0],['Closed','Closed',counts.Closed||0],['all','All',all.length]];
  return '<div class="note" style="margin-top:0"><b>TESDA applicant pool follow-up</b><br>Scholarship-pooling and paid-pathway applicants stay here until cohort placement, enrollment action, or documented closure. Reservation dates are recorded automatically; recording contact does not send a message.</div>'+
    '<div class="ms"><div class="tabs">'+tabs.map(function(x){return'<button data-tesda-ffilter="'+esc(x[0])+'" class="'+(tesdaFollowupFilter===x[0]?'on':'')+'">'+esc(x[1])+' ('+x[2]+')</button>';}).join('')+'</div>'+
    '<div class="resvbar"><div class="resvcount">'+rows.length+' shown \u00b7 '+openCount+' awaiting placement'+(overdue?' \u00b7 <b class="late">'+overdue+' overdue</b>':'')+'</div>'+
    '<div class="resvbtns"><button class="btn sm" data-tesda-expand="1">Expand all</button><button class="btn sm" data-tesda-expand="0">Collapse all</button><button class="btn sm" data-tesda-fcsv>Export shown CSV</button></div></div>'+
    (rows.length?'<div class="resvlist">'+rows.map(tesdaReservationRow).join('')+'</div>':'<div class="lifeempty">No matching TESDA reserved applicants.</div>')+'</div>';
}
function saveTesdaFollowup(card){
  var r=(DB.records||[]).find(function(x){return x.ref===card.getAttribute('data-tesda-ref');});if(!r)return;
  var s=tesdaFollowupState(r),before=s.status,now=new Date().toISOString(),auto=[];
  s.status=card.querySelector('[data-tesda-status]').value;
  s.nextFollowup=card.querySelector('[data-tesda-next]').value;
  s.cohort=card.querySelector('[data-tesda-cohort]').value.trim();
  s.lastMethod=card.querySelector('[data-tesda-method]').value;
  s.note=card.querySelector('[data-tesda-note]').value.trim();
  if(s.lastMethod){s.lastContactAt=now;auto.push('contact dated '+tesdaDateLabel(today()));}
  if(s.status==='Placed'){
    if(!s.cohort){toast('Enter the assigned cohort before placement',true);return;}
    if(!s.placementDate){s.placementDate=today();auto.push('placement dated '+tesdaDateLabel(s.placementDate));}
    s.nextFollowup='';
  } else if(!s.nextFollowup&&s.status!=='Closed'){
    s.nextFollowup=tesdaShiftDate(today(),7);auto.push('next follow-up '+tesdaDateLabel(s.nextFollowup));
  }
  s.history.push({at:now,by:staffName||'Administrator',from:before,to:s.status,method:s.lastMethod,note:s.note,cohort:s.cohort,nextFollowup:s.nextFollowup});
  tesdaFollowupOpen[r.ref]=true;
  logAction('TESDA follow-up '+r.ref+' \u00b7 '+s.status,staffName);save();renderAdmin();
  toast('TESDA follow-up saved'+(auto.length?' \u00b7 '+auto.join(' \u00b7 '):''));
}
function exportTesdaFollowups(){var rows=[['Reference','Student','Pathway','Course','Status','Reserved On','Contact','Mobile','Email','Last Contact','Method','Next Follow-up','Cohort','Placement Date','Note']];tesdaReservedRows().filter(tesdaFollowupMatch).forEach(function(r){var s=tesdaFollowupState(r),g=r.student||{};rows.push([r.ref,(r.student||{}).name,r.tesdaPathway,tesdaCourseLabel(r).split(' \u00b7 ').join(' | '),s.status,s.reservedOn,g.name,g.mobile,g.email,s.lastContactAt,s.lastMethod,s.nextFollowup,s.cohort,s.placementDate,s.note]);});downloadBlobFile('csda-tesda-followups-'+today()+'.csv',new Blob([rows.map(function(x){return x.map(csvCell).join(',');}).join('\r\n')],{type:'text/csv;charset=utf-8'}));}
document.addEventListener('click',function(e){
  var f=e.target.closest('[data-tesda-ffilter]');
  if(f){tesdaFollowupFilter=f.getAttribute('data-tesda-ffilter');renderAdmin();return;}
  if(e.target.closest('[data-tesda-fcsv]')){exportTesdaFollowups();return;}
  var x=e.target.closest('[data-tesda-expand]');
  if(x){var want=x.getAttribute('data-tesda-expand')==='1';document.querySelectorAll('.resv[data-tesda-ref]').forEach(function(card){tesdaOpenReservation(card,want);});return;}
  var t=e.target.closest('[data-tesda-toggle]');
  if(t){var c=t.closest('.resv'),on=!c.classList.contains('open');tesdaOpenReservation(c,on);return;}
  var b=e.target.closest('[data-tesda-save]');
  if(b)saveTesdaFollowup(b.closest('[data-tesda-ref]'));
});
