import {optics,blurDiameter} from './optics.js';
import {exposureStops,motionPixels} from './exposure.js';
export const lessons=[
  {
    "id": "aperture",
    "level": "Beginner",
    "title": "Aperture and depth of field",
    "body": "An f-number is focal length divided by entrance-pupil diameter. A smaller f-number generally gives shallower depth of field at fixed focal length and focus distance. Stopping down reduces geometric defocus but can increase diffraction.",
    "question": "At fixed focal length and focus distance, which setting usually gives the shallowest depth of field?",
    "options": [
      "f/2",
      "f/8",
      "f/16"
    ],
    "answer": 0,
    "explanation": "f/2 has the largest entrance pupil of these options.",
    "demo": {
      "preset": "portrait",
      "focal": 85,
      "aperture": 2,
      "distance": 3,
      "subject": 3,
      "background": 18,
      "shutter": 250,
      "iso": 100,
      "sceneEV": 10
    }
  },
  {
    "id": "exposure",
    "level": "Beginner",
    "title": "The exposure triangle",
    "body": "Aperture and shutter duration control the light collected, while ISO changes the nominal output gain. Doubling shutter duration at fixed aperture and ISO adds one stop. High ISO does not collect more photons.",
    "question": "Which change adds one stop of captured light at fixed aperture?",
    "options": [
      "ISO 100 to 200",
      "1/250 s to 1/125 s",
      "f/4 to f/5.6"
    ],
    "answer": 1,
    "explanation": "Doubling the shutter duration doubles the light collected in the ideal model.",
    "demo": {
      "preset": "street",
      "focal": 35,
      "aperture": 4,
      "distance": 6,
      "subject": 6,
      "background": 35,
      "shutter": 250,
      "iso": 100,
      "sceneEV": 12
    }
  },
  {
    "id": "motion",
    "level": "Beginner",
    "title": "Freeze or reveal motion",
    "body": "A moving subject travels during the exposure. Shorter shutter durations reduce the resulting image displacement. Focal length, subject speed, distance and sensor width affect the visible smear.",
    "question": "Which shutter speed best freezes the same moving subject?",
    "options": [
      "1/30 s",
      "1/125 s",
      "1/1000 s"
    ],
    "answer": 2,
    "explanation": "1/1000 s integrates motion for the shortest interval.",
    "demo": {
      "preset": "street",
      "focal": 50,
      "aperture": 4,
      "distance": 5,
      "subject": 5,
      "background": 25,
      "shutter": 125,
      "iso": 400,
      "sceneEV": 12,
      "speed": 4
    }
  },
  {
    "id": "sensor",
    "level": "Intermediate",
    "title": "Sensor size and field of view",
    "body": "At the same focal length a narrower sensor captures a narrower horizontal angle. Equivalent focal length describes framing, not a change in the lens itself. Perspective depends on camera position.",
    "question": "A 35 mm lens on a nominal 1.5× crop sensor gives approximately which full-frame-equivalent diagonal field of view?",
    "options": [
      "23 mm",
      "52.5 mm",
      "70 mm"
    ],
    "answer": 1,
    "explanation": "Multiply physical focal length by the diagonal crop factor: 35 × 1.5 = 52.5 mm.",
    "demo": {
      "preset": "street",
      "sensor": "aps",
      "focal": 35,
      "aperture": 4,
      "distance": 6,
      "subject": 6,
      "background": 35,
      "shutter": 250,
      "iso": 400,
      "sceneEV": 12
    }
  },
  {
    "id": "hyperfocal",
    "level": "Intermediate",
    "title": "Hyperfocal distance",
    "body": "The hyperfocal distance depends on focal length, aperture and the chosen acceptable circle of confusion. Focusing at that distance extends the calculated far limit to infinity; it does not make everything perfectly sharp.",
    "question": "What happens at the hyperfocal focus distance in this thin-lens model?",
    "options": [
      "Far acceptable-focus limit is infinity",
      "Every object is perfectly sharp",
      "Near limit is at the camera"
    ],
    "answer": 0,
    "explanation": "Infinity lies at the acceptable blur threshold, not at zero blur.",
    "demo": {
      "preset": "landscape",
      "focal": 24,
      "aperture": 8,
      "distance": 2.5,
      "subject": 12,
      "background": 100,
      "shutter": 125,
      "iso": 100,
      "sceneEV": 13
    }
  },
  {
    "id": "macro",
    "level": "Advanced",
    "title": "Macro and diffraction",
    "body": "At 1:1 magnification an ideal symmetric lens at f/8 has effective f/16. Close focus reduces the object-space depth of field. Multiple overlapping focus planes may be needed, and diffraction grows as the effective f-number rises.",
    "question": "For a symmetric ideal lens at 1:1, what is the effective aperture at nominal f/8?",
    "options": [
      "f/4",
      "f/8",
      "f/16"
    ],
    "answer": 2,
    "explanation": "N_eff = N(1+m) = 8(1+1) = 16. Real lenses can differ because of pupil magnification.",
    "target": "macro"
  },
  {
    "id": "cinema",
    "level": "Advanced",
    "title": "Cinematic shutter angle",
    "body": "Shutter angle specifies exposure time as a fraction of each frame interval. At 180° the exposure lasts half the frame period. A rack focus changes which depth appears sharp during a shot.",
    "question": "What shutter duration corresponds to 24 fps and a 180° shutter angle?",
    "options": [
      "1/24 s",
      "1/48 s",
      "1/96 s"
    ],
    "answer": 1,
    "explanation": "180/(360 × 24) = 1/48 second.",
    "target": "cinemaPanel"
  }
];
export const challenges=[
  {
    "id": "portrait",
    "level": "Beginner",
    "title": "Isolate the portrait",
    "task": "Keep the subject within the acceptable focus range, make depth of field no more than 0.30 m, and make background blur at least 0.60 mm.",
    "hint": "Open the aperture and focus on the subject at 3 m. A longer lens can help, but the focal length is fixed for this exercise.",
    "fixed": {
      "preset": "portrait",
      "sensor": "full",
      "focal": 85,
      "subject": 3,
      "background": 18,
      "speed": 0,
      "sceneEV": 10
    },
    "start": {
      "aperture": 8,
      "distance": 3,
      "shutter": 250,
      "iso": 100
    },
    "goals": [
      {
        "key": "subjectSharp",
        "op": "eq",
        "target": true,
        "label": "Subject in focus",
        "unit": ""
      },
      {
        "key": "dof",
        "op": "max",
        "target": 0.3,
        "label": "Depth of field",
        "unit": "m"
      },
      {
        "key": "backgroundBlur",
        "op": "min",
        "target": 0.6,
        "label": "Background blur",
        "unit": "mm"
      }
    ]
  },
  {
    "id": "expose",
    "level": "Beginner",
    "title": "Balance the exposure",
    "task": "Get the exposure within ±0.25 EV at ISO 100 or 200, with a shutter at least as fast as 1/125 s.",
    "hint": "Use aperture and shutter speed to balance the meter. Do not use preview bias.",
    "fixed": {
      "preset": "street",
      "sensor": "full",
      "focal": 35,
      "subject": 6,
      "background": 35,
      "speed": 0,
      "sceneEV": 12
    },
    "start": {
      "aperture": 8,
      "distance": 6,
      "shutter": 1000,
      "iso": 100
    },
    "goals": [
      {
        "key": "absoluteEV",
        "op": "max",
        "target": 0.25,
        "label": "Absolute exposure error",
        "unit": "EV"
      },
      {
        "key": "iso",
        "op": "max",
        "target": 200,
        "label": "ISO",
        "unit": ""
      },
      {
        "key": "shutter",
        "op": "min",
        "target": 125,
        "label": "Shutter denominator",
        "unit": "s⁻¹"
      }
    ]
  },
  {
    "id": "freeze",
    "level": "Intermediate",
    "title": "Freeze an athlete",
    "task": "Reduce nominal motion smear to 1.5 px or less, keep exposure error within 0.5 EV and keep the subject in focus.",
    "hint": "Use a fast shutter, then compensate with aperture or ISO.",
    "fixed": {
      "preset": "street",
      "sensor": "full",
      "focal": 50,
      "subject": 5,
      "background": 25,
      "speed": 4,
      "sceneEV": 12
    },
    "start": {
      "aperture": 5.6,
      "distance": 5,
      "shutter": 125,
      "iso": 100
    },
    "goals": [
      {
        "key": "motion",
        "op": "max",
        "target": 1.5,
        "label": "Motion smear",
        "unit": "px"
      },
      {
        "key": "absoluteEV",
        "op": "max",
        "target": 0.5,
        "label": "Absolute exposure error",
        "unit": "EV"
      },
      {
        "key": "subjectSharp",
        "op": "eq",
        "target": true,
        "label": "Subject in focus",
        "unit": ""
      }
    ]
  },
  {
    "id": "landscape",
    "level": "Intermediate",
    "title": "Landscape depth",
    "task": "Make the near acceptable-focus limit 1.5 m or closer, and the far limit infinity. Keep aperture no smaller than f/16.",
    "hint": "Try a wide-angle lens focused close to its hyperfocal distance. The lens is fixed at 24 mm.",
    "fixed": {
      "preset": "landscape",
      "sensor": "full",
      "focal": 24,
      "subject": 12,
      "background": 100,
      "speed": 0,
      "sceneEV": 13
    },
    "start": {
      "aperture": 4,
      "distance": 12,
      "shutter": 125,
      "iso": 100
    },
    "goals": [
      {
        "key": "near",
        "op": "max",
        "target": 1.5,
        "label": "Near focus limit",
        "unit": "m"
      },
      {
        "key": "infinity",
        "op": "eq",
        "target": true,
        "label": "Far limit at infinity",
        "unit": ""
      },
      {
        "key": "aperture",
        "op": "max",
        "target": 16,
        "label": "f-number",
        "unit": ""
      }
    ]
  },
  {
    "id": "pan",
    "level": "Advanced",
    "title": "Creative motion trail",
    "task": "Create at least 8 px of nominal motion smear, keep exposure within ±0.5 EV and retain geometric subject focus.",
    "hint": "Use a slow shutter and smaller aperture. Motion smear and geometric defocus are different effects.",
    "fixed": {
      "preset": "street",
      "sensor": "full",
      "focal": 50,
      "subject": 5,
      "background": 25,
      "speed": 4,
      "sceneEV": 10
    },
    "start": {
      "aperture": 4,
      "distance": 5,
      "shutter": 1000,
      "iso": 100
    },
    "goals": [
      {
        "key": "motion",
        "op": "min",
        "target": 8,
        "label": "Motion smear",
        "unit": "px"
      },
      {
        "key": "absoluteEV",
        "op": "max",
        "target": 0.5,
        "label": "Absolute exposure error",
        "unit": "EV"
      },
      {
        "key": "subjectSharp",
        "op": "eq",
        "target": true,
        "label": "Subject in geometric focus",
        "unit": ""
      }
    ]
  },
  {
    "id": "night",
    "level": "Advanced",
    "title": "Low-light compromise",
    "task": "Expose within ±0.5 EV with ISO no higher than 1600 and shutter at least 1/60 s. Keep the subject in focus.",
    "hint": "A wide aperture is useful at night. Keep the scene brightness and preview bias fixed.",
    "fixed": {
      "preset": "night",
      "sensor": "full",
      "focal": 50,
      "subject": 4,
      "background": 25,
      "speed": 0,
      "sceneEV": 4
    },
    "start": {
      "aperture": 8,
      "distance": 4,
      "shutter": 250,
      "iso": 100
    },
    "goals": [
      {
        "key": "absoluteEV",
        "op": "max",
        "target": 0.5,
        "label": "Absolute exposure error",
        "unit": "EV"
      },
      {
        "key": "iso",
        "op": "max",
        "target": 1600,
        "label": "ISO",
        "unit": ""
      },
      {
        "key": "shutter",
        "op": "min",
        "target": 60,
        "label": "Shutter denominator",
        "unit": "s⁻¹"
      },
      {
        "key": "subjectSharp",
        "op": "eq",
        "target": true,
        "label": "Subject in focus",
        "unit": ""
      }
    ]
  }
];
const locked={"compensation":0,"cameraX":0,"cameraHeight":1.35,"yaw":0,"squeeze":1,"cinemaAspect":0,"distortion":0,"vignette":0,"chromatic":0,"blades":0,"diffraction":0};
export function challengeStart(challenge){return {...challenge.fixed,...locked,...challenge.start}}

export function gradeChallenge(challenge,state,metrics){
 const expected={...challenge.fixed,...locked};
 const changes=Object.keys(expected).filter(k=>state[k]!==expected[k]);
 const rows=challenge.goals.map(g=>{
  const value=metrics[g.key],valid=typeof g.target==="boolean"?typeof value==="boolean":typeof value==="number"&&!Number.isNaN(value);
  const pass=valid&&(g.op==="eq"?value===g.target:g.op==="max"?value<=g.target+1e-10:value>=g.target-1e-10);
  return {...g,value,pass};
 });
 const score=changes.length?0:Math.round(100*rows.filter(r=>r.pass).length/rows.length);
 return {score,passed:changes.length===0&&rows.every(r=>r.pass),changes,rows};
}

export function normalizeProgress(value){
 const src=value&&typeof value==="object"&&!Array.isArray(value)?value:{};
 const quizzes={},scores={};
 for(const l of lessons)if(src.quizzes&&Object.hasOwn(src.quizzes,l.id)&&src.quizzes[l.id]===true)quizzes[l.id]=true;
 for(const c of challenges)if(src.scores&&Object.hasOwn(src.scores,c.id)&&Number.isInteger(src.scores[c.id])&&src.scores[c.id]>=0&&src.scores[c.id]<=100)scores[c.id]=src.scores[c.id];
 return {version:1,quizzes,scores};
}

export function recordQuiz(progress,id,choice){
 const l=lessons.find(x=>x.id===id);if(!l||!Number.isInteger(choice)||choice<0||choice>=l.options.length)throw new RangeError("Invalid quiz answer");
 const next=normalizeProgress(progress),correct=choice===l.answer;
 if(correct)next.quizzes[id]=true;
 return {progress:next,correct,explanation:l.explanation};
}

export function recordChallenge(progress,id,score){
 if(!challenges.some(c=>c.id===id)||!Number.isInteger(score)||score<0||score>100)throw new RangeError("Invalid challenge score");
 const next=normalizeProgress(progress);next.scores[id]=Math.max(next.scores[id]??0,score);return next;
}

export function achievements(progress){
 const p=normalizeProgress(progress),quiz=Object.keys(p.quizzes).length,passed=Object.values(p.scores).filter(x=>x===100).length;
 const awards=[];
 if(quiz>=1)awards.push("First lesson");
 if(passed>=1)awards.push("First successful shot");
 for(const level of ["Beginner","Intermediate","Advanced"])if(lessons.filter(l=>l.level===level).every(l=>p.quizzes[l.id])&&challenges.filter(c=>c.level===level).every(c=>p.scores[c.id]===100))awards.push(level+" graduate");
 if(quiz===lessons.length&&passed===challenges.length)awards.push("FramePhysics graduate");
 return {quiz,passed,awards,percent:Math.round((quiz+passed)*100/(lessons.length+challenges.length))};
}

export function academyMetrics(state,sensor){
 const o=optics({...state,...sensor});
 return {subjectSharp:state.subject>=o.near&&state.subject<=o.far,dof:o.dof,near:o.near,infinity:o.far===Infinity,backgroundBlur:blurDiameter(state.focal,state.aperture,state.distance,state.background),absoluteEV:Math.abs(exposureStops(state.aperture,1/state.shutter,state.iso,state.sceneEV,state.compensation)),motion:motionPixels(state.focal,sensor.sensorWidth,state.subject,state.speed,1/state.shutter,720),iso:state.iso,shutter:state.shutter,aperture:state.aperture};
}
