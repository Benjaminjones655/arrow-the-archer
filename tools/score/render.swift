import AVFoundation
let engine = AVAudioEngine()
let synth = AVAudioUnitMIDIInstrument(audioComponentDescription: AudioComponentDescription(componentType: kAudioUnitType_MusicDevice, componentSubType: kAudioUnitSubType_DLSSynth, componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0))
let fmt = AVAudioFormat(standardFormatWithSampleRate:32000,channels:2)!
engine.attach(synth)
engine.connect(synth,to:engine.mainMixerNode,format:fmt)
try engine.enableManualRenderingMode(.offline, format:fmt,maximumFrameCount:2048)
try engine.start()
let buf = AVAudioPCMBuffer(pcmFormat:fmt,frameCapacity:2048)!
var out = Data()
var pos = 0
while let line = readLine() {
 let e = line.split(separator:" ").map { Int($0)! }
 while e[0] > pos {
  let n = min(2048,e[0]-pos)
  let status = try engine.renderOffline(AVAudioFrameCount(n), to:buf)
  if status != .success {fatalError("Error \(status)")}
  let ch = buf.floatChannelData!
  var mono = (0..<n).map { (ch[0][$0]+ch[1][$0])*0.5 }
  mono.withUnsafeMutableBytes { out.append(contentsOf:$0) }
  pos += n
 }
 synth.sendMIDIEvent(UInt8(e[1]), data1:UInt8(e[2]), data2: UInt8(e[3]))
}
try out.write(to:URL(fileURLWithPath:CommandLine.arguments[1]))
