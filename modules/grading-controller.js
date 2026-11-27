/* CSDA institutional grading controller.
   Approved rules (2026-10-28):
   - Chapter-weighted rating: each chapter contributes (points earned / points
     possible) x its subtotal weight. Declared weights must total 100% before an
     assessment can be finalized, and a chapter whose points do not match its own
     weight is flagged for the assessor.
   - Passing line 75.00. TESDA tracks print COMPETENT / NOT YET COMPETENT; every
     other track prints PASSED / FAILED.
   - No GPA figure. The transcript carries an hours-weighted General Weighted
     Average in percent.
   - A learner must have completed at least 80% of a course's scheduled training
     hours before that course can be finalized.
   - The three macro ratings are derived from the scores and are never typed. */
var GRADING_CONTROLLER_VERSION='1.0';
var GRADING_RULES={
  version:GRADING_CONTROLLER_VERSION,
  approved_on:'2026-10-28',
  pass_mark:75,
  hours_eligibility_pct:80,
  weight_total:100,
  bands:[[95,'OUTSTANDING'],[90,'VERY SATISFACTORY'],[80,'SATISFACTORY'],[75,'FAIR'],[0,'NEEDS IMPROVEMENT']],
  macro_domains:[['skill_output','Skill and output'],['performance','Performance'],['knowledge','Knowledge']],
  result_words:{tesda:{pass:'COMPETENT',fail:'NOT YET COMPETENT'},general:{pass:'PASSED',fail:'FAILED'}}
};
function gradingRound2(v){v=+v;return isFinite(v)?Math.round(v*100)/100:0;}
function gradingBand(pct){var b=GRADING_RULES.bands,i;pct=+pct||0;for(i=0;i<b.length;i++){if(pct>=b[i][0])return b[i][1];}return b[b.length-1][1];}
function gradingTrackOf(categoryId){var c=String(categoryId||'').toLowerCase();return c==='tesda'?'tesda':c==='hero'?'hero':c==='masterclass'?'masterclass':'foundation';}
function gradingResultWords(track){return track==='tesda'?GRADING_RULES.result_words.tesda:GRADING_RULES.result_words.general;}
function gradingResultFor(track,pct){var w=gradingResultWords(track);return(+pct||0)>=GRADING_RULES.pass_mark?w.pass:w.fail;}
function gradingPassLabel(track){var w=gradingResultWords(track);return GRADING_RULES.pass_mark.toFixed(2)+'% and above = '+w.pass+' \u00b7 below '+GRADING_RULES.pass_mark.toFixed(2)+'% = '+w.fail;}

/* ---- Assessment records ---------------------------------------------------
   One universal TOR per enrolled course. The shape matches the approved schema:
   metadata, macro_ratings, chapters[outcomes], remarks, overall rating, result. */
function universalTorList(record){if(!record.academic||typeof record.academic!=='object')record.academic={};if(!Array.isArray(record.academic.universal_tors))record.academic.universal_tors=[];return record.academic.universal_tors;}
function universalTorFor(record,courseId){var list=universalTorList(record),key=String(courseId||'');return list.filter(function(t){return String(t.course_id||'')===key;})[0]||null;}
function gradingCurriculumModules(item){
  if(!item)return [];
  if(item.modules&&item.modules.length)return item.modules;
  var blueprint=typeof COURSE_CURRICULUM_V3!=='undefined'?COURSE_CURRICULUM_V3[String(item.code||'').toUpperCase()]:null;
  return blueprint&&blueprint.modules?blueprint.modules:[];
}
/* Chapters are seeded from the approved curriculum so the assessor never retypes
   it. Weights are split evenly and points are issued to match each weight, which
   keeps a fresh assessment valid under the weight/points rule. Scores start
   unscored - the controller never invents a mark. */
function universalTorTemplate(record,item){
  var mods=gradingCurriculumModules(item),count=mods.length||1,base=Math.floor(100/count),rem=100-base*count,chapters=[],n=0;
  for(var i=0;i<count;i++){
    var weight=base+(i<rem?1:0),mod=mods[i]||{name:'Chapter '+(i+1),lessons:[]},
        lessons=(mod.lessons&&mod.lessons.length?mod.lessons:[mod.name||'Assessed outcome']),
        per=Math.floor(weight/lessons.length),left=weight-per*lessons.length,outcomes=[];
    for(var j=0;j<lessons.length;j++)outcomes.push({id:++n,text:String(lessons[j]||('Outcome '+(j+1))),max:per+(j<left?1:0),score:null});
    chapters.push({title:'Chapter '+(i+1)+': '+String(mod.name||'Assessed module'),subtotal_weight:weight+'%',macro:'',outcomes:outcomes});
  }
  return {
    course_id:String(item?item.id:''),
    metadata:{
      course_code:String(item?item.code||'':''),course_title:String(item?item.n||'':''),
      course_track:gradingTrackOf(item?item.c:''),assessment_date:'',
      trainer_assessor:String((record.trainer||{}).name||'')
    },
    macro_ratings:{skill_output:'',performance:'',knowledge:''},
    chapters:chapters,
    remarks_recommendations:'',
    overall_general_rating:null,
    overall_result:'',
    status:'in_assessment',
    finalized_at:'',finalized_by:'',
    hours_completed:0,
    history:[]
  };
}
function ensureUniversalTor(record,courseId){
  var existing=universalTorFor(record,courseId);if(existing)return existing;
  var item=typeof itemById==='function'?itemById(courseId):null,tor=universalTorTemplate(record,item||{id:courseId});
  universalTorList(record).push(tor);return tor;
}
function gradingWeightOf(chapter){var v=parseFloat(String((chapter||{}).subtotal_weight||'').replace('%',''));return isFinite(v)?v:0;}

/* ---- Computation ---------------------------------------------------------- */
function computeUniversalTor(tor){
  var out={chapters:[],weight_total:0,points_total:0,earned_total:0,scored:0,outcomes:0,
           overall:0,band:'',result:'',complete:false,warnings:[],blockers:[],macros:{}};
  if(!tor)return out;
  var track=(tor.metadata||{}).course_track||'foundation';
  (tor.chapters||[]).forEach(function(ch,ci){
    var weight=gradingWeightOf(ch),max=0,earned=0,scored=0,list=ch.outcomes||[];
    list.forEach(function(o){
      var m=Math.max(0,+o.max||0);max+=m;out.outcomes++;
      if(o.score===''||o.score===null||o.score===undefined||!isFinite(+o.score))return;
      /* A score outside its range can only arrive from an imported or hand-edited
         record. It is clamped for the arithmetic and reported, never accepted
         quietly as a perfect mark. */
      if(+o.score>m||+o.score<0)out.blockers.push('"'+(o.text||('Outcome '+(out.outcomes)))+'" holds an out-of-range score of '+(+o.score)+' against a maximum of '+m+'. Correct it before finalizing.');
      earned+=Math.max(0,Math.min(m,+o.score));scored++;out.scored++;
    });
    var pct=max>0?earned/max*100:0,row={index:ci,title:ch.title||('Chapter '+(ci+1)),weight:weight,max:max,earned:earned,
        pct:gradingRound2(pct),weighted:gradingRound2(pct*weight/100),scored:scored,count:list.length,
        mismatch:gradingRound2(max)!==gradingRound2(weight),macro:ch.macro||''};
    out.chapters.push(row);out.weight_total+=weight;out.points_total+=max;out.earned_total+=earned;
    if(row.mismatch)out.warnings.push(row.title+' carries '+gradingRound2(max)+' points against a declared weight of '+gradingRound2(weight)+'%.');
    if(!list.length)out.blockers.push(row.title+' has no assessed outcomes.');
  });
  out.weight_total=gradingRound2(out.weight_total);
  out.overall=gradingRound2(out.chapters.reduce(function(s,c){return s+c.weighted;},0));
  out.band=gradingBand(out.overall);
  out.result=gradingResultFor(track,out.overall);
  out.complete=out.outcomes>0&&out.scored===out.outcomes;
  if(!out.chapters.length)out.blockers.push('No chapters have been added to this assessment.');
  if(out.weight_total!==GRADING_RULES.weight_total)out.blockers.push('Chapter weights total '+out.weight_total+'% and must total '+GRADING_RULES.weight_total+'%.');
  if(!out.complete)out.blockers.push((out.outcomes-out.scored)+' outcome'+((out.outcomes-out.scored)===1?'':'s')+' still unscored.');
  /* Macro ratings follow the chapters assigned to each domain. With nothing
     assigned, all three follow the overall rating; nothing is typed by hand. */
  GRADING_RULES.macro_domains.forEach(function(d){
    var key=d[0],rows=out.chapters.filter(function(c){return c.macro===key;}),
        w=rows.reduce(function(s,c){return s+c.weight;},0),
        pct=w>0?rows.reduce(function(s,c){return s+c.weighted;},0)/w*100:out.overall;
    out.macros[key]={pct:gradingRound2(pct),band:gradingBand(pct),source:rows.length?'chapters':'overall',chapters:rows.length};
  });
  return out;
}
/* The stored assessment always mirrors the computed values, so exports, backups
   and printed documents can never drift from the controller. */
function syncUniversalTor(record,tor){
  var m=computeUniversalTor(tor);
  tor.overall_general_rating=m.complete?m.overall:null;
  tor.overall_result=m.complete?m.result:'';
  tor.macro_ratings={skill_output:m.macros.skill_output.band,performance:m.macros.performance.band,knowledge:m.macros.knowledge.band};
  if(record)gradingSyncTrack(record,tor,m);
  return m;
}
function gradingSyncTrack(record,tor,m){
  var tracks=(record.academic||{}).enrolled_tracks||[];
  tracks.forEach(function(t){
    if(String(t.course_id||'')!==String(tor.course_id||''))return;
    t.hours_completed=Math.max(0,+tor.hours_completed||0);
    t.grade_status=tor.status==='finalized'?'finalized':'in_assessment';
    t.grade=tor.status==='finalized'&&tor.overall_general_rating!=null?gradingRound2(tor.overall_general_rating).toFixed(2):'';
    t.result=tor.status==='finalized'?tor.overall_result:'';
    t.eval_date=tor.status==='finalized'?((tor.metadata||{}).assessment_date||t.eval_date||null):t.eval_date||null;
    if((tor.metadata||{}).trainer_assessor)t.instructor=tor.metadata.trainer_assessor;
  });
  return m;
}

/* ---- Completed-hours eligibility ------------------------------------------ */
function gradingHoursEligibility(track,tor){
  var scheduled=Math.max(0,+(track||{}).hours||0),
      completed=Math.max(0,+((tor&&tor.hours_completed)!=null?tor.hours_completed:(track||{}).hours_completed)||0),
      required=gradingRound2(scheduled*GRADING_RULES.hours_eligibility_pct/100),
      pct=scheduled>0?gradingRound2(completed/scheduled*100):0;
  return {scheduled:scheduled,completed:gradingRound2(completed),required:required,pct:pct,
          eligible:scheduled>0?completed+1e-9>=required:false,
          shortfall:gradingRound2(Math.max(0,required-completed))};
}
function gradingTrackOfRecord(record,courseId){return ((record.academic||{}).enrolled_tracks||[]).filter(function(t){return String(t.course_id||'')===String(courseId||'');})[0]||null;}

/* ---- Finalization --------------------------------------------------------- */
function gradingFinalizeBlockers(record,tor){
  var m=computeUniversalTor(tor),list=m.blockers.slice(),
      el=gradingHoursEligibility(gradingTrackOfRecord(record,tor.course_id),tor);
  if(!(tor.metadata||{}).assessment_date)list.push('Record the assessment date.');
  if(!String((tor.metadata||{}).trainer_assessor||'').trim())list.push('Record the trainer or assessor who conducted the assessment.');
  if(!el.scheduled)list.push('This course has no scheduled training hours on the ledger.');
  else if(!el.eligible)list.push('Completed hours are '+el.completed+' of '+el.scheduled+'. At least '+el.required+' hours ('+GRADING_RULES.hours_eligibility_pct+'%) are required before finalization.');
  return {metrics:m,eligibility:el,blockers:list};
}
function finalizeUniversalTor(record,courseId,staff){
  var tor=universalTorFor(record,courseId);if(!tor)return {ok:false,blockers:['No assessment has been started for this course.']};
  var g=gradingFinalizeBlockers(record,tor);
  if(g.blockers.length)return {ok:false,blockers:g.blockers,metrics:g.metrics};
  tor.status='finalized';tor.finalized_at=new Date().toISOString();tor.finalized_by=staff||'Administrator';
  syncUniversalTor(record,tor);
  tor.history.push({at:tor.finalized_at,by:tor.finalized_by,action:'Finalized at '+gradingRound2(tor.overall_general_rating).toFixed(2)+'% \u00b7 '+tor.overall_result,rules:GRADING_CONTROLLER_VERSION});
  gradingRecalculateRecord(record);
  return {ok:true,metrics:computeUniversalTor(tor),tor:tor};
}
function reopenUniversalTor(record,courseId,staff,reason){
  var tor=universalTorFor(record,courseId);if(!tor||tor.status!=='finalized')return false;
  tor.status='in_assessment';
  tor.history.push({at:new Date().toISOString(),by:staff||'Administrator',action:'Reopened for correction'+(reason?' \u00b7 '+reason:''),rules:GRADING_CONTROLLER_VERSION});
  syncUniversalTor(record,tor);gradingRecalculateRecord(record);return true;
}

/* ---- Record level --------------------------------------------------------- */
/* General Weighted Average: finalized course ratings weighted by training hours.
   No GPA figure is produced; the school records a percentage average. */
function gradingRecordSummary(record){
  var tracks=((record.academic||{}).enrolled_tracks||[]),rows=[],hoursTotal=0,hoursDone=0,weighted=0,hoursGraded=0,finalized=0,failing=0;
  tracks.forEach(function(t){
    var tor=universalTorFor(record,t.course_id),m=tor?computeUniversalTor(tor):null,
        el=gradingHoursEligibility(t,tor),hrs=Math.max(0,+t.hours||0);
    hoursTotal+=hrs;hoursDone+=el.completed;
    if(tor&&tor.status==='finalized'&&tor.overall_general_rating!=null){
      finalized++;hoursGraded+=hrs||1;weighted+=(+tor.overall_general_rating)*(hrs||1);
      if(+tor.overall_general_rating<GRADING_RULES.pass_mark)failing++;
    }
    rows.push({track:t,tor:tor,metrics:m,eligibility:el});
  });
  var gwa=hoursGraded>0?gradingRound2(weighted/hoursGraded):null;
  return {rows:rows,total:tracks.length,finalized:finalized,failing:failing,
          hours_scheduled:gradingRound2(hoursTotal),hours_completed:gradingRound2(hoursDone),
          hours_pct:hoursTotal>0?gradingRound2(hoursDone/hoursTotal*100):0,
          gwa:gwa,gwa_band:gwa==null?'':gradingBand(gwa),
          complete:tracks.length>0&&finalized===tracks.length,
          status:!tracks.length?'no_tracks':finalized===0?'not_started':finalized<tracks.length?'partial':'complete'};
}
function gradingRecalculateRecord(record){
  if(!record||!record.academic)return null;
  universalTorList(record).forEach(function(tor){var m=computeUniversalTor(tor);
    tor.overall_general_rating=m.complete?m.overall:(tor.status==='finalized'?tor.overall_general_rating:null);
    tor.overall_result=m.complete?m.result:(tor.status==='finalized'?tor.overall_result:'');
    tor.macro_ratings={skill_output:m.macros.skill_output.band,performance:m.macros.performance.band,knowledge:m.macros.knowledge.band};
    gradingSyncTrack(record,tor,m);});
  var s=gradingRecordSummary(record);
  record.academic.grading_controller_status='active_'+GRADING_CONTROLLER_VERSION;
  record.academic.grading_rules_version=GRADING_CONTROLLER_VERSION;
  record.academic.gwa_computed=s.gwa;
  record.academic.gwa_status=s.status;
  record.academic.gpa_status='not_applicable_gwa_in_use';
  record.academic.total_hours_completed=s.hours_completed;
  record.academic.total_hours_scheduled=s.hours_scheduled;
  record.academic.academic_standing=s.complete?(s.failing?'With deficiency':'Cleared'):'In progress';
  return s;
}
