import * as THREE from './vendor/three.module.js';
// Media is loaded on approach. Only one exhibit plays at a time.
const previews=[
 {id:1,title:'かんじモンRPG',src:'assets/kanjimon-preview.mp4',width:1.95,height:3.32},
 {id:3,title:'性格で変わる物語',src:'assets/story-preview.mp4',width:1.8675,height:3.32},
 {id:4,title:'電車を作ろう',src:'assets/train-preview.mp4',width:2.3,height:1.29375},
 {id:5,title:'ふわポコ · ピアノ',src:'assets/pets-preview.mp4',width:2.3,height:1.29375},
 {id:6,title:'カード工場',src:'assets/cards-preview.mp4',width:1.8675,height:3.32},
 {id:7,title:'科学博物館',src:'assets/rika-preview.mp4',width:1.8675,height:3.32}
];
export function createFocusedPreview({targets,wake,allowed}){
 const records=new Map(previews.filter(p=>targets[p.id]).map(p=>[p.id,{...p,blocked:false,attempts:0,media:null}]));
 const ray=new THREE.Raycaster(),center=new THREE.Vector2(0,0),badge=document.getElementById('preview-badge');
 let attention=-1,since=0,active=null,pending=false,playing=false,epoch=0,maxPlaying=0,videoFrame=0,frameTimer=0,loadTimer=0,disposed=false;
 function createMedia(record){
  if(record.media)return record.media;
  const video=document.createElement('video');video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.preload='none';video.setAttribute('aria-hidden','true');video.hidden=true;document.body.append(video);
  const texture=new THREE.VideoTexture(video);texture.colorSpace=THREE.SRGBColorSpace;
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(record.width,record.height),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));screen.position.set(0,1.85,-.18);screen.visible=false;targets[record.id].parent.add(screen);
  let backing=null;if(record.id!==1){backing=new THREE.Mesh(targets[record.id].geometry.clone(),new THREE.MeshBasicMaterial({color:0x07111e}));backing.position.set(0,0,-.19);backing.visible=false;targets[record.id].parent.add(backing)}
  record.media={video,texture,screen,backing};video.addEventListener('error',()=>{record.blocked=true;if(active===record)stop();wake()});video.src=record.src;return record.media;
 }
 function scheduleFrame(){if(!playing||!active||disposed)return;const video=active.media.video;const next=()=>{videoFrame=0;frameTimer=0;if(playing&&allowed()&&!disposed){wake();scheduleFrame()}};if(video.requestVideoFrameCallback)videoFrame=video.requestVideoFrameCallback(next);else frameTimer=setTimeout(next,42)}
 function stop(){
  if(videoFrame&&active?.media?.video.cancelVideoFrameCallback)active.media.video.cancelVideoFrameCallback(videoFrame);
  videoFrame=0;clearTimeout(frameTimer);clearTimeout(loadTimer);frameTimer=loadTimer=0;epoch++;pending=false;playing=false;
  if(active?.media){const m=active.media;m.video.pause();m.screen.visible=false;if(m.backing)m.backing.visible=false}
  active=null;attention=-1;since=0;document.body.classList.remove('preview-focused');badge.textContent='';
 }
 function eligible(camera){ray.setFromCamera(center,camera);const hit=ray.intersectObjects(targets)[0];if(!hit||hit.distance>8)return -1;const p=new THREE.Vector3();hit.object.getWorldPosition(p);const n=new THREE.Vector3(0,0,1).transformDirection(hit.object.matrixWorld);return camera.position.clone().sub(p).dot(n)>0?hit.object.userData.id:-1}
 function tick(camera){
  if(disposed)return false;
  const id=allowed()?eligible(camera):-1,record=records.get(id);
  if(!record||record.blocked){if(active||attention!==-1)stop();return false}
  if(attention!==id){stop();attention=id;since=performance.now()}
  document.body.classList.add('preview-focused');badge.textContent=record.title+(playing?' · 無音プレビュー · タップで遊ぶ':' · タップで遊ぶ');
  if(!playing&&!pending&&performance.now()-since>=300){
   const m=createMedia(record);active=record;pending=true;const token=++epoch;record.attempts++;
   loadTimer=setTimeout(()=>{if(token!==epoch)return;record.blocked=true;stop();wake()},8000);
   m.video.play().then(()=>{if(token!==epoch||disposed){if(active!==record||disposed)m.video.pause();return}if(!allowed()){stop();wake();return}clearTimeout(loadTimer);loadTimer=0;pending=false;playing=true;m.screen.visible=true;if(m.backing)m.backing.visible=true;maxPlaying=Math.max(maxPlaying,[...records.values()].filter(r=>r.media&&!r.media.video.paused).length);scheduleFrame();wake()}).catch(()=>{if(token!==epoch)return;record.blocked=true;stop();wake()});
  }
  return !playing&&!pending;
 }
 return {tick,stop,dispose(){disposed=true;stop();for(const r of records.values())if(r.media){const m=r.media;m.video.removeAttribute('src');m.video.load();m.video.remove();m.screen.removeFromParent();m.screen.geometry.dispose();m.screen.material.dispose();if(m.backing){m.backing.removeFromParent();m.backing.geometry.dispose();m.backing.material.dispose()}m.texture.dispose()}},get stats(){const all=[...records.values()],m=active?.media;return{attention,activeId:active?.id??-1,loaded:all.some(r=>r.media),pending,playing:all.filter(r=>r.media&&!r.media.video.paused).length,maxPlaying,blocked:all.some(r=>r.blocked),attempts:all.reduce((n,r)=>n+r.attempts,0),time:m?.video.currentTime??0,screenVisible:!!m?.screen.visible,muted:all.every(r=>!r.media||r.media.video.muted),loop:true,playsInline:true,previews:all.map(r=>({id:r.id,loaded:!!r.media,blocked:r.blocked,attempts:r.attempts,time:r.media?.video.currentTime??0}))}}};
}
