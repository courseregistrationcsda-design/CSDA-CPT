/* Assessment workspace and transcript documents driven by the approved grading
   controller. Every figure shown or printed here comes from the controller; no
   grade, average or completed-hours value is entered as free text. */
var academicAssessmentCourse='';

function gcPill(cls,text){return '<span class="gcpill '+cls+'">'+esc(text)+'</span>';}
function gcStatusPill(tor){
  if(!tor)return gcPill('idle','Not started');
  if(tor.status==='finalized')return gcPill((+tor.overall_general_rating>=GRADING_RULES.pass_mark)?'ok':'bad',tor.overall_result||'Finalized');
  return gcPill('work','In assessment');
}
function gcEligibilityPill(el){
  if(!el.scheduled)return gcPill('idle','No hours on ledger');
  return el.eligible?gcPill('ok',el.pct+'% of hours'):gcPill('warn',el.pct+'% \u00b7 '+el.shortfall+'h short');
}

/* ---- Record workspace ----------------------------------------------------- */
function academicAssessmentWorkspace(rc){
  initializeAcademicSchema(rc);
  var s=gradingRecalculateRecord(rc)||gradingRecordSummary(rc),a=rc.academic,
      history=(a.change_history||[]).slice().reverse(),
      openTor=academicAssessmentCourse?universalTorFor(rc,academicAssessmentCourse):null;
  var kpis='<div class="analytics-kpis"><div class="analytics-kpi"><strong>'+s.total+'</strong><span>Enrolled tracks</span></div>'+
    '<div class="analytics-kpi"><strong>'+s.finalized+' / '+s.total+'</strong><span>Finalized assessments</span></div>'+
    '<div class="analytics-kpi"><strong>'+(s.gwa==null?'\u2014':s.gwa.toFixed(2)+'%')+'</strong><span>General weighted average'+(s.gwa==null?'':' \u00b7 '+s.gwa_band)+'</span></div>'+
    '<div class="analytics-kpi"><strong>'+s.hours_completed+' / '+s.hours_scheduled+'</strong><span>Training hours completed \u00b7 '+s.hours_pct+'%</span></div></div>';
  var rows=s.rows.map(function(r){
    var t=r.track,tor=r.tor,m=r.metrics,el=r.eligibility,open=academicAssessmentCourse===String(t.course_id||'');
    return '<tr'+(open?' class="gcrowopen"':'')+'><td><b>'+esc(t.course_code||'\u2014')+'</b></td><td>'+esc(t.course_title||'\u2014')+'</td>'+
      '<td>'+esc(String(t.hours||0))+'</td>'+
      '<td><input class="finp gchours" type="number" min="0" step="0.5" data-gc-hours="'+esc(t.course_id)+'" value="'+esc(String(el.completed||0))+'"></td>'+
      '<td>'+gcEligibilityPill(el)+'</td>'+
      '<td>'+(tor&&tor.status==='finalized'?'<b>'+(+tor.overall_general_rating).toFixed(2)+'%</b><br><small class="sc">'+esc(gradingBand(tor.overall_general_rating))+'</small>':(m?'<small class="sc">'+m.scored+' of '+m.outcomes+' scored</small>':'<small class="sc">\u2014</small>'))+'</td>'+
      '<td>'+gcStatusPill(tor)+'</td>'+
      '<td><button class="btn sm" data-gc-act="open" data-gc-course="'+esc(t.course_id)+'">'+(open?'Close':(tor?'Open assessment':'Start assessment'))+'</button></td></tr>';
  }).join('')||'<tr><td colspan="8">No enrolled academic tracks.</td></tr>';
  var rulesNote='<div class="note" style="margin-top:0"><b>Grading controller '+esc(GRADING_CONTROLLER_VERSION)+' \u00b7 approved '+esc(GRADING_RULES.approved_on)+'</b><br>'+
    'Chapter-weighted rating \u00b7 passing line '+GRADING_RULES.pass_mark.toFixed(2)+'% \u00b7 '+GRADING_RULES.hours_eligibility_pct+'% of scheduled hours required before finalization \u00b7 hours-weighted General Weighted Average, no GPA \u00b7 macro ratings derived from the scores.</div>';
  return '<div class="ms"><div class="rch"><div><div class="rcref">'+esc(rc.ref)+' \u00b7 '+esc(rc.student_id||'')+'</div><div class="rcname">'+esc((rc.student||{}).name||'Unnamed learner')+'</div></div><button class="btn sm" data-academic-close>Close</button></div>'+
    rulesNote+kpis+
    '<div class="analytics-scroll"><table class="analytics-table"><thead><tr><th>Code</th><th>Course</th><th>Hours</th><th>Completed</th><th>Eligibility</th><th>Rating</th><th>Status</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn pri" data-academic-save="'+esc(rc.ref)+'">Save ledger details</button>'+
    '<button class="btn" data-general-tor="'+esc(rc.ref)+'">Print '+(s.complete?'official':'provisional')+' TOR</button>'+
    (illustrationRecord(rc)?'<button class="btn" data-illustration-tor="'+esc(rc.ref)+'">Print Illustration TOR</button>':'')+'</div>'+
    (openTor?academicAssessmentEditor(rc,openTor):'')+
    (history.length?'<div class="ms"><div class="msh">Academic change history</div>'+history.slice(0,20).map(function(x){return '<div class="gate-row"><span><b>'+esc(x.action)+'</b><br><small class="sc">'+esc(String(x.at||'').replace('T',' ').slice(0,19))+' \u00b7 '+esc(x.by||'Administrator')+'</small></span></div>';}).join('')+'</div>':'')+
    '</div>';
}

/* ---- Assessment editor ---------------------------------------------------- */
function academicAssessmentSummaryHTML(rc,tor){
  var g=gradingFinalizeBlockers(rc,tor),m=g.metrics,final=tor.status==='finalized';
  var macros=GRADING_RULES.macro_domains.map(function(d){var x=m.macros[d[0]];
    return '<div class="gcmacro"><span>'+esc(d[1])+'</span><b>'+esc(x.band)+'</b><small>'+x.pct.toFixed(2)+'% \u00b7 '+(x.source==='chapters'?x.chapters+' chapter'+(x.chapters===1?'':'s'):'from overall rating')+'</small></div>';}).join('');
  return '<div class="gcsummary" id="gcsummary">'+
    '<div class="gctotals"><div class="gctotal"><span>Weights</span><b class="'+(m.weight_total===GRADING_RULES.weight_total?'':'bad')+'">'+m.weight_total+'%</b></div>'+
    '<div class="gctotal"><span>Points</span><b>'+m.earned_total+' / '+m.points_total+'</b></div>'+
    '<div class="gctotal"><span>Scored</span><b>'+m.scored+' / '+m.outcomes+'</b></div>'+
    '<div class="gctotal wide"><span>Overall general rating</span><b class="'+(m.overall>=GRADING_RULES.pass_mark?'ok':'bad')+'">'+m.overall.toFixed(2)+'%</b><small>'+esc(m.band)+' \u00b7 '+esc(m.result)+(final?'':' (provisional until finalized)')+'</small></div></div>'+
    '<div class="gcmacros">'+macros+'</div>'+
    (m.warnings.length?'<div class="alert" style="margin:10px 0 0"><div class="ai">&#9888;</div><div class="at"><b>Check the weighting.</b><ul style="margin:6px 0 0;padding-left:18px">'+m.warnings.map(function(w){return '<li>'+esc(w)+'</li>';}).join('')+'</ul></div></div>':'')+
    (g.blockers.length?'<div class="note" style="margin:10px 0 0"><b>Before this assessment can be finalized</b><ul style="margin:6px 0 0;padding-left:18px">'+g.blockers.map(function(w){return '<li>'+esc(w)+'</li>';}).join('')+'</ul></div>':'<div class="okbox" style="margin:10px 0 0">Every controller requirement is satisfied. Finalizing locks the rating and writes it to the transcript.</div>')+
    '</div>';
}
function academicAssessmentEditor(rc,tor){
  var final=tor.status==='finalized',dis=final?' disabled':'',md=tor.metadata||{},
      el=gradingHoursEligibility(gradingTrackOfRecord(rc,tor.course_id),tor),
      chapters=(tor.chapters||[]).map(function(ch,ci){
        var m=computeUniversalTor(tor).chapters[ci]||{pct:0,weighted:0,max:0,earned:0};
        var outcomes=(ch.outcomes||[]).map(function(o,oi){
          return '<tr><td class="gcnum">'+(o.id||oi+1)+'</td>'+
            '<td><input class="finp" data-gc="outcome.text" data-ch="'+ci+'" data-ou="'+oi+'" value="'+esc(o.text||'')+'" placeholder="Assessed outcome"'+dis+'></td>'+
            '<td><input class="finp gcnuminp" type="number" min="0" step="0.5" data-gc="outcome.score" data-ch="'+ci+'" data-ou="'+oi+'" value="'+esc(o.score==null?'':String(o.score))+'" placeholder="\u2014"'+dis+'></td>'+
            '<td><input class="finp gcnuminp" type="number" min="0" step="0.5" data-gc="outcome.max" data-ch="'+ci+'" data-ou="'+oi+'" value="'+esc(String(o.max||0))+'"'+dis+'></td>'+
            '<td>'+(final?'':'<button class="btn dgr sm" data-gc-act="deloutcome" data-ch="'+ci+'" data-ou="'+oi+'" aria-label="Remove outcome">&times;</button>')+'</td></tr>';
        }).join('');
        return '<div class="gcchapter"><div class="gcchh">'+
          '<input class="finp" data-gc="chapter.title" data-ch="'+ci+'" value="'+esc(ch.title||'')+'" placeholder="Chapter title"'+dis+'>'+
          '<label class="gcw"><span class="flab">Weight</span><input class="finp gcnuminp" type="number" min="0" max="100" step="0.5" data-gc="chapter.weight" data-ch="'+ci+'" value="'+esc(String(gradingWeightOf(ch)))+'"'+dis+'></label>'+
          '<label class="gcw"><span class="flab">Counts toward</span><select class="finp" data-gc="chapter.macro" data-ch="'+ci+'"'+dis+'><option value="">Overall only</option>'+
            GRADING_RULES.macro_domains.map(function(d){return '<option value="'+d[0]+'"'+(ch.macro===d[0]?' selected':'')+'>'+esc(d[1])+'</option>';}).join('')+'</select></label>'+
          (final?'':'<button class="btn dgr sm" data-gc-act="delchapter" data-ch="'+ci+'">Remove</button>')+'</div>'+
          '<div class="analytics-scroll"><table class="analytics-table gcoutcomes"><thead><tr><th>#</th><th>Outcome</th><th>Score</th><th>Max</th><th></th></tr></thead><tbody>'+outcomes+'</tbody></table></div>'+
          '<div class="gcchf"><span>Subtotal '+m.earned+' / '+m.max+' points \u00b7 '+m.pct.toFixed(2)+'% \u00b7 contributes '+m.weighted.toFixed(2)+' of '+gradingWeightOf(ch)+'%</span>'+
          (final?'':'<button class="btn sm" data-gc-act="addoutcome" data-ch="'+ci+'">&#43; Outcome</button>')+'</div></div>';
      }).join('');
  return '<div class="ms gcpanel" id="gcpanel" data-gc-ref="'+esc(rc.ref)+'" data-gc-course="'+esc(tor.course_id)+'">'+
    '<div class="rch"><div><div class="rcref">'+esc(md.course_code||'')+' \u00b7 '+esc(gradingTrackOf(md.course_track).toUpperCase())+' track</div>'+
    '<div class="rcname">'+esc(md.course_title||'Assessment')+'</div></div>'+gcStatusPill(tor)+'</div>'+
    (final?'<div class="okbox" style="margin-top:0">Finalized '+esc(String(tor.finalized_at||'').slice(0,10))+' by '+esc(tor.finalized_by||'Administrator')+' under grading controller '+esc(GRADING_CONTROLLER_VERSION)+'. Reopen to correct it; the change is recorded.</div>':'')+
    '<div class="frow f3"><label class="field"><span class="flab">Assessment date</span><input class="finp" type="date" data-gc="meta.assessment_date" value="'+esc(md.assessment_date||'')+'"'+dis+'></label>'+
    '<label class="field"><span class="flab">Trainer / assessor</span><input class="finp" data-gc="meta.trainer_assessor" value="'+esc(md.trainer_assessor||'')+'"'+dis+'></label>'+
    '<label class="field"><span class="flab">Completed training hours \u00b7 '+el.required+' of '+el.scheduled+' required</span><input class="finp" type="number" min="0" step="0.5" data-gc="hours_completed" value="'+esc(String(el.completed||0))+'"'+dis+'></label></div>'+
    academicAssessmentSummaryHTML(rc,tor)+
    '<div class="msh" style="margin-top:14px">Chapters and assessed outcomes</div>'+
    (chapters||'<div class="note">No chapters yet. Seed them from the approved curriculum or add one by hand.</div>')+
    (final?'':'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" data-gc-act="addchapter">&#43; Chapter</button><button class="btn sm" data-gc-act="seed">Reseed from curriculum</button></div>')+
    '<label class="field" style="margin-top:12px"><span class="flab">Remarks and recommendations</span><textarea class="finp" data-gc="remarks" style="min-height:74px" placeholder="Assessor remarks"'+dis+'>'+esc(tor.remarks_recommendations||'')+'</textarea></label>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">'+
      (final?'<button class="btn" data-gc-act="reopen">Reopen for correction</button>':'<button class="btn" data-gc-act="save">Save assessment</button><button class="btn pri" data-gc-act="finalize">Finalize rating</button>')+
      '<button class="btn" data-gc-act="print">Print course TOR</button>'+
      '<button class="btn" data-gc-act="open" data-gc-course="'+esc(tor.course_id)+'">Close</button></div>'+
    ((tor.history||[]).length?'<div class="msh" style="margin-top:14px">Assessment history</div>'+tor.history.slice().reverse().map(function(h){return '<div class="gate-row"><span><b>'+esc(h.action)+'</b><br><small class="sc">'+esc(String(h.at||'').replace('T',' ').slice(0,19))+' \u00b7 '+esc(h.by||'Administrator')+'</small></span></div>';}).join(''):'')+
    '</div>';
}

/* ---- Editing ------------------------------------------------------------- */
function academicAssessmentContext(){
  var panel=document.getElementById('gcpanel');if(!panel)return null;
  var rc=(DB.records||[]).find(function(r){return r.ref===panel.getAttribute('data-gc-ref');});if(!rc)return null;
  var tor=universalTorFor(rc,panel.getAttribute('data-gc-course'));if(!tor)return null;
  return {record:rc,tor:tor,panel:panel};
}
function academicAssessmentApplyField(el){
  var c=academicAssessmentContext();if(!c||c.tor.status==='finalized')return;
  var f=el.getAttribute('data-gc'),ci=+el.getAttribute('data-ch'),oi=+el.getAttribute('data-ou'),v=el.value,
      ch=c.tor.chapters[ci],o=ch&&ch.outcomes?ch.outcomes[oi]:null;
  if(f==='meta.assessment_date')c.tor.metadata.assessment_date=v;
  else if(f==='meta.trainer_assessor')c.tor.metadata.trainer_assessor=v;
  else if(f==='remarks')c.tor.remarks_recommendations=v;
  else if(f==='hours_completed')c.tor.hours_completed=Math.max(0,+v||0);
  else if(f==='chapter.title'&&ch)ch.title=v;
  else if(f==='chapter.weight'&&ch)ch.subtotal_weight=Math.max(0,+v||0)+'%';
  else if(f==='chapter.macro'&&ch)ch.macro=v;
  else if(f==='outcome.text'&&o)o.text=v;
  else if(f==='outcome.max'&&o)o.max=Math.max(0,+v||0);
  else if(f==='outcome.score'&&o)o.score=String(v).trim()===''?null:Math.max(0,+v||0);
  syncUniversalTor(c.record,c.tor);
  var box=document.getElementById('gcsummary');
  if(box)box.outerHTML=academicAssessmentSummaryHTML(c.record,c.tor);
}
function academicAssessmentRenumber(tor){var n=0;(tor.chapters||[]).forEach(function(ch){(ch.outcomes||[]).forEach(function(o){o.id=++n;});});}
document.addEventListener('input',function(e){var el=e.target.closest&&e.target.closest('#gcpanel [data-gc]');if(el)academicAssessmentApplyField(el);});
document.addEventListener('change',function(e){
  var el=e.target.closest&&e.target.closest('#gcpanel [data-gc]');if(el){academicAssessmentApplyField(el);return;}
  var h=e.target.closest&&e.target.closest('[data-gc-hours]');
  if(h){var rc=(DB.records||[]).find(function(r){return r.ref===academicLedgerRef;});if(!rc)return;
    var tor=ensureUniversalTor(rc,h.getAttribute('data-gc-hours'));
    if(tor.status==='finalized'){toast('Reopen the finalized assessment before changing completed hours',true);renderAdmin();return;}
    tor.hours_completed=Math.max(0,+h.value||0);gradingRecalculateRecord(rc);save();renderAdmin();}
});
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-gc-act]');if(!b)return;
  var act=b.getAttribute('data-gc-act');
  if(act==='open'){
    var id=b.getAttribute('data-gc-course')||'';
    var rc0=(DB.records||[]).find(function(r){return r.ref===academicLedgerRef;});if(!rc0)return;
    if(academicAssessmentCourse===id)academicAssessmentCourse='';
    else{ensureUniversalTor(rc0,id);academicAssessmentCourse=id;gradingRecalculateRecord(rc0);save();}
    renderAdmin();return;
  }
  var c=academicAssessmentContext();if(!c)return;
  var tor=c.tor,rc=c.record,ci=+b.getAttribute('data-ch'),oi=+b.getAttribute('data-ou');
  if(act==='addchapter'){tor.chapters.push({title:'Chapter '+(tor.chapters.length+1)+': ',subtotal_weight:'0%',macro:'',outcomes:[{id:0,text:'',max:0,score:null}]});academicAssessmentRenumber(tor);}
  else if(act==='delchapter'){tor.chapters.splice(ci,1);academicAssessmentRenumber(tor);}
  else if(act==='addoutcome'){tor.chapters[ci].outcomes.push({id:0,text:'',max:0,score:null});academicAssessmentRenumber(tor);}
  else if(act==='deloutcome'){tor.chapters[ci].outcomes.splice(oi,1);academicAssessmentRenumber(tor);}
  else if(act==='seed'){
    var fresh=universalTorTemplate(rc,itemById(tor.course_id));tor.chapters=fresh.chapters;academicAssessmentRenumber(tor);
    toast('Chapters reseeded from the approved curriculum \u00b7 scores remain unscored');
  }
  else if(act==='save'){syncUniversalTor(rc,tor);gradingRecalculateRecord(rc);
    (rc.academic.change_history=rc.academic.change_history||[]).push({at:new Date().toISOString(),by:staffName||'Administrator',action:'Assessment saved for '+(tor.metadata.course_code||tor.course_id)});
    logAction('Assessment saved '+rc.ref+' \u00b7 '+(tor.metadata.course_code||tor.course_id),staffName);save();renderAdmin();toast('Assessment saved');return;}
  else if(act==='finalize'){
    var res=finalizeUniversalTor(rc,tor.course_id,staffName||'Administrator');
    if(!res.ok){toast(res.blockers[0],true);renderAdmin();return;}
    (rc.academic.change_history=rc.academic.change_history||[]).push({at:new Date().toISOString(),by:staffName||'Administrator',action:'Finalized '+(tor.metadata.course_code||tor.course_id)+' at '+(+tor.overall_general_rating).toFixed(2)+'% \u00b7 '+tor.overall_result});
    logAction('Grading controller finalized '+rc.ref+' \u00b7 '+(tor.metadata.course_code||'')+' '+(+tor.overall_general_rating).toFixed(2)+'% '+tor.overall_result,staffName);
    save();renderAdmin();toast('Rating finalized \u00b7 '+(+tor.overall_general_rating).toFixed(2)+'% '+tor.overall_result);return;}
  else if(act==='reopen'){
    var why=window.prompt('Reason for reopening this finalized assessment');if(why===null)return;
    reopenUniversalTor(rc,tor.course_id,staffName||'Administrator',String(why||'').trim());
    (rc.academic.change_history=rc.academic.change_history||[]).push({at:new Date().toISOString(),by:staffName||'Administrator',action:'Reopened '+(tor.metadata.course_code||tor.course_id)+(why?' \u00b7 '+why:'')});
    logAction('Finalized assessment reopened '+rc.ref+' \u00b7 '+(tor.metadata.course_code||''),staffName);save();renderAdmin();toast('Assessment reopened');return;}
  else if(act==='print'){printCourseTOR(rc,tor.course_id);return;}
  syncUniversalTor(rc,tor);gradingRecalculateRecord(rc);save();renderAdmin();
});

/* ---- Documents ------------------------------------------------------------
   Printed transcripts are composed documents, never copies of the screen. */
function gcSigners(){return typeof csdaSignatories==='function'?csdaSignatories():{academic:{},registrar:{}};}
function courseTORHTML(rc,courseId){
  var tor=universalTorFor(rc,courseId);if(!tor)return '';
  var m=computeUniversalTor(tor),md=tor.metadata||{},final=tor.status==='finalized',
      el=gradingHoursEligibility(gradingTrackOfRecord(rc,courseId),tor),roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'],
      body=(tor.chapters||[]).map(function(ch,ci){
        var cm=m.chapters[ci];
        return '<tr class="tor-section"><td colspan="5">'+esc(String(roman[ci]||ci+1))+'. '+esc(String(ch.title||'').toUpperCase())+' \u2014 '+gradingWeightOf(ch)+'%</td></tr>'+
          (ch.outcomes||[]).map(function(o,oi){
            return '<tr><td>'+(oi+1)+'</td><td>'+esc(o.text||'')+'</td><td>'+(o.max||0)+'</td><td>'+(o.score==null?'\u2014':o.score)+'</td><td>'+(o.max>0&&o.score!=null?((+o.score/+o.max*100).toFixed(2)+'%'):'\u2014')+'</td></tr>';
          }).join('')+
          '<tr class="tor-sub"><td colspan="4">'+esc(String(ch.title||'')) +' subtotal</td><td>'+cm.weighted.toFixed(2)+'% / '+gradingWeightOf(ch)+'%</td></tr>';
      }).join('');
  var macros=GRADING_RULES.macro_domains.map(function(d){return esc(d[1])+': '+esc(m.macros[d[0]].band);}).join(' \u00b7 ');
  return '<div class="print-canvas tor-layout"><div class="tor-hdr"><h2>CORDILLERA SCHOOL OF DIGITAL ARTS</h2><h3>'+(final?'TRANSCRIPT OF RECORDS':'PROVISIONAL ASSESSMENT RECORD')+'</h3><h4>'+esc(String(md.course_title||'').toUpperCase())+'</h4></div>'+
    '<div class="tor-meta"><div><b>Name of Learner:</b> '+esc(String((rc.student||{}).name||'').toUpperCase())+'<br><b>Student ID:</b> '+esc(allocateStudentNumber(rc))+'<br><b>Course Code:</b> '+esc(md.course_code||'\u2014')+' \u00b7 '+esc(gradingTrackOf(md.course_track))+' track</div>'+
    '<div><b>Assessment Date:</b> '+esc(md.assessment_date||'\u2014')+'<br><b>Trainer / Assessor:</b> '+esc(md.trainer_assessor||'\u2014')+'<br><b>Training Hours:</b> '+el.completed+' of '+el.scheduled+' completed ('+el.pct+'%)</div></div>'+
    '<table class="tor-table"><thead><tr><th>No.</th><th>Assessed Outcome</th><th>Points</th><th>Score</th><th>Attainment</th></tr></thead><tbody>'+body+'</tbody></table>'+
    '<div class="tor-summary"><b>SUMMARY OF ASSESSMENT RESULTS</b><br>'+macros+'<br>Points earned: '+m.earned_total+' of '+m.points_total+' \u00b7 Declared chapter weights: '+m.weight_total+'%'+
    '<br><strong>OVERALL GENERAL RATING: '+m.overall.toFixed(2)+'% \u00b7 '+esc(m.band)+'</strong><h3>FINAL RESULT: '+esc(final?tor.overall_result:m.result+' (PROVISIONAL)')+'</h3>'+
    '<small>'+esc(gradingPassLabel(gradingTrackOf(md.course_track)))+' \u00b7 Grading controller '+esc(GRADING_CONTROLLER_VERSION)+' approved '+esc(GRADING_RULES.approved_on)+'</small>'+
    '<h4>REMARKS AND RECOMMENDATIONS</h4><p>'+esc(tor.remarks_recommendations||'No remarks recorded.')+'</p></div>'+
    '<div class="tor-cert"><b>CERTIFICATION</b><p>'+(final?'This Transcript of Records certifies that the results above were computed by the approved CSDA grading controller from the assessed outcomes of this course.':'This is a provisional record. The rating is not final until the assessment is finalized by the Academic Head.')+'</p>'+
    '<div class="cert-footer"><div>'+esc(String(md.trainer_assessor||'').toUpperCase())+'<br><span>Assessed by \u00b7 Trainer / Assessor</span></div>'+
    '<div>'+esc(String(gcSigners().academic.name||'Authorized Representative').toUpperCase())+'<br><span>'+esc(gcSigners().academic.title||'Academic Head')+'</span></div>'+
    '<div>'+esc(String(gcSigners().registrar.name||'Authorized Representative').toUpperCase())+'<br><span>'+esc(gcSigners().registrar.title||'Registrar')+'</span></div></div></div></div>';
}
function printCourseTOR(rc,courseId){document.getElementById('printarea').innerHTML=courseTORHTML(rc,courseId);printDoc('CSDA-Course-TOR-'+safeFilePart((rc.student||{}).name||rc.ref));}

/* Record-level transcript. Official once every enrolled course is finalized;
   otherwise it prints as a provisional record with the pending courses named. */
function finalTORHTML(rc){
  initializeAcademicSchema(rc);
  var s=gradingRecalculateRecord(rc),official=s.complete,
      rows=s.rows.map(function(r){
        var t=r.track,tor=r.tor,fin=tor&&tor.status==='finalized';
        return '<tr><td>'+esc(t.course_code||'\u2014')+'</td><td>'+esc(t.course_title||'\u2014')+'</td><td>'+esc(String(t.hours||0))+'</td>'+
          '<td>'+r.eligibility.completed+'</td><td>'+esc(t.instructor||'\u2014')+'</td><td>'+esc(fin?(tor.metadata.assessment_date||'\u2014'):'\u2014')+'</td>'+
          '<td>'+(fin?'<b>'+(+tor.overall_general_rating).toFixed(2)+'%</b>':'<i>Pending</i>')+'</td>'+
          '<td>'+(fin?esc(tor.overall_result):'<i>Pending</i>')+'</td></tr>';
      }).join('')||'<tr><td colspan="8">No enrolled academic tracks.</td></tr>';
  return '<div class="print-canvas tor-layout"><div class="tor-hdr"><h2>CORDILLERA SCHOOL OF DIGITAL ARTS</h2><h3>'+(official?'TRANSCRIPT OF RECORDS':'PROVISIONAL TRANSCRIPT OF RECORDS')+'</h3><h4>'+(official?'OFFICIAL ACADEMIC RECORD':'ASSESSMENT IN PROGRESS')+'</h4></div>'+
    '<div class="tor-meta"><div><b>Learner:</b> '+esc(String((rc.student||{}).name||'').toUpperCase())+'<br><b>Student ID:</b> '+esc(allocateStudentNumber(rc))+'<br><b>Enrollment:</b> '+esc(rc.ref||'\u2014')+'</div>'+
    '<div><b>Prepared:</b> '+esc(today())+'<br><b>Courses finalized:</b> '+s.finalized+' of '+s.total+'<br><b>Status:</b> '+(official?'Official':'Not an official final TOR')+'</div></div>'+
    '<table class="tor-table"><thead><tr><th>Code</th><th>Course / Track</th><th>Hours</th><th>Completed</th><th>Instructor</th><th>Assessed</th><th>Rating</th><th>Result</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    '<div class="tor-summary"><strong>GENERAL WEIGHTED AVERAGE: '+(s.gwa==null?'PENDING':s.gwa.toFixed(2)+'% \u00b7 '+esc(s.gwa_band))+'</strong>'+
    '<br>Training hours completed: '+s.hours_completed+' of '+s.hours_scheduled+' ('+s.hours_pct+'%) \u00b7 Academic standing: '+esc(rc.academic.academic_standing||'In progress')+
    '<p>The General Weighted Average is the hours-weighted mean of finalized course ratings computed by CSDA grading controller '+esc(GRADING_CONTROLLER_VERSION)+' (approved '+esc(GRADING_RULES.approved_on)+'). CSDA does not issue a grade-point average. Passing line '+GRADING_RULES.pass_mark.toFixed(2)+'%; a learner must complete at least '+GRADING_RULES.hours_eligibility_pct+'% of scheduled training hours before a course rating can be finalized.'+
    (official?'':' Courses still marked Pending have not been finalized, so this document is provisional.')+'</p></div>'+
    '<div class="cert-footer"><div>'+esc(String(gcSigners().academic.name||'Authorized Representative').toUpperCase())+'<br><span>'+esc(gcSigners().academic.title||'Academic Head')+'</span></div>'+
    '<div>'+esc(String(gcSigners().registrar.name||'Authorized Representative').toUpperCase())+'<br><span>'+esc(gcSigners().registrar.title||'Registrar')+'</span></div></div></div>';
}
