// Dedicated classic worker. Only local GETs are allowed, including for the SDK.
const read=self.fetch.bind(self)
self.fetch=async (input,init)=>{
 const r=new Request(input,init)
 if(new URL(r.url).origin!==location.origin||r.method!=='GET')throw Error('Local inference only')
 return read(r)
}
importScripts('./vision_bundle.js')
let task
self.onmessage=async({data:{backend,bitmap,stamp}})=>{
 try{
  if(backend){
   const files=await Vision.FilesetResolver.forVisionTasks(new URL('.',location.href).href.slice(0,-1))
   task=await Vision.HandLandmarker.createFromOptions(files,{
    canvas:new OffscreenCanvas(1,1),baseOptions:{delegate:backend,modelAssetPath:new URL('./hand_landmarker.task',location.href).href},
    runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.54,minHandPresenceConfidence:.54,minTrackingConfidence:.55
   })
   postMessage({ready:true,backend})
  }else if(bitmap){
   const start=performance.now()
   const {landmarks,worldLandmarks,handedness}=task.detectForVideo(bitmap,stamp)
   postMessage({stamp,landmarks,worldLandmarks,handedness,ms:performance.now()-start})
  }else{task?.close();close()}
 }catch(e){postMessage({error:String(e)})}
 finally{bitmap?.close()}
}
