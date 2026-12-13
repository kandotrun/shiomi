// macOS offscreen replay of a scene rendered by the engine. No WebView.
// Parsing, compilation, uploads and validation do not count toward timings.
#import <Metal/Metal.h>
#import <Foundation/Foundation.h>
#include <algorithm>
#include <numeric>
#include <vector>
#include <array>
#include <chrono>
#include <map>
#include <cmath>
#include <string>
using std::vector;
using Dict = NSDictionary*;
using Buf = id<MTLBuffer>;
using Tex = id<MTLTexture>;
using Samp = id<MTLSamplerState>;
using PS = id<MTLRenderPipelineState>;
using DS = id<MTLDepthStencilState>;
using CB = id<MTLCommandBuffer>;
using Dev = id<MTLDevice>;
using Func = id<MTLFunction>;
using Enc = id<MTLRenderCommandEncoder>;
static void check(bool ok,NSString *why){
 if(!ok){fprintf(stderr,"Replay failed: %s\n",why.UTF8String);exit(1);}
}
static double timeMS(){
 return std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now().time_since_epoch()).count();
}
static NSData* load(NSString *file){
 NSData *data=[NSData dataWithContentsOfFile:file options:NSDataReadingMappedIfSafe error:nil];
 check(data!=nil,file);
 return data;
}
static NSData* b64(NSString* str){return [[NSData alloc] initWithBase64EncodedString:str options:0];}
static int num(id obj){return [obj intValue];}
struct Stage {
 Func fn;
 NSArray *inputs;
 Stage(Dev dev,Dict d){
  NSError *err=nil;
  NSString *code=d[@"code"];
  auto lib=[dev newLibraryWithSource:code options:nil error:&err];
  check(lib!=nil, [err description]);
  fn=[lib newFunctionWithName:d[@"entry"]];
  check(fn!=nil,d[@"entry"]);
  inputs=d[@"inputs"];
 }
};
struct Stream {int index,offset;Buf buf;};
struct Array {
 int base,slots=0;
 MTLVertexDescriptor *desc;
 std::array<Stream,2> binds;
 Buf index;
};
struct Draw {
 PS state;Array *array;
 int n,instances,element,offset;
};
struct Read {int slot;Tex texture;Samp sampler;};
struct Batch {
 vector<Draw> draws;
 NSData *vs,*fs;
 vector<Read> vsTex,fsTex;
 DS depth;
 double zfar;
};
struct Pass {
 MTLRenderPassDescriptor *desc;
 vector<Batch> batches;
 int w,h;
};
using Frame=vector<Pass>;
struct Playback {
 Dev dev=MTLCreateSystemDefaultDevice();
 id<MTLCommandQueue> queue;
 Tex output;
 Buf pad;
 vector<Buf> buffers;
 vector<Array> arrays;
 vector<Tex> textures;
 vector<Samp> samplers;
 vector<Stage> stages;
 vector<Frame> frames;
 std::array<DS,3> depths;
 std::map<std::string,PS> pipeline;
 int W,H;
 void prepare(NSDictionary* trace){
  check(dev!=nil,@"No Metal GPU");
  queue=[dev newCommandQueue];
  W=num(trace[@"width"]);H=num(trace[@"height"]);
  auto fmt=MTLPixelFormatRGBA8Unorm;
  auto surface=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:fmt width:W height:H mipmapped:NO];
  surface.storageMode=MTLStorageModeShared;
  surface.usage=MTLTextureUsageRenderTarget|MTLTextureUsageShaderRead;
  output=[dev newTextureWithDescriptor:surface];
  check(output!=nil,@"Output texture");
  for(int i=0;i<3;i++){
   auto desc=[MTLDepthStencilDescriptor new];
   desc.depthCompareFunction=i?MTLCompareFunctionLessEqual:MTLCompareFunctionAlways;
   desc.depthWriteEnabled=i==2;
   depths[i]=[dev newDepthStencilStateWithDescriptor:desc];
  }
  const float vector[4]={0,0,0,1};
  pad=[dev newBufferWithBytes:vector length:16 options:MTLResourceStorageModeShared];
  for(NSArray *pr in trace[@"programs"]){
   stages.emplace_back(dev,pr[0]);stages.emplace_back(dev,pr[1]);
  }
  for(Dict obj in trace[@"buffers"]){
   @autoreleasepool{
    NSData* data=obj[@"file"]?load(obj[@"file"]):b64(obj[@"inline"]);
    Buf b=[dev newBufferWithBytes:data.bytes length:data.length options:MTLResourceStorageModeShared];
    check(b!=nil,@"Vertex/index buffer");
    buffers.push_back(b);
   }
  }
  for(Dict obj in trace[@"textures"]){
   @autoreleasepool{readTexture(obj);}
  }
  int ar=0;
  for(Dict obj in trace[@"arrays"]){
   Array a;
   const int index=num(obj[@"index"]);
   a.index=index<0?nil:buffers.at(index);
   a.desc=[MTLVertexDescriptor vertexDescriptor];
   std::array<int,2> first{-1,-1};
   std::array<bool,13> used{};
   int mask=0;
   for(Dict field in obj[@"attributes"]){
    int n=num(field[@"size"]),loc=num(field[@"loc"]),step=num(field[@"rate"]),off=num(field[@"base"]);
    int slot=1+step;
    if(first[step]<0){
     first[step]=off;
     a.binds[a.slots++]={slot,off,buffers.at(num(field[@"buffer"]))};
     auto layout=a.desc.layouts[slot];
     layout.stride=num(field[@"stride"]);
     layout.stepFunction=step?MTLVertexStepFunctionPerInstance:MTLVertexStepFunctionPerVertex;
     layout.stepRate=1;
    }
    auto attr=a.desc.attributes[loc];
    attr.bufferIndex=slot;attr.offset=off-first[step];
    attr.format=(MTLVertexFormat)(MTLVertexFormatFloat+n-1);
    used.at(loc)=true;
    mask|=1<<loc;
   }
   // WebGL generic attributes default to (0, 0, 0, 1).
   for(int k=0;k<13;k++)if(!used[k]){
    auto attr=a.desc.attributes[k];attr.bufferIndex=3;attr.offset=0;attr.format=MTLVertexFormatFloat4;
   }
   if(mask!=8191){
    a.desc.layouts[3].stride=16;
   a.desc.layouts[3].stepFunction=MTLVertexStepFunctionConstant;
   a.desc.layouts[3].stepRate=0;
   }
   a.base=mask;
   arrays.push_back(a);ar++;
  }
  for(Dict obj in trace[@"frames"]){
   frames.emplace_back();
   for(Dict pass in obj[@"passes"])frames.back().push_back(makePass(pass));
  }
 }
 void readTexture(Dict obj){
  if((id)obj==[NSNull null]){textures.push_back(nil);samplers.push_back(nil);return;}
  const int w=num(obj[@"w"]),h=num(obj[@"h"]),d=num(obj[@"d"]),mips=num(obj[@"mips"]);
  const bool depth=[obj[@"fmt"] isEqualToString:@"DEPTH_COMPONENT24"];
  const bool hdr=[obj[@"fmt"] isEqualToString:@"RGBA16F"];
  const bool hasImage=obj[@"image"]!=nil;
  auto f=depth?MTLPixelFormatDepth32Float:hdr?MTLPixelFormatRGBA16Float:MTLPixelFormatRGBA8Unorm;
  auto desc=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:f width:w height:h mipmapped:mips>1];
  desc.mipmapLevelCount=mips;
  if(d>1){desc.textureType=MTLTextureType2DArray;desc.arrayLength=d;}
  desc.storageMode=hasImage?MTLStorageModeShared:MTLStorageModePrivate;
  desc.usage=hasImage?MTLTextureUsageShaderRead:MTLTextureUsageShaderRead|MTLTextureUsageRenderTarget;
  Tex tex=[dev newTextureWithDescriptor:desc];
  check(tex!=nil,@"Texture storage");
  textures.push_back(tex);
  if(hasImage){
   auto pixels=load(obj[@"image"]);
   size_t layer=size_t(w)*h*4;
   check(pixels.length==layer*d,@"Texture dimensions");
   for(int i=0;i<d;i++){
    [tex replaceRegion:MTLRegionMake2D(0,0,w,h) mipmapLevel:0 slice:i withBytes:(const char*)pixels.bytes+layer*i bytesPerRow:w*4 bytesPerImage:layer];
   }
   if(mips>1){
    CB cb=[queue commandBuffer];
    auto blit=[cb blitCommandEncoder];
    [blit generateMipmapsForTexture:tex];[blit endEncoding];[cb commit];[cb waitUntilCompleted];
    check(cb.status==MTLCommandBufferStatusCompleted,cb.error.localizedDescription);
   }
  }
  NSDictionary *p=obj[@"params"];
  auto sd=[MTLSamplerDescriptor new];
  sd.minFilter=[p[@"TEXTURE_MIN_FILTER"] isEqualToString:@"NEAREST"]?MTLSamplerMinMagFilterNearest:MTLSamplerMinMagFilterLinear;
  sd.magFilter=[p[@"TEXTURE_MAG_FILTER"] isEqualToString:@"NEAREST"]?MTLSamplerMinMagFilterNearest:MTLSamplerMinMagFilterLinear;
  sd.mipFilter=mips>1?MTLSamplerMipFilterLinear:MTLSamplerMipFilterNotMipmapped;
  sd.sAddressMode=[p[@"TEXTURE_WRAP_S"] isEqualToString:@"CLAMP_TO_EDGE"]?MTLSamplerAddressModeClampToEdge:MTLSamplerAddressModeRepeat;
  sd.tAddressMode=[p[@"TEXTURE_WRAP_T"] isEqualToString:@"CLAMP_TO_EDGE"]?MTLSamplerAddressModeClampToEdge:MTLSamplerAddressModeRepeat;
  if(p[@"TEXTURE_COMPARE_MODE"])sd.compareFunction=MTLCompareFunctionLessEqual;
  sd.maxAnisotropy=std::max(1,num(p[@"anisotropy"]));
  Samp sampler=[dev newSamplerStateWithDescriptor:sd];check(sampler!=nil,@"Sampler");samplers.push_back(sampler);
 }
 PS state(int program,Array &a,NSArray *blend,MTLRenderPassDescriptor* pass){
  int mode=(id)blend==[NSNull null]?0:[blend[0] isEqualToString:@"ONE"]?1:2;
  auto ca=pass.colorAttachments;
  int c0=ca[0].texture.pixelFormat,c1=ca[1].texture.pixelFormat,z=pass.depthAttachment.texture.pixelFormat;
  const auto name=std::to_string(program)+"/"+std::to_string(a.base)+"/"+std::to_string(mode)+"/"+std::to_string(c0)+"/"+std::to_string(c1)+"/"+std::to_string(z);
  auto it=pipeline.find(name);
  if(it!=pipeline.end())return it->second;
  auto p=[MTLRenderPipelineDescriptor new];
  p.vertexFunction=stages.at(program*2).fn;
  p.fragmentFunction=stages.at(program*2+1).fn;
  if(a.base!=0)p.vertexDescriptor=a.desc;
  p.depthAttachmentPixelFormat=(MTLPixelFormat)z;
  p.colorAttachments[0].pixelFormat=(MTLPixelFormat)c0;
  p.colorAttachments[1].pixelFormat=(MTLPixelFormat)c1;
  if(mode){
   auto c=p.colorAttachments[0];c.blendingEnabled=YES;
   c.sourceRGBBlendFactor=c.sourceAlphaBlendFactor=mode==1?MTLBlendFactorOne:MTLBlendFactorSourceAlpha;
   c.destinationRGBBlendFactor=c.destinationAlphaBlendFactor=mode==1?MTLBlendFactorOne:MTLBlendFactorOneMinusSourceAlpha;
  }
  NSError* err=nil;
  PS s=[dev newRenderPipelineStateWithDescriptor:p error:&err];
  check(s!=nil,[NSString stringWithFormat:@"Pipeline %s %@",name.c_str(),err]);
  pipeline[name]=s;
  return s;
 }
 vector<Read> reads(NSArray *tex){
  vector<Read> v;
  for(NSArray *pair in tex){
   int k=num(pair[1]);check(textures.at(k)!=nil,@"Unbound texture");
   v.push_back({num(pair[0]),textures.at(k),samplers.at(k)});
  }
  return v;
 }
 Pass makePass(Dict obj){
  Pass pass;
  pass.desc=[MTLRenderPassDescriptor renderPassDescriptor];
  int k=0;
  NSArray* clear=obj[@"clear"];
  bool full=(id)clear!=[NSNull null];
  for(NSNumber* iden in obj[@"colors"]){
   const int i=iden.intValue;
   Tex image=i<0?output:textures.at(i);
   auto color=pass.desc.colorAttachments[k++];
   color.texture=image;
   color.loadAction=full?MTLLoadActionClear:MTLLoadActionDontCare;
   color.storeAction=MTLStoreActionStore;
   if(full)color.clearColor=MTLClearColorMake([clear[0] doubleValue],[clear[1] doubleValue],[clear[2] doubleValue],[clear[3] doubleValue]);
   pass.w=(int)image.width;pass.h=(int)image.height;
  }
  const int iz=num(obj[@"z"]);
  if(iz>=0){
   Tex image=textures.at(iz);
   auto z=pass.desc.depthAttachment;
   z.texture=image;z.clearDepth=1;z.loadAction=MTLLoadActionClear;z.storeAction=MTLStoreActionStore;
   pass.w=(int)image.width;pass.h=(int)image.height;
  }
  for(Dict batch in obj[@"batches"]){
   Batch b;
   int prog=num(batch[@"program"]);
   b.vs=b64(batch[@"vs"]);b.fs=b64(batch[@"fs"]);
   b.vsTex=reads(batch[@"vsTex"]);b.fsTex=reads(batch[@"fsTex"]);
   b.depth=depths.at(num(batch[@"depth"]));b.zfar=[batch[@"zfar"] doubleValue];
   for(NSArray* cmd in batch[@"draws"]){
    auto& a=arrays.at(num(cmd[0]));
    b.draws.push_back({state(prog,a,batch[@"blend"],pass.desc),&a,num(cmd[1]),num(cmd[2]),num(cmd[3]),num(cmd[4])});
   }
   pass.batches.push_back(std::move(b));
  }
  return pass;
 }

 CB submit(int i,int only=-1){
  CB cb=[queue commandBuffer];
  int pi=-1;
  for(const Pass &pass:frames.at(i)){
   ++pi;if(only>=0&&pi!=only)continue;
   Enc e=[cb renderCommandEncoderWithDescriptor:pass.desc];
   PS last=nil;
   [e setVertexBuffer:pad offset:0 atIndex:3];
   for(const auto &b:pass.batches){
    [e setDepthStencilState:b.depth];
    [e setViewport:MTLViewport{0,0,double(pass.w),double(pass.h),0,b.zfar}];
    if(b.vs.length)[e setVertexBytes:b.vs.bytes length:b.vs.length atIndex:0];
    if(b.fs.length)[e setFragmentBytes:b.fs.bytes length:b.fs.length atIndex:0];
    for(auto& t:b.vsTex){
     [e setVertexTexture:t.texture atIndex:t.slot];
     [e setVertexSamplerState:t.sampler atIndex:t.slot];
    }
    for(auto& t:b.fsTex){
     [e setFragmentTexture:t.texture atIndex:t.slot];
     [e setFragmentSamplerState:t.sampler atIndex:t.slot];
    }
    for(const auto &draw:b.draws){
     if(last!=draw.state){last=draw.state;[e setRenderPipelineState:last];}
     const auto& a=*draw.array;
     for(int j=0;j<a.slots;j++){
      auto& s=a.binds[j];
      [e setVertexBuffer:s.buf offset:s.offset atIndex:s.index];
     }
     if(draw.element){
      [e drawIndexedPrimitives:MTLPrimitiveTypeTriangle indexCount:draw.n indexType:(draw.element==4?MTLIndexTypeUInt32:MTLIndexTypeUInt16) indexBuffer:a.index indexBufferOffset:draw.offset instanceCount:draw.instances];
     }else{
      [e drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:draw.offset vertexCount:draw.n instanceCount:draw.instances];
     }
    }
   }
   [e endEncoding];
  }
  [cb commit];
  return cb;
 }
 void outputImage(NSString *file){
  vector<uint8_t> img(size_t(W)*H*4);
  [output getBytes:img.data() bytesPerRow:W*4 fromRegion:MTLRegionMake2D(0,0,W,H) mipmapLevel:0];
  FILE *f=fopen(file.fileSystemRepresentation,"wb");
  check(f!=nullptr,@"Create inspection frame");
  for(int y=H-1;y>=0;y--)fwrite(img.data()+size_t(y)*W*4,1,W*4,f);
  fclose(f);
 }
};
static void done(CB cb){
 [cb waitUntilCompleted];
 check(cb.status==MTLCommandBufferStatusCompleted,[cb.error description]);
}
static NSDictionary *stats(vector<double> values){
 std::sort(values.begin(),values.end());
 auto q=[&](double f){return @(std::round(values.at(lround((values.size()-1)*f))*100)/100);};
 double avg=std::accumulate(values.begin(),values.end(),0.)/values.size();
 return @{@"p50":q(.5),@"p95":q(.95),@"p99":q(.99),@"max":q(1),@"avg":@(avg)};
}
int main(int argc,const char* argv[]){
 @autoreleasepool {
  check(argc>=3,@"usage: replay recording.json outputStem [framesInFlight] [dumpImage]");
  NSString *tag=@(argv[2]);
  NSDictionary *obj=[NSJSONSerialization JSONObjectWithData:load(@(argv[1])) options:0 error:nil];
  int warm=num(obj[@"warm"]),count=num(obj[@"count"]),limit=argc>3?std::clamp(atoi(argv[3]),1,3):1;
  Playback p;
  p.prepare(obj);
  fprintf(stderr,"%s %dx%d, %zu pipelines, %d frames + %d warmup\n",p.dev.name.UTF8String,p.W,p.H,p.pipeline.size(),count,warm);
  for(int i=0;i<warm;i++){@autoreleasepool{done(p.submit(i));}}
  if(getenv("MEASURE_PASSES")){
   int n=std::min(72,count);
   const size_t k=p.frames[warm].size();
   vector<vector<double>> samples(k);
   for(int i=0;i<n;i++){
    const int f=warm+(i*count/n);
    @autoreleasepool{
     for(int j=0;j<k;j++){
      CB cb=p.submit(f,j);done(cb);
      samples[j].push_back(1000*(cb.GPUEndTime-cb.GPUStartTime));
     }
    }
   }
   for(int j=0;j<k;j++){
    const auto &pass=p.frames[warm][j];
    NSDictionary *s=stats(samples[j]);
    printf("Pass %d  %4dx%4d  %.3f ms  p95 %.3f\n",j,pass.w,pass.h,[s[@"avg"] doubleValue],[s[@"p95"] doubleValue]);
   }
  }
  vector<CB> work(count);
  vector<double> gpu,cpu,elapsed;
  double start=timeMS();
  for(int j=0;j<count;j++){
   @autoreleasepool{
    double begin=timeMS();
    work[j]=p.submit(warm+j);cpu.push_back(timeMS()-begin);
    if(j+1>=limit)done(work[j+1-limit]);
    elapsed.push_back(timeMS()-begin);
   }
  }
  done(work.back());
  double duration=timeMS()-start;
  if(argc>4&&atoi(argv[4]))p.outputImage([tag stringByAppendingString:@".rgba"]);
  auto raw=[NSMutableArray array];
  for(int i=0;i<count;i++){
   auto cb=work[i];check(cb.status==MTLCommandBufferStatusCompleted,@"Missing command buffer");
   double ms=1000*(cb.GPUEndTime-cb.GPUStartTime);
   check(ms>0,@"Invalid GPU timestamps");
   gpu.push_back(ms);[raw addObject:@[@(ms),@(cpu[i]),@(elapsed[i])]];
  }
  NSDictionary *result=@{@"name":p.dev.name,@"width":@(p.W),@"height":@(p.H),@"n":@(count),
   @"mode":obj[@"geometry"],@"queue":@(limit),@"wallMs":@(duration/count),@"fps":@(count*1000/duration),
   @"gpuMs":stats(gpu),@"encodeMs":stats(cpu),@"loopMs":stats(elapsed),@"timings":raw};
  NSData *json=[NSJSONSerialization dataWithJSONObject:result options:0 error:nil];
  check([json writeToFile:[tag stringByAppendingString:@".json"] atomically:YES],@"Write result");
  printf("wall %.3f ms %.2f fps, GPU %.3f ms, encode %.3f ms\n",duration/count,count*1000/duration,[stats(gpu)[@"avg"] doubleValue],[stats(cpu)[@"avg"] doubleValue]);
 }
 return 0;
}
