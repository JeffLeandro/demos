require('./base.js');
var P=peca('l6389103'),ln=O.linha(P,0,2),w=wav('/tmp/exec.wav'),T=[8,10,12,13,14,15,15.5,15.9,16,16.5,17,18,19.9];
(function v(i){if(i>=T.length)return;var n=Math.floor(T[i]*w.sr),d=w.d.subarray?w.d.subarray(0,n):w.d.slice(0,n);ouve({d:d,sr:w.sr},ln,{bpm:36},function(R){console.log(T[i],'afin',R.afin,'ritmo',R.ritmo,'bpm',Math.round(R.bpm),'deriva',R.deriva&&R.deriva.toFixed(1),'parou',R.parou);v(i+1)})})(0);
