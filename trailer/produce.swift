import Foundation
import AVFoundation
import AppKit
import CoreVideo

let rate = 44100, duration = 120, fps = 24
func makeScore(_ path: String) throws {
 let count=rate*duration
 var left=[Float](repeating:0,count:count), right=left
 var seed:UInt32=7347291
 func noise()->Double {seed=1664525 &* seed &+ 1013904223;return Double(seed)/Double(UInt32.max)*2-1}
 func note(_ midi:Int,_ start:Double,_ len:Double,_ amp:Double,_ voice:Int,_ pan:Double=0){
  let f=440*pow(2,Double(midi-69)/12), first=Int(start*Double(rate)), n=Int(len*Double(rate))
  if first<0 || first>=count{return}
  for j in 0..<min(n,count-first){let t=Double(j)/Double(rate), end=Double(n-j)/Double(rate), phase=2*Double.pi*f*t
   var v:Double=0
   if voice==0 {v=(sin(phase)+0.32*sin(phase*2)+0.13*sin(phase*3))*exp(-t*4.4)*min(1,t*130)*min(1,end*15)}
   else if voice==1 {v=(sin(phase)+0.24*sin(phase*2.002)+0.11*sin(phase*3.001))*min(1,t*2)*min(1,end*1.8)*0.6}
   else if voice==2 {v=(sin(phase)+0.16*sin(phase*4))*exp(-t*3.2)*min(1,t*170)*min(1,end*20)}
   else {v=(sin(phase)+0.15*sin(phase*2))*min(1,t*40)*min(1,end*12)}
   left[first+j]+=Float(v*amp*sqrt((1-pan)/2));right[first+j]+=Float(v*amp*sqrt((1+pan)/2))
  }
 }
 let beat=0.625,bar=2.5
 let chords=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]]
 let melody=[74,78,81,78,76,74,71,74,78,81,83,81,78,76,74,69]
 for b in 0..<48 {
  let time=Double(b)*bar, chord=chords[b%4], energy=time<15 ? 0.65:time<35 ? 0.82:time<75 ? 1.0:time<92 ? 1.12:time<108 ? 0.8:0.95
  for (i,n) in chord.enumerated(){note(n,time,3.0,0.065*energy,1,Double(i-2)*0.25)}
  note(chord[0]-12,time,1.7,0.12*energy,3,-0.1)
  note(chord[0]-12,time+1.25,0.95,0.08*energy,3,0.1)
  for j in 0..<8 {let pitch=chord[[0,2,1,3,2,1,3,2][j]]+12;note(pitch,time+Double(j)*beat/2,1.2,0.09*energy,0,j%2==0 ? -0.4:0.4)}
  if b%4 != 3 || b>=28 {
   for j in 0..<4 {let idx=(b%4)*4+j;note(melody[idx]+(b>=30 && b<36 ? 12:0),time+Double(j)*beat,0.9,j==0 ? 0.18*energy:0.13*energy,2,0.05)}
  }
  if time>=15 && time<116 {
   for j in 0..<4 {
    let first=Int((time+Double(j)*beat)*Double(rate))
    for k in 0..<Int(0.22*Double(rate)) {if first+k>=count{break};let t=Double(k)/Double(rate),v=sin(2*Double.pi*(64*t+2*(1-exp(-t*24))))*exp(-t*20)*0.16*energy;left[first+k]+=Float(v);right[first+k]+=Float(v)}
    let shake=first+Int(beat*0.5*Double(rate))
    for k in 0..<Int(0.085*Double(rate)){if shake+k>=count{break};let t=Double(k)/Double(rate),v=noise()*exp(-t*48)*0.026*energy;left[shake+k]+=Float(v*0.7);right[shake+k]+=Float(v)}
   }
  }
 }
 // A resolving final D-major chord and bell figure.
 for n in [50,57,62,66,74]{note(n,116,4,0.11,1)}
 for (j,n) in [74,78,81,86].enumerated(){note(n,116+Double(j)*0.32,2.5,0.11,2)}
 // Subtle original surf and engine Foley under the score.
 var surf=0.0
 for i in 0..<count {let t=Double(i)/Double(rate);surf=surf*0.97+noise()*0.03;var sound=0.0
  if t<15 || (t>=54 && t<61) || (t>=100 && t<108) || t>=116 {sound+=surf*0.16*(0.6+0.4*sin(t*0.7))}
  if t>=35 && t<61 {sound+=(sin(t*2*Double.pi*67)+0.3*sin(t*2*Double.pi*134))*0.012*(1+0.3*sin(t*9))}
  if t>=61 && t<68 {sound+=sin(t*2*Double.pi*78)*(0.5+0.5*sin(t*2*Double.pi*13))*0.025}
  left[i]+=Float(sound);right[i]+=Float(sound)
 }
 let dryL=left,dryR=right
 for (delay,level) in [(0.13,0.10),(0.29,0.075),(0.47,0.05),(0.73,0.035)] {let shift=Int(delay*Double(rate));for i in shift..<count {left[i]+=dryR[i-shift]*Float(level);right[i]+=dryL[i-shift]*Float(level)}}
 var peak:Float=0
 for i in 0..<count {let t=Double(i)/Double(rate),fade=min(1,min(t/1.2,(120-t)/2));left[i]*=Float(fade);right[i]*=Float(fade);peak=max(peak,max(abs(left[i]),abs(right[i])))}
 let format=AVAudioFormat(commonFormat:.pcmFormatInt16,sampleRate:Double(rate),channels:2,interleaved:true)!
 let file=try AVAudioFile(forWriting:URL(fileURLWithPath:path),settings:format.settings,commonFormat:.pcmFormatInt16,interleaved:true)
 let buffer=AVAudioPCMBuffer(pcmFormat:format,frameCapacity:AVAudioFrameCount(count))!;buffer.frameLength=AVAudioFrameCount(count)
 let samples=buffer.int16ChannelData![0],gain:Float=0.84/max(peak,0.01)
 for i in 0..<count {samples[i*2]=Int16(max(-32767,min(32767,left[i]*gain*32767)));samples[i*2+1]=Int16(max(-32767,min(32767,right[i]*gain*32767)))}
 try file.write(from:buffer);print("SCORE 120s stereo, peak \(peak), original composition")
}
func encode(_ folder:String,_ output:String,_ audio:String) throws {
 let outputURL=URL(fileURLWithPath:output), silent=outputURL.deletingLastPathComponent().appendingPathComponent("silent-trailer.mp4")
 try? FileManager.default.removeItem(at:silent)
 let writer=try AVAssetWriter(outputURL:silent,fileType:.mp4)
 let input=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:1920,AVVideoHeightKey:1080,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:5_000_000,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoMaxKeyFrameIntervalKey:48]])
 input.expectsMediaDataInRealTime=false
 let adapter=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:input,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32ARGB,kCVPixelBufferWidthKey as String:1920,kCVPixelBufferHeightKey as String:1080,kCVPixelBufferCGImageCompatibilityKey as String:true,kCVPixelBufferCGBitmapContextCompatibilityKey as String:true])
 writer.add(input);writer.startWriting();writer.startSession(atSourceTime:.zero)
 for i in 0..<(fps*duration){
  while !input.isReadyForMoreMediaData {if writer.status == .failed {throw writer.error!};Thread.sleep(forTimeInterval:0.002)}
  try autoreleasepool {
   let url=URL(fileURLWithPath:folder).appendingPathComponent(String(format:"%05d.jpg",i))
   guard let source=CGImageSourceCreateWithURL(url as CFURL,nil),let image=CGImageSourceCreateImageAtIndex(source,0,nil) else {throw NSError(domain:"Missing frame \(i)",code:1)}
   var pixel:CVPixelBuffer?;CVPixelBufferPoolCreatePixelBuffer(nil,adapter.pixelBufferPool!,&pixel);let buf=pixel!;CVPixelBufferLockBaseAddress(buf,[])
   let context=CGContext(data:CVPixelBufferGetBaseAddress(buf),width:1920,height:1080,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(buf),space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.noneSkipFirst.rawValue)!
   context.draw(image,in:CGRect(x:0,y:0,width:1920,height:1080));CVPixelBufferUnlockBaseAddress(buf,[])
   if !adapter.append(buf,withPresentationTime:CMTime(value:Int64(i),timescale:Int32(fps))){throw writer.error ?? NSError(domain:"Append",code:2)}
  }
  if i%240==0 {print("ENCODE",i);fflush(stdout)}
 }
 input.markAsFinished();let done=DispatchSemaphore(value:0);writer.finishWriting{done.signal()};done.wait();if writer.status != .completed {throw writer.error!}
 let compressed=outputURL.deletingLastPathComponent().appendingPathComponent("pebble-cove-score.m4a")
 do {
  let source=try AVAudioFile(forReading:URL(fileURLWithPath:audio))
  let target=try AVAudioFile(forWriting:compressed,settings:[AVFormatIDKey:kAudioFormatMPEG4AAC,AVSampleRateKey:44100,AVNumberOfChannelsKey:2,AVEncoderBitRateKey:192000])
  let buffer=AVAudioPCMBuffer(pcmFormat:source.processingFormat,frameCapacity:8192)!
  while source.framePosition<source.length {try source.read(into:buffer);try target.write(from:buffer)}
 }
 let composition=AVMutableComposition(),video=AVURLAsset(url:silent),sound=AVURLAsset(url:compressed)
 let range=CMTimeRange(start:.zero,duration:CMTime(seconds:120,preferredTimescale:600))
 try composition.addMutableTrack(withMediaType:.video,preferredTrackID:kCMPersistentTrackID_Invalid)!.insertTimeRange(range,of:video.tracks(withMediaType:.video)[0],at:.zero)
 try composition.addMutableTrack(withMediaType:.audio,preferredTrackID:kCMPersistentTrackID_Invalid)!.insertTimeRange(range,of:sound.tracks(withMediaType:.audio)[0],at:.zero)
 try? FileManager.default.removeItem(at:outputURL)
 let exporter=AVAssetExportSession(asset:composition,presetName:AVAssetExportPresetPassthrough)!;exporter.outputURL=outputURL;exporter.outputFileType = .mp4;exporter.shouldOptimizeForNetworkUse=true
 let finish=DispatchSemaphore(value:0);exporter.exportAsynchronously{finish.signal()};finish.wait();if exporter.status != .completed {throw exporter.error!}
 print("FINISHED",output,120,"seconds")
}
let args=CommandLine.arguments
do {if args[1]=="score" {try makeScore(args[2])}else{try encode(args[2],args[3],args[4])}}catch{fputs("ERROR \(error)\n",stderr);exit(1)}
