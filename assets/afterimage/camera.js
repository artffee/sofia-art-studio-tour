import {ease} from './engine.js?v=9.1';
function e(t,a,b){return ease((t-a)/(b-a))}
export function camera(t){
 const b=e(t,5.25,7.35),d=e(t,13.3,15.65),solo=e(t,17.05,19.65);
 let yaw=-.27*(1-e(t,0,4.4))+.09*e(t,2,4.6)-.40*e(t,5,7.3)+.79*e(t,7.3,13.1)-.51*e(t,13.1,15.7)+.09*e(t,15.7,17.3);
 let pitch=.13*(1-e(t,0,4.4))-.14*e(t,4.6,6.6)+.24*e(t,7,12.7)-.1*e(t,12.8,16.3);
 let zoom=.735+.21*e(t,0,3.8)+.68*e(t,3.6,5.8)-.69*e(t,6.6,9.25)+.105*e(t,9.25,11)+.53*e(t,11,13.2)-.58*e(t,13.4,16);
 let roll=-.24+.56*e(t,0,5.4)-.51*e(t,5.4,8.35)+.31*e(t,8.35,13.2)-.12*e(t,13.2,15.4);
 const time= .5+1.84*t+2.6*e(t,4,7)+2.2*e(t,11,13);
 const config={t:time,mode:b===1?(d===1?2:0):1,other:b<1?0:d>0&&d<1?2:-1,blend:b<1?b:d<1?d:0,
  yaw:yaw*(1-solo),pitch:pitch*(1-solo),zoom:zoom*(1-solo)+solo,roll,solo};
 return config;
}
