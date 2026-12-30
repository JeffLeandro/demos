/* gera uma execucao da Ave Maria, compassos 1 a 3, com erros conhecidos */
require('./base.js');var fs=require('fs');var P=peca('l6389103'),ln=O.linha(P,0,2);
var x=executa(ln,40,{cents:5,jit:0.015,s:4,t0:1.2,erros:{4:{c:-34},8:{m:71},13:{dt:-0.2},14:{c:31}}});
function wav(p,f,rep){var n=x.pcm.d.length,N=n*rep,b=Buffer.alloc(44+N*2);b.write('RIFF',0);b.writeUInt32LE(36+N*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(44100,24);b.writeUInt32LE(88200,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);for(var i=0;i<N;i++)b.writeInt16LE(Math.max(-32767,Math.min(32767,x.pcm.d[i%n]*32767)),44+i*2);fs.writeFileSync(p,b);}
wav('/tmp/exec.wav',1,1);console.log('dur',(x.pcm.d.length/44100).toFixed(1),ln.map(function(n,i){return i+':'+(n.r?'z':O.nome(n.s,n.a))}).join(' '));
