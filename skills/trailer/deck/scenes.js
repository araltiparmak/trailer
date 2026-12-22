// The film sets. Each one is a fragment shader, film(p), and a camera position for each slide type.
// phone: camera positions for an upright screen, where the usual ones do not fit.
// p: screen position, height 1, centre 0. C: camera (x, y, zoom, mood). T: seconds. M: pointer. B: 1 at a cut, then falls to 0.
// Mood by film: airmail 0 sealed at night, 1 open at dawn. circuit 0 electronics, 1 email. blueprint 0 drawing, 1 building.
// watch 0 apart, 1 in place. vinyl 0 first groove, 1 last. deep 0 under the surface, 1 far down. dojo 1 brush circle.
// data-mood on a slide replaces the mood of its slide type.
// Shapes that more than one film draws: rect, a plane in space (hit), and the parts of a letter.
const KIT=`
const float H=.64,L=.80;
vec3 hit(vec3 d,vec3 o,vec3 a,vec3 b){vec3 n=cross(a,b);float t=dot(o,n)/dot(d,n);vec3 q=d*t-o;return vec3(dot(q,a),dot(q,b),t);}
float rect(vec2 u,vec2 b,float r){vec2 d=abs(u)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec3 paper(vec2 u){return vec3(.955,.925,.865)*(.93+.10*fbm(u*vec2(9.,30.))+.03*fbm(u*60.));}
float at(vec2 q){
  float a=atan(q.y,q.x),d=abs(length(q)-.040);
  d=min(d,length(q-vec2(.040,clamp(q.y,-.030,.042))));
  vec2 k=q-vec2(.0665,-.030);d=min(d,k.y<0.?abs(length(k)-.0265):9.);
  return min(d,a>-.31||a<-.95?abs(length(q)-.094):9.);
}
// red wax with an @ in it
vec3 seal(vec3 c,vec2 s,vec3 tone,float px){
  float sr=length(s),wv=.168+.010*sin(atan(s.y,s.x)*5.+1.)+.006*sin(atan(s.y,s.x)*9.);
  c*=1.-.45*smoothstep(.05,-.02,length(s-vec2(.014,-.022))-wv);
  vec2 lt=vec2(-.005,.006);
  float rim=smoothstep(.022,.0,abs(sr-.130)),e1=smoothstep(.013,.006,at(s*1.02)),e2=smoothstep(.013,.006,at(s*1.02-lt));
  vec3 wax=vec3(.74,.095,.10)*(.80+.55*dot(normalize(s+.0001),vec2(-.6,.8))*smoothstep(.09,.168,sr)*(1.-rim));
  wax*=1.-.22*smoothstep(.128,.120,sr);wax+=vec3(.20,.03,.03)*rim*(.5+dot(s,vec2(-.6,.8))*5.);
  wax=mix(wax,vec3(.93,.30,.26),e1*.85);wax+=vec3(.9,.45,.40)*max(e1-e2,0.)*.55;wax*=1.-.55*max(e2-e1,0.);
  wax+=vec3(1.,.75,.7)*.35*smoothstep(.05,.0,length((s-vec2(-.085,.115))*vec2(1.,1.4)));
  return mix(c,wax*(.85+.25*tone),smoothstep(px,-px,sr-wv));
}
// a small letter, seen from far
vec3 mini(vec2 q,float m,vec3 e){
  float fold=q.y-(H-(1.-abs(q.x))*L);
  e*=(.74+.26*step(0.,fold))*(1.-.35*smoothstep(m+.05,.0,abs(fold)));
  return mix(e,vec3(.80,.18,.17),smoothstep(.15+m,.15-m,length(q-vec2(0.,-.10))));
}
// how the big letter hangs in the air
mat3 pose(){
  float rl=-.10+.035*sin(T*.7)+B*.22,pt=.16+.07*sin(T*.55)-M.y*.35,yw=.40+.12*sin(T*.4)+M.x*.6;
  return mat3(cos(yw),0.,sin(yw),0.,1.,0.,-sin(yw),0.,cos(yw))*mat3(1.,0.,0.,0.,cos(pt),sin(pt),0.,-sin(pt),cos(pt))*mat3(cos(rl),sin(rl),0.,-sin(rl),cos(rl),0.,0.,0.,1.);
}`;
const SCENES={
airmail:{
shots:{title:[.43,.0,.36,0],card:[.1,-1.1,.4,.3],numbers:[.93,-.16,.33,1],versus:[.62,.22,.13,.8],cards:[.74,.31,.085,1],shot:[.68,-.08,.19,1],list:[.70,.22,.13,1],credits:[0,-1.2,.4,1]},
phone:{numbers:[.15,.10,.085,1],versus:[.13,.27,.10,.8],cards:[0,1.2,.1,1],shot:[.15,.36,.08,1],list:[.15,.31,.085,1]},
code:KIT+`
// A sealed letter over the clouds. Mood 0 sealed at night, 1 open at dawn, with the card out.
// the red and blue edge of an airmail letter
vec3 stripes(vec3 c,vec2 u,float px){
  float s=fract((u.x+u.y)*3.1),w=px*3.1,e=-rect(u,vec2(1.,H),.03);
  float r=smoothstep(0.,w,s)*smoothstep(.27+w,.27,s),b=smoothstep(.5,.5+w,s)*smoothstep(.77+w,.77,s);
  return mix(c,mix(mix(c,vec3(.80,.16,.17),r),vec3(.13,.24,.50),b),smoothstep(.068+px,.068-px,e));
}
vec3 film(vec2 p){
  float k=C.w,hy=-.17,y=p.y-hy;vec2 V=vec2(.16,hy);
  vec3 warm=mix(vec3(.50,.47,.62),vec3(1.,.66,.50),k);
  vec3 lo=mix(vec3(.235,.255,.42),vec3(.98,.68,.56),k),mi=mix(vec3(.070,.105,.225),vec3(.40,.35,.53),k),hi=mix(vec3(.022,.036,.088),vec3(.095,.135,.30),k);
  float v=clamp(y/.75,0.,1.);
  vec3 c=mix(mix(lo,mi,smoothstep(0.,.34,v)),hi,smoothstep(.2,.95,v));
  c=mix(c,mix(vec3(.56,.54,.74),vec3(1.,.80,.66),k),.62*exp(-length((p-V)*vec2(.8,1.7))*3.6));
  vec2 g=p*44.,gi=floor(g);float h=h1(gi);
  c+=(1.-.85*k)*step(.84,h)*pow(fract(h*77.),4.)*smoothstep(.12,.0,length(fract(g)-.5-(vec2(h1(gi+2.),h1(gi+5.))-.5)*.6))*vec3(.9,.94,1.)*smoothstep(.05,.35,y)*1.5;
  float ci=fbm(vec2(p.x*1.1-T*.008,y*9.)+fbm(p*2.)*.6);
  c=mix(c,mix(mi,lo,.55),smoothstep(.52,.85,ci)*smoothstep(.03,.14,y)*smoothstep(.6,.2,y)*.5);
  // the clouds from above, lit from the horizon
  float top=.030*fbm(vec2(p.x*5.+T*.03,2.))-.012;
  if(y<top){
    float z=.24/(top-y+.016);vec2 u=vec2((p.x-V.x)*z*1.9,z*1.3+T*.16);
    float a=fbm(u),b=fbm(u+vec2(0.,.26));
    vec3 dark=mix(vec3(.035,.055,.125),vec3(.20,.20,.37),k),lite=mix(vec3(.19,.225,.40),vec3(.66,.50,.60),k);
    vec3 s=mix(dark,lite,smoothstep(.28,.82,a))+warm*max(a-b,0.)*1.5*(.5+.5*exp(-abs(p.x-V.x)*1.6));
    c=mix(s,lo+warm*.12,exp(-(top-y)*15.)*.85);
  }
  // the others, already on their way
  for(int i=0;i<22;i++){
    float f=float(i),r=h1(vec2(f,1.7)),z=mix(1.5,15.,fract(r+f*.618+T*.020));
    vec2 s=V+vec2(0.,.02)+vec2((h1(vec2(f,2.3))-.5)*6.+1.1*sin(z*.4+f),.12+1.5*h1(vec2(f,3.1))+.08*sin(T*.9+f*2.))/z;
    float sz=.17/z+.0012;vec2 q=(p-s)/sz;
    float see=smoothstep(1.5,2.6,z)*smoothstep(15.,11.,z);
    c+=warm*.10*see*exp(-dot(q,q)*.35);
    if(dot(q,q)<4.){
      float w=.35*sin(T*.8+f*1.9)+(r-.5)*.5,m=1.5/(R.y*sz);q=mat2(cos(w),-sin(w),sin(w),cos(w))*q;
      q.y/=.72+.28*sin(T*.7+f*3.);
      vec3 e=mini(q,m,mix(vec3(.60,.64,.80),vec3(.98,.84,.76),k));
      c=mix(c,mix(e,lo,smoothstep(3.,14.,z)*.6),smoothstep(m,-m,rect(q,vec2(1.,H),.04))*see);
    }
  }
  // the letter
  float px=1.4/(R.y*C.z);mat3 m=pose();
  vec3 X=m*vec3(1.,0.,0.),Y=m*vec3(0.,1.,0.),F=m*vec3(0.,0.,-1.),d=vec3(p,1.6),E=vec3(C.x,C.y+.012*sin(T*.9),1.6)/C.z;
  if(length(p-C.xy)>C.z*2.6)return c;
  float op=smoothstep(.0,.65,k),up=smoothstep(.40,1.,k),a=op*2.75;
  vec3 b=hit(d,E,X,Y),f=hit(d,E+Y*H,X,-Y*cos(a)+F*sin(a));
  vec3 tone=mix(vec3(.80,.86,1.06),vec3(1.05,.95,.88),k)*(.80+.16*b.y-.10*b.x);
  float fd=max(-f.y,(abs(f.x)-(1.-f.y/L))*.62),bd=rect(b.xy,vec2(1.,H),.03);
  vec3 gold=vec3(1.,.80,.52);
  // light out of the open letter
  vec2 o=b.xy-vec2(0.,.30);float an=atan(o.x,o.y);
  c+=gold*op*(.42*exp(-length(o)*1.9)+.30*n2(vec2(an*7.+3.,T*.25))*exp(-length(o)*1.0)*smoothstep(1.5,.2,abs(an)));
  float hatch=smoothstep(.30,.42,abs(fract((b.x+b.y)*9.)-.5))+smoothstep(.30,.42,abs(fract((b.x-b.y)*9.)-.5));
  vec3 lining=mix(vec3(.17,.28,.54),vec3(.42,.53,.76),min(hatch,1.)*.55);
  if(a>1.5708)c=mix(c,lining*tone*1.05+gold*.30*exp(-max(f.y,0.)*3.),smoothstep(px,-px,fd));
  c=mix(c,lining*.55+gold*op*.55*exp(-abs(b.y-.1)*2.),smoothstep(px,-px,bd));
  // the card
  vec2 n=b.xy-vec2(0.,-.05+.50*up);float cd=rect(n,vec2(.86,.54),.02);
  vec3 q=paper(n+3.)*1.04;
  q=mix(q,vec3(.76,.60,.34),smoothstep(px+.004,.002,abs(cd+.055)));
  q=mix(q,vec3(.13,.20,.40),smoothstep(px,-px,min(rect(n-vec2(0.,.24),vec2(.34,.026),.02),min(rect(n-vec2(0.,.10),vec2(.50,.010),.01),rect(n-vec2(0.,.02),vec2(.42,.010),.01)))));
  q=mix(q*.62,q,smoothstep(-.35,.25,b.y-.0))+gold*.10*op;
  c=mix(c,q*tone*1.08,smoothstep(px,-px,cd)*step(.001,op));
  // the pocket in front of it
  float vy=b.y-(H-(1.-abs(b.x))*(H+.06)),low=b.y-(-H+(1.-abs(b.x))*(H+.04));
  vec3 w=paper(b.xy)*(.90+.10*smoothstep(px,-px,low));
  w*=1.-.30*smoothstep(.05,.0,low)*step(0.,low);w*=1.-.22*smoothstep(px+.004,.0,abs(low));
  w=stripes(w,b.xy,px);
  w*=1.-.38*(1.-op)*smoothstep(.07,-.02,(abs(b.x-.015)-(1.-(H-b.y+.0)/(L+.03)))*.62);
  w+=gold*.35*op*smoothstep(-.10,.0,vy*.72);
  c=mix(c,w*tone,smoothstep(px,-px,max(bd,vy*.72)));
  // the flap, still closed, with its seal
  if(a<1.5708){
    vec3 l=paper(f.xy+5.)*(1.02+.06*sin(a));
    l*=1.-.16*smoothstep(-.025,.0,fd);l=stripes(l,vec2(f.x,H-f.y),px);
    c=mix(c,l*tone*(1.+.12*op),smoothstep(px,-px,fd));
    c=seal(c,vec2(f.x,L-.10-f.y),tone,px);
  }
  c+=gold*op*.10*exp(-length(o)*1.4);
  return c;
}`},
circuit:{
shots:{title:[.43,.0,.36,0],card:[.1,-1.1,.4,.25],numbers:[.93,-.16,.33,.45],versus:[.62,.22,.13,.6],cards:[.74,.31,.085,.75],shot:[.68,-.08,.19,.85],list:[.70,.22,.13,1],credits:[0,-1.2,.4,1]},
phone:{numbers:[.15,.10,.085,.45],versus:[.13,.27,.10,.6],cards:[0,1.2,.1,.75],shot:[.15,.36,.08,.85],list:[.15,.31,.085,1]},
code:KIT+`
// Electronics turn into email. Mood 0 a circuit board in the shape of a letter, 1 the paper letter; between them it changes pixel by pixel.
const vec3 MINT=vec3(.34,.95,.70);
// x: distance to the nearest lead of the board, y: the light that runs along it to the chip
vec2 leads(vec2 q){
  float d=9.,g=0.;
  for(int i=0;i<3;i++){
    float f=float(i),o=f*.055,s=q.x-(.36-.414*o),t=q.y-(.24-.414*o);
    vec2 e=vec2(.86-.075*f,o+.15),n=vec2(o+.10,.46-.045*f);
    float a=q.x<e.x?abs(q.y-o-clamp(s,0.,.15))*(s>0.&&s<.15?.707:1.):9.,b=q.y<n.y?abs(q.x-o-clamp(t,0.,.10))*(t>0.&&t<.10?.707:1.):9.;
    g+=smoothstep(.030,.0,a)*exp(-fract(q.x*1.1+T*.35+f*.37)*8.)+smoothstep(.030,.0,b)*exp(-fract(q.y*1.4+T*.35+f*.29)*8.);
    d=min(d,min(min(a,b),min(abs(length(q-e)-.017),abs(length(q-n)-.017))));
  }
  return vec2(d,g);
}
vec3 board(vec2 u,float bd,float fold,float px){
  vec2 s=u-vec2(0.,-.06),q=abs(s),l=leads(q);
  vec3 gold=vec3(.96,.67,.36)*(.62+.55*exp(-pow((u.x+u.y*.6-1.8*sin(T*.45))*2.2,2.)));
  vec3 c=vec3(.016,.092,.078)*(.85+.4*n2(u*3.));
  c=mix(c,vec3(.10,.36,.29),smoothstep(px,-px,l.x-.006));
  c=mix(c,gold,smoothstep(px,-px,min(fold-.009,min(abs(bd+.045)-.006,abs(bd+.072)-.003))));
  c+=MINT*l.y*.85;
  // the chip
  float cd=rect(s,vec2(.15),.018),side=q.x>q.y?s.y:s.x;
  c*=1.-.5*smoothstep(.09,.0,cd);
  c=mix(c,gold,smoothstep(px,-px,cd-.032)*smoothstep(.24+px*9.,.24-px*9.,abs(fract(side/.05+.5)-.5))*step(abs(side),.13));
  c=mix(c,vec3(.022,.034,.036)*(1.+.8*smoothstep(-.012,.0,cd)+.5*(s.y-s.x)),smoothstep(px,-px,cd));
  float a=at(s*1.02);
  return c+step(cd,0.)*MINT*(smoothstep(.012,.006,a)*(.8+.2*sin(T*2.))+.35*exp(-a*38.));
}
vec3 film(vec2 p){
  float k=C.w,hy=-.17,y=p.y-hy;vec2 V=vec2(.16,hy);
  vec3 warm=mix(vec3(.20,.66,.54),vec3(1.,.74,.48),k),lo=mix(vec3(.040,.180,.160),vec3(.93,.66,.45),k),mi=mix(vec3(.014,.060,.058),vec3(.24,.36,.36),k),hi=mix(vec3(.006,.022,.024),vec3(.035,.115,.125),k);
  float v=clamp(y/.75,0.,1.);
  vec3 c=mix(mix(lo,mi,smoothstep(0.,.34,v)),hi,smoothstep(.2,.95,v));
  c=mix(c,mix(vec3(.16,.50,.42),vec3(1.,.84,.62),k),.55*exp(-length((p-V)*vec2(.7,1.9))*3.8));
  // square stars
  vec2 g=p*30.,gi=floor(g),gs=abs(fract(g)-.5);float h=h1(gi);
  c+=(1.-.8*k)*step(.90,h)*step(max(gs.x,gs.y),.07)*(.35+.65*pow(.5+.5*sin(T*(.6+h)+h*90.),2.))*MINT*.55*smoothstep(.05,.3,y);
  // the ground: leads that run to the horizon, with light on its way
  if(y<0.){
    float z=.24/(.004-y),fog=exp(y*13.),w=z/.085+T*.7,j=mod(w,26.),x=(p.x-V.x)*z/.085,m=1.5*z/(.085*R.y);
    x-=clamp(j-4.,0.,3.)-clamp(j-15.,0.,3.);
    float id=floor(x),lx=abs(fract(x)-.5)*((j>4.&&j<7.)||(j>15.&&j<18.)?.707:1.),r=h1(vec2(id,3.)),far=smoothstep(.55,.12,m);
    float cut=abs(fract((w+r*50.)/19.)-.5)*19.,on=step(.30,r),pad=length(vec2(lx,cut-.55));
    float line=smoothstep(m,-m,lx-.07)*step(.55,cut);
    line=max(line,smoothstep(m,-m,abs(pad-.22)-.07));
    vec3 s=mix(vec3(.008,.038,.036),vec3(.055,.125,.130),k)*(.8+.4*n2(vec2(x,w)*.3));
    s=mix(s,mix(vec3(.030,.150,.125),vec3(.42,.36,.27),k),line*on*far);
    float ph=fract(w*.030-T*.16+r*9.);
    s+=mix(MINT,vec3(1.,.80,.50),k)*on*step(.55,cut)*exp(-(1.-ph)*26.)*(smoothstep(m+.02,-m,lx-.09)+.35*exp(-lx*lx*22.))*(.35+.65*far);
    c=mix(s,lo+warm*.10,fog*.9);
  }
  // bits on their way, each one becomes a letter
  for(int i=0;i<20;i++){
    float f=float(i),r=h1(vec2(f,4.7)),z=mix(1.5,15.,fract(r+f*.618+T*.022)),sz=.15/z+.0012,see=smoothstep(2.6,4.4,z)*smoothstep(15.,11.,z);
    vec2 s=V+vec2(0.,.02)+vec2((h1(vec2(f,2.9))-.5)*6.5+.9*sin(z*.4+f),.10+1.6*h1(vec2(f,6.1))+.08*sin(T*.9+f*2.))/z,q=(p-s)/sz;
    float mail=smoothstep(r*.8+.02,r*.8+.18,k),m=1.5/(R.y*sz);
    c+=mix(MINT*.22,vec3(1.,.74,.48)*.10,mail)*see*exp(-dot(q,q)*.5);
    if(dot(q,q)<4.){
      float w=(.35*sin(T*.8+f*1.9)+(r-.5)*.5)*mail;q=mat2(cos(w),-sin(w),sin(w),cos(w))*q;
      vec3 e=mix(MINT*1.05,mini(q,m,vec3(.98,.88,.74)),mail);
      c=mix(c,mix(e,lo,smoothstep(3.,14.,z)*.5),smoothstep(m,-m,rect(q,mix(vec2(.26),vec2(1.,H),mail),.03))*see);
    }
  }
  // the letter
  if(length(p-C.xy)>C.z*2.6)return c;
  mat3 m=pose();vec3 X=m*vec3(1.,0.,0.),Y=m*vec3(0.,1.,0.),d=vec3(p,1.6),E=vec3(C.x,C.y+.012*sin(T*.9),1.6)/C.z;
  float px=1.4/(R.y*C.z);
  vec2 b=hit(d,E,X,Y).xy;float bd=rect(b,vec2(1.,H),.03);
  c+=mix(MINT,vec3(1.,.8,.5),k)*(.16-.06*k)*exp(-max(bd,0.)*4.5);
  if(bd>px)return c;
  float flap=(b.y-(H-(1.-abs(b.x))*L))*.78,low=(b.y-(-H+(1.-abs(b.x))*(H+.04)))*.83;
  vec3 tone=mix(vec3(.84,1.,.95),vec3(1.05,.97,.88),k)*(.84+.16*b.y-.10*b.x);
  vec3 w=paper(b)*(flap>0.?1.03:.90+.10*smoothstep(px,-px,low));
  w*=1.-.24*smoothstep(.05,.0,low)*step(0.,low)*step(flap,0.);
  w*=1.-.36*smoothstep(-.06,.012,flap)*step(flap,0.);
  w*=1.-.14*smoothstep(.022,.0,flap)*step(0.,flap);
  w=seal(w*tone,b-vec2(0.,-.06),tone,px);
  vec3 e=board(b,bd,min(abs(flap),flap<0.?abs(low):9.),px);
  // the change crosses the letter from left to right
  vec2 cell=floor(b/.05),in2=abs(fract(b/.05)-.5);
  float t=k*1.18-.08-.68*dot((cell+.5)*.05/vec2(2.,2.*H)+.5,vec2(.75,.25))-.32*h1(cell+7.);
  e=mix(e,w,step(max(in2.x,in2.y),smoothstep(.0,.10,t)*.51));
  e+=MINT*.55*exp(-abs(t)*30.)*min(1.,6.*k*(1.-k));
  return mix(c,e,smoothstep(px,-px,bd));
}`},
blueprint:{
shots:{title:[.45,-.155,.185,0],card:[0,-1.5,.2,.2],numbers:[.66,.27,.080,.35],versus:[.60,.22,.075,.5],cards:[.70,.30,.058,.7],shot:[.70,-.04,.105,.85],list:[.70,.25,.075,1],credits:[.70,-.20,.075,1]},
phone:{title:[0,.13,.095,0],numbers:[.13,.35,.040,.35],versus:[.12,.26,.055,.5],cards:[.13,.40,.036,.7],shot:[.12,.36,.045,.85],list:[.12,.32,.05,1],credits:[0,-.36,.06,1]},
code:`
// A house. Mood 0 is the drawing, 1 the building at dusk with its lights on; between them it is built from the ground up.
vec3 BC(int i){return i==0?vec3(0.,0.,.04):i==1?vec3(-.45,.15,.42):i==2?vec3(.35,-.05,1.13):i==3?vec3(.35,-.05,1.50):i==4?vec3(-.95,.45,1.00):i==5?vec3(1.62,-.62,.42):vec3(1.62,.52,.42);}
vec3 BH(int i){return i==0?vec3(2.35,1.65,.04):i==1?vec3(1.05,.75,.34):i==2?vec3(1.45,.68,.33):i==3?vec3(1.56,.79,.04):i==4?vec3(.24,.24,.92):vec3(.028,.028,.34);}
// the nearest box on the way: t, and in id the box and the side that was hit (.1 x, .2 y, .3 z)
vec2 look(vec3 o,vec3 d){
  float t=1e3,id=-1.;
  for(int i=0;i<7;i++){
    vec3 m=1./d,n=m*(o-BC(i)),k=abs(m)*BH(i),a=-n-k,b=-n+k;
    float tn=max(max(a.x,a.y),a.z),tf=min(min(b.x,b.y),b.z);
    if(tn<tf&&tn<t&&tf>0.){t=tn;id=float(i)+(tn==a.x?.1:tn==a.y?.2:.3);}
  }
  return vec2(t,id);
}
// the windows: 1 on glass, 0 on frames and walls
float glass(vec3 w,float id){
  float b=floor(id),s=fract(id);
  if(s>.25)return 0.;
  if(b==2.){vec2 u=s<.15?vec2((w.y+.05)/.60,(w.z-1.13)/.24):vec2((w.x-.35)/1.34,(w.z-1.13)/.24);
    float n=s<.15?2.:6.;
    return step(max(abs(u.x),abs(u.y)),1.)*step(.05,.5-abs(fract((u.x*.5+.5)*n)-.5));}
  if(b==1.&&s>.15){vec2 u=vec2((w.x+.20)/.62,(w.z-.40)/.30);return step(max(abs(u.x),abs(u.y)),1.)*step(.05,.5-abs(fract((u.x*.5+.5)*3.)-.5));}
  return 0.;
}
float key(vec3 o,vec3 d){vec2 h=look(o,d);return h.y<0.?-3.:h.y*7.+glass(o+d*h.x,h.y)*3.;}
vec3 film(vec2 p){
  float k=C.w,px=1.25/R.y;
  float yaw=.66+.10*sin(T*.12)+M.x*.30+B*.12,pt=.50+.03*sin(T*.17)-M.y*.12;
  vec3 X=vec3(cos(yaw),sin(yaw),0.),F=vec3(-sin(yaw)*cos(pt),cos(yaw)*cos(pt),-sin(pt)),Y=cross(X,F);
  vec2 q=(p-C.xy)/C.z;vec3 o=X*q.x+Y*(q.y-.55)-F*30.;
  // the sheet
  vec3 blue=mix(vec3(.060,.225,.450),vec3(.040,.130,.285),k);
  vec3 c=blue*(1.10-.55*dot(p,p)*.55)*(.96+.08*fbm(p*7.)+.04*fbm(p*70.));
  vec3 g=o+F*(-o.z/F.z);vec2 gr=abs(fract(g.xy*2.+.5)-.5)/2.,g5=abs(fract(g.xy*.4+.5)-.5)/.4;
  float gw=px/C.z,fade=exp(-dot(q,q)*.020);
  c+=vec3(.35,.55,.80)*(1.-.75*k)*fade*(.16*smoothstep(gw*1.5,0.,min(gr.x,gr.y))+.20*smoothstep(gw*1.6,0.,min(g5.x,g5.y)));
  // light from the windows on the ground
  c+=vec3(1.,.72,.38)*.42*k*k*exp(-length((g.xy-vec2(.3,-1.6))*vec2(.55,.95))*1.5);
  // dimension lines beside the house
  vec3 white=vec3(.93,.965,1.);
  vec2 e=vec2(abs(g.x)-2.35,abs(g.y+2.35)),f=vec2(abs(g.y)-1.65,abs(g.x-3.05));
  float dim=max(smoothstep(gw,0.,e.y)*step(e.x,.12),smoothstep(gw,0.,abs(e.x))*step(e.y,.16));
  dim=max(dim,max(smoothstep(gw,0.,f.y)*step(f.x,.12),smoothstep(gw,0.,abs(f.x))*step(f.y,.16)));
  c=mix(c,white,dim*.75*(1.-k));
  // three trees: circles on the drawing, dark crowns at dusk
  vec2 h=look(o,F);
  for(int i=0;i<3;i++){
    vec3 s=i==0?vec3(-2.9,.9,.95):i==1?vec3(-2.2,2.5,1.15):vec3(2.6,2.3,1.0);float r=i==0?.62:i==1?.80:.66;
    vec3 a=s-o;float t=dot(a,F),l=length(a-F*t);if(t>h.x&&h.y>=0.)continue;
    vec2 tr=vec2(dot(o-s,X),dot(o-s,Y));
    float trunk=step(abs(tr.x),.02)*step(tr.y,0.)*step(-s.z*cos(pt),tr.y),up=smoothstep(.15,.6,k);
    c=mix(c,white,max(smoothstep(gw,0.,abs(l-r)),trunk*step(r,l))*.7*(1.-up));
    c=mix(c,mix(vec3(.030,.095,.150),vec3(.10,.20,.26),clamp(.5+.6*tr.y/r-.3*tr.x/r,0.,1.))*(.85+.4*fbm(tr*9.)),smoothstep(gw,-gw,l-r)*up*.94);
    c=mix(c,vec3(.03,.07,.11),trunk*step(r,l)*up);
  }
  if(h.y<0.)return c;
  vec3 w=o+F*h.x;float b=floor(h.y),s=fract(h.y),gl=glass(w,h.y),a=key(o,F);
  float ln=step(.5,abs(a-key(o+X*gw,F))+abs(a-key(o+Y*gw,F)));
  // as drawn: white lines, thin hatching on the side in shade
  float hat=smoothstep(.62,.80,abs(fract((w.x+w.y+w.z)*9.)-.5)*2.)*smoothstep(.02,.004,gw);
  vec3 plan=c*(s>.25?1.10:.92)+white*(s<.15?.10*hat:0.)+white*.05*gl;
  plan=mix(plan,white,ln*.92);
  // as built
  float sun=s>.25?.80:s>.15?.50:.30,ao=b<.5?1.-.42*smoothstep(.5,.0,max(abs(w.x+.1)-1.4,abs(w.y)-.85)):.72+.28*smoothstep(.0,.35,w.z-(b==2.?.75:.08));
  vec3 wall=mix(vec3(.34,.46,.66),vec3(.98,.86,.80),sun)*sun*1.25*ao;
  if(b<.5)wall*=vec3(.62,.66,.74);
  if(b==2.&&s<.25||b==1.&&s>.15)wall+=vec3(1.,.66,.34)*.10;
  vec2 pool=abs(w.xy-vec2(-1.35,-1.12))-vec2(.72,.30);
  if(b<.5&&s>.25){wall+=vec3(1.,.70,.36)*.34*exp(-length((w.xy-vec2(-.1,-.75))*vec2(.7,1.6))*1.3);
    wall=mix(wall,vec3(.14,.42,.56)+.10*n2(w.xy*vec2(9.,22.)+T*.5),step(max(pool.x,pool.y),0.));}
  vec3 room=vec3(1.,.76,.42)*(.80+.30*smoothstep(.0,.5,fract(w.z*1.4))+.18*n2(w.xy*3.));
  wall=mix(wall,room,gl);
  float top=k*2.35-.12,built=smoothstep(.012,-.012,w.z-top);
  vec3 r=mix(plan,wall,built);
  return r+vec3(1.,.82,.50)*exp(-abs(w.z-top)*26.)*.8*smoothstep(0.,.08,k)*smoothstep(1.,.92,k);
}`},
watch:{
shots:{title:[.44,.025,.40,.0],card:[0,-1.7,.5,.3],numbers:[.96,.0,.50,.4],versus:[.62,.26,.17,.6],cards:[.80,.40,.17,.75],shot:[.86,.0,.34,.85],list:[.86,.24,.24,1],credits:[.93,.0,.38,1]},
phone:{title:[0,.20,.25,0],numbers:[.15,.39,.085,.4],versus:[.13,.29,.12,.6],cards:[.14,.42,.09,.75],shot:[.15,.38,.10,.85],list:[.14,.35,.11,1],credits:[0,-.42,.17,1]},
code:`
// The movement of a watch. Mood 0 the wheels hang apart over the plate, 1 they are in place and drive each other.
const float TAU=6.28318;
// distance to a wheel: teeth outside, a rim, spokes and a hub
float wheel(vec2 q,float r,float n,float an,float sp){
  float l=length(q),a=atan(q.y,q.x)-an,o=l-r-.011*clamp(cos(a*n)*2.2,-1.,1.);
  float gap=max(max(.30*r-l,l-.78*r),.045*r+.006-abs(sin(a*sp*.5))*l*2./sp);
  return max(o,-gap);
}
vec3 part(vec3 c,vec2 q,float r,float n,float an,float sp,float up,float px,vec3 tone){
  float l=length(q);
  if(l>r+.16)return c;
  vec2 sh=vec2(-.030,.045)*(.45+up);
  c*=1.-.62*smoothstep(.02+.05*up,-.02-.03*up,wheel(q+sh,r,n,an,sp));
  float d=wheel(q,r,n,an,sp);
  if(d>px)return c;
  float rel=(wheel(q+vec2(-.006,.008),r,n,an,sp)-d)/.010,a=atan(q.y,q.x);
  float brush=.62+.38*pow(max(.5+.5*cos(2.*a-2.1),0.),2.)+.10*(n2(vec2(l*170.,3.))-.5);
  vec3 m=tone*brush+tone*.10*smoothstep(.80*r,.79*r,l);
  m*=1.-.25*smoothstep(.006,.0,abs(l-.86*r));
  m+=(rel>0.?vec3(1.,.92,.74)*.55:vec3(-.42))*abs(rel)*smoothstep(-.016,-.002,d);
  return mix(c,m,smoothstep(px,-px,d));
}
// a ruby in a gold ring
vec3 ruby(vec3 c,vec2 q,float px){
  float l=length(q);
  c*=1.-.5*smoothstep(.075,.045,length(q+vec2(-.008,.012)));
  c=mix(c,vec3(.93,.74,.42)*(.55+.55*dot(normalize(q+.0001),vec2(-.6,.8))*.6+.2),smoothstep(px,-px,l-.052));
  vec3 r=mix(vec3(.62,.03,.10),vec3(.95,.20,.26),smoothstep(.04,-.03,q.y*.8+q.x*.4))+.75*smoothstep(.012,.0,length(q-vec2(-.013,.015)));
  c=mix(c,r,smoothstep(px,-px,l-.036));
  return mix(c,vec3(.12,.05,.05),smoothstep(px,-px,l-.009));
}
vec3 screw(vec3 c,vec2 q,float an,float px){
  float l=length(q);vec2 u=mat2(cos(an),-sin(an),sin(an),cos(an))*q;
  c*=1.-.5*smoothstep(.052,.030,length(q+vec2(-.006,.009)));
  vec3 m=mix(vec3(.10,.17,.42),vec3(.38,.55,.95),smoothstep(-.04,.04,q.y-q.x));
  m=mix(m,vec3(.02,.03,.07),smoothstep(px,-px,abs(u.x)-.006));
  return mix(c,m,smoothstep(px,-px,l-.036));
}
// the next wheel of the train turns so that its teeth fall between the teeth of the one before
float mesh(float an,float n,float n2_,float th){return th+3.14159+(n*(th-an)-3.14159)/n2_;}
vec3 film(vec2 p){
  float k=C.w,far=1.-k,px=1.3/(R.y*C.z);
  vec2 q=(p-C.xy)/C.z+M*vec2(-.05,-.05);
  vec3 c=mix(vec3(.050,.052,.058),vec3(.135,.130,.125),exp(-length(p-vec2(.35,.30))*1.7))*(.95+.10*n2(p*300.));
  float l=length(q),a=atan(q.y,q.x);
  c*=1.-.6*smoothstep(1.42,1.05,length(q+vec2(-.04,.07)));
  // the case
  float ring=max(.5+.5*cos(2.*a-2.2),0.),ed=smoothstep(1.02,1.17,l);
  vec3 steel=mix(vec3(.16,.165,.18),vec3(.80,.81,.83),pow(ring,2.5)*(.35+.65*sin(ed*3.14159)))+.05*n2(vec2(a*3.,l*90.));
  c=mix(c,steel,smoothstep(px,-px,l-1.17));
  c=mix(c,vec3(.02),smoothstep(px,-px,l-1.03));
  // the plate, with stripes across it
  float st=fract((q.x*.82+q.y*.57)*5.5);
  vec3 pl=vec3(.200,.203,.215)*(.72+.42*st)*(1.05-.30*l)+.022*n2(vec2(q.x*.82+q.y*.57,q.x*.57-q.y*.82)*vec2(190.,9.));
  pl*=1.-.5*smoothstep(.80,1.0,l);
  c=mix(c,pl,smoothstep(px,-px,l-1.));
  if(l>1.75)return c;
  // the train
  float sp=1.+.62*far,w=T*.32+.07*sin(T*6.2832)*k;
  float a0=w,a1=mesh(a0,48.,30.,-1.08),a2=mesh(a1,30.,24.,-2.79),a3=mesh(a0,48.,36.,-.09),a4=mesh(a3,36.,18.,-1.31);
  vec2 c0=vec2(-.36,.34),c1=c0+.65*vec2(cos(-1.08),sin(-1.08)),c2=c1+.45*vec2(cos(-2.79),sin(-2.79)),c3=c0+.70*vec2(cos(-.09),sin(-.09)),c4=c3+.45*vec2(cos(-1.31),sin(-1.31)),c5=vec2(.30,-.50);
  vec3 brass=vec3(.90,.69,.38),rose=vec3(.88,.60,.45),grey=vec3(.62,.63,.66);
  c=screw(c,q-vec2(.80,.42),.6,px);c=screw(c,q-vec2(-.86,-.02),2.1,px);c=screw(c,q-vec2(-.18,-.86),1.2,px);c=screw(c,q-vec2(.22,.88),2.7,px);
  c=part(c,q-c0*sp,.40,48.,a0,5.,far,px,brass);
  c=part(c,q-c2*sp,.20,24.,a2,4.,far,px,rose);
  c=part(c,q-c3*sp,.30,36.,a3,5.,far,px,brass);
  c=part(c,q-c1*sp,.25,30.,a1,5.,far*1.3,px,rose);
  c=part(c,q-c4*sp,.15,18.,a4,4.,far*1.3,px,grey);
  c=ruby(c,q-c0*sp,px);c=ruby(c,q-c1*sp,px);c=ruby(c,q-c2*sp,px);c=ruby(c,q-c3*sp,px);
  // the balance swings over the rest, on its blue spring
  vec2 v=q-c5*sp;float bl=length(v),sw=1.5*sin(T*4.4),ba=atan(v.y,v.x);
  if(bl<.46){
    float up=.35+far;vec2 sv=v+vec2(-.030,.045)*(.45+up);
    float d=min(abs(bl-.27)-.026,max(abs(sin(ba-sw))*bl-.018,bl-.27)),ds=min(abs(length(sv)-.27)-.026,max(abs(sin(atan(sv.y,sv.x)-sw))*length(sv)-.018,length(sv)-.27));
    c*=1.-.55*smoothstep(.03+.03*up,-.02,ds);
    float tw=fract((bl-.05)/.022-(ba+.30*sw*(1.-bl/.2))/TAU);
    c=mix(c,vec3(.30,.48,.92),smoothstep(.22,.10,abs(tw-.5))*step(.055,bl)*step(bl,.19)*.9);
    vec3 m=vec3(.95,.76,.44)*(.55+.50*pow(max(.5+.5*cos(2.*ba-2.1),0.),2.))+.25*smoothstep(.012,.0,abs(bl-.283));
    c=mix(c,m,smoothstep(px,-px,d));
    c=ruby(c,v,px);
  }
  return c;
}`},
vinyl:{
shots:{title:[.56,-.04,.47,0],card:[0,-2.,.62,.12],numbers:[.98,-.02,.56,.3],versus:[.62,.19,.24,.45],cards:[.72,.40,.20,.6],shot:[.86,-.02,.40,.75],list:[.86,.28,.30,.85],credits:[.92,-.04,.37,1]},
phone:{title:[.02,.17,.25,0],numbers:[.15,.40,.085,.3],versus:[.12,.26,.13,.45],cards:[.15,.42,.10,.6],shot:[.16,.38,.10,.75],list:[.15,.34,.12,.85],credits:[.2,-.40,.13,1]},
code:`
// A record that plays. The mood is where the needle is: 0 beside the first groove, 1 at the end of the side.
vec3 film(vec2 p){
  float k=C.w,px=1.3/(R.y*C.z);
  vec2 q=(p-C.xy)/C.z;float l=length(q),a=atan(q.y,q.x);
  // the deck: painted wood in window light
  float win=smoothstep(.0,.05,abs(fract((p.x*.8+p.y*.45)*1.15+.32)-.5)-.09);
  vec3 c=vec3(.905,.875,.815)*(1.03-.10*dot(p,p))*(.985+.03*fbm(p*vec2(3.,60.)))+vec3(.050,.042,.022)*win;
  c*=1.-.40*smoothstep(1.26,1.0,length(q+vec2(-.05,.08)));
  // the platter
  float shine=max(.5+.5*cos(2.*a-2.),0.);
  vec3 alu=mix(vec3(.50,.50,.50),vec3(.96,.955,.94),pow(shine,1.6));
  alu*=1.-.55*smoothstep(.12,.05,length(vec2((fract(a*19.0986)-.5)*.32,(l-1.052)*6.5)));
  c=mix(c,alu,smoothstep(px,-px,l-1.085));
  c*=1.-.6*smoothstep(1.03,1.0,l)*step(1.,l);
  // the record: grooves, the gaps between the songs, and light that lies across them
  float wob=.004*sin(a-T*1.6),r=l+wob,fine=smoothstep(.010,.003,px);
  float gap=0.;gap=max(gap,smoothstep(.007,.003,abs(r-.845)));gap=max(gap,smoothstep(.007,.003,abs(r-.700)));gap=max(gap,smoothstep(.007,.003,abs(r-.585)));gap=max(gap,step(r,.435));gap=max(gap,step(.965,r));
  float gr=mix(.5,n2(vec2(r*420.,1.))*.6+n2(vec2(r*150.,5.))*.4,.35+.65*fine);
  float s1=pow(abs(cos(a-1.05+.05*sin(T*1.6))),26.),s2=pow(abs(cos(a-2.35)),60.);
  vec3 v=vec3(.040,.040,.046)+vec3(.030)*gr*(1.-gap);
  v+=(vec3(.62,.63,.68)*s1+vec3(.30,.31,.36)*s2)*(.25+.75*gr)*(1.-.7*gap)*smoothstep(.30,.75,l);
  v+=.10*smoothstep(.012,.0,abs(l-.990));
  c=mix(c,v,smoothstep(px,-px,l-1.));
  // the label turns
  float an=-T*1.6;vec2 u=mat2(cos(an),-sin(an),sin(an),cos(an))*q;
  vec3 lab=mix(vec3(.130,.235,.760),vec3(.945,.915,.850),smoothstep(-px,px,u.y));
  lab=mix(lab,vec3(.130,.235,.760),smoothstep(px,-px,length(u-vec2(0.,.165))-.055));
  lab*=.93+.10*fbm(u*30.);lab*=1.-.18*smoothstep(.006,.0,abs(l-.285));
  c=mix(c,lab,smoothstep(px,-px,l-.335));
  c=mix(c,vec3(.75)*(.6+.6*smoothstep(.02,-.02,q.x-q.y)),smoothstep(px,-px,l-.022));
  // the arm: from its pivot P to the needle
  vec2 P=vec2(-.58,1.36);float D=length(P),A=1.53,rn=mix(1.02,.44,k),th=atan(-P.y,-P.x)-acos((D*D+A*A-rn*rn)/(2.*D*A))-.0016*sin(T*1.6);
  vec2 d=vec2(cos(th),sin(th)),n=vec2(-d.y,d.x);
  for(int i=0;i<2;i++){
    vec2 w=q-P+(i==0?vec2(-.045,.085):vec2(0.));float x=dot(w,d),y=dot(w,n);
    float tube=max(abs(y)-.017,max(-x-.30,x-A+.13)),wt=max(abs(y)-.075,abs(x+.27)-.085);
    // the head is turned a little towards the middle
    vec2 h=vec2(x-A+.055,y+.012);h=mat2(cos(.36),-sin(.36),sin(.36),cos(.36))*h;
    float head=max(abs(h.y)-.040,abs(h.x)-.105),lift=max(abs(h.y+.075)-.007,abs(h.x-.02)-.03);head=min(head,max(lift,-9.));
    float base=length(w)-.17,all=min(min(tube,wt),min(head,base));
    if(i==0){c*=1.-.42*smoothstep(.035,-.025,all);continue;}
    vec3 st=mix(vec3(.45),vec3(1.),smoothstep(.017,-.012,abs(y-.004)));
    float ba=atan(w.y,w.x);
    c=mix(c,mix(vec3(.55),vec3(.97),pow(max(.5+.5*cos(2.*ba-2.),0.),1.6))*(1.-.3*smoothstep(.008,.0,abs(length(w)-.125))),smoothstep(px,-px,base));
    c=mix(c,st*vec3(.97,.965,.95),smoothstep(px,-px,tube));
    c=mix(c,vec3(.075,.075,.085)+.28*smoothstep(.03,.0,abs(y-.03)),smoothstep(px,-px,wt));
    c=mix(c,vec3(.075,.075,.085)+.14*smoothstep(.02,.0,abs(h.y-.015)),smoothstep(px,-px,head));
    c=mix(c,vec3(.15,.27,.85),smoothstep(px,-px,max(abs(h.y)-.040,abs(h.x-.088)-.017)));
  }
  return c;
}`},
deep:{
shots:{title:[.44,.13,.19,0],card:[0,-1.4,.3,.3],numbers:[.84,.10,.25,.42],versus:[.60,.31,.068,.55],cards:[.76,.37,.055,.7],shot:[.72,.14,.14,.8],list:[.74,.33,.075,.9],credits:[.62,.16,.14,1]},
phone:{title:[.0,.27,.115,0],numbers:[.17,.20,.055,.42],versus:[.12,.31,.055,.55],cards:[.16,.42,.035,.7],shot:[.13,.40,.04,.8],list:[.13,.37,.05,.9],credits:[.0,-.30,.05,1]},
code:`
// The sea. The mood is the depth: 0 under the surface in daylight, 1 where the only light comes from the animals.
const vec3 WARM=vec3(1.,.74,.44);
// the light of one jellyfish; q is measured from the middle of its bell, which is 2 wide
vec3 jelly(vec2 q,float px,vec3 cool){
  float s=sin(T*1.25),w=1.-.10*s,h=.82+.08*s;
  q.y-=.05*s;q.x+=.07*sin(T*.45+q.y*.8)*min(q.y,0.);
  vec2 b=q/vec2(w,h);float r=length(b),low=-.19+.030*cos(b.x*21.);
  float side=1.-1.6*b.y*b.y*step(b.y,0.);
  float d=q.y>0.?r-1.:max(abs(b.x)-side,low-q.y);
  vec3 c=cool*.20*exp(-max(length(q-vec2(0.,.1))-.7,0.)*2.3)+WARM*.10*exp(-dot(q-vec2(0.,.2),q-vec2(0.,.2))*1.6);
  // threads from the edge of the bell
  float t=-(q.y+.12);
  if(t>0.&&abs(q.x)<2.2){
    float on=smoothstep(.0,.16,t);
    for(int i=0;i<9;i++){
      float f=float(i),len=2.0+1.9*h1(vec2(f,2.3)),x=(-.90+.225*f)*w*(1.-.10*t)+(.02+.085*t)*sin(t*1.7-T*1.05+f*2.1);
      float e=abs(q.x-x),z=smoothstep(len,.1,t)*on;
      c+=cool*z*(.62*smoothstep(.011+px,.0,e)+.13*exp(-e*22.));
    }
    // three soft arms from its middle
    for(int i=0;i<3;i++){
      float f=float(i),x=(-.20+.20*f)*(1.+.2*t)+(.03+.07*t)*sin(t*1.4-T*.9+f*1.9),wd=.115*smoothstep(2.5,.0,t)*(.55+.75*n2(vec2(t*6.-T*.5,f*7.)));
      float e=abs(q.x-x);
      c+=(cool*.30+WARM*.16)*smoothstep(wd,wd*.2,e)*on*smoothstep(2.5,.6,t)*(.7+.5*n2(vec2(q.x*30.,t*9.-T*.4)));
    }
  }
  float m=smoothstep(px*1.5,-px*1.5,d);
  float lon=asin(clamp(b.x/sqrt(max(1.-b.y*b.y,.03)),-1.,1.)),rib=smoothstep(.16,.0,abs(fract(lon*3.5+.5)-.5))*smoothstep(1.,.3,b.y);
  float rim=q.y>0.?pow(min(r,1.),5.):pow(min(abs(b.x)/max(side,.1),1.),5.)+.55*smoothstep(.07,.0,q.y-low);
  vec3 body=cool*(.13+.62*rim+.13*rib+.18*smoothstep(.2,1.,b.y));
  for(int i=0;i<4;i++){float f=float(i)-1.5;vec2 g=(q-vec2(f*.27,.26-.045*f*f))/vec2(.115,.135);body+=WARM*(.70*exp(-dot(g,g)*1.5)+.35*smoothstep(.45,.0,abs(length(g)-.85)));}
  return c+body*m;
}
vec3 small(vec2 q,float f,vec3 cool){
  float s=sin(T*1.5+f*2.),w=1.-.12*s;vec2 b=q/vec2(w,.8+.1*s);float r=length(b),t=-q.y;
  vec3 c=cool*.10*exp(-dot(q,q)*.7);
  c+=(cool*(.16+.55*pow(min(r,1.),4.))+WARM*.65*exp(-dot(q-vec2(0.,.3),q-vec2(0.,.3))*9.))*smoothstep(1.05,.95,r)*smoothstep(-.12,-.02,q.y);
  if(t>0.)c+=cool*.42*pow(max(.5+.5*cos(q.x*12.+1.2*sin(t*1.8-T+f)),0.),7.)*smoothstep(1.,.6,abs(q.x+.15*sin(t*1.5-T*.8+f)))*smoothstep(2.6,.1,t);
  return c;
}
vec3 film(vec2 p){
  float k=C.w,day=pow(1.-k,1.6),v=p.y+.5;
  vec3 up=mix(vec3(.010,.050,.078),vec3(.160,.520,.590),day),dn=mix(vec3(.003,.013,.026),vec3(.006,.120,.180),day);
  vec3 c=mix(dn,up,v*v*.8+.2*v);
  // daylight: shafts from one place above the water
  vec2 s=p-vec2(.30,.86);float an=atan(s.x,-s.y),ra=n2(vec2(an*9.+T*.05,T*.09))*n2(vec2(an*23.-T*.06,4.+T*.06));
  c+=vec3(.42,.80,.78)*day*ra*exp(-length(s)*1.15)*1.5;
  c+=vec3(.70,.95,.90)*day*.42*exp(-length(s*vec2(.75,1.))*2.6);
  // the surface from below
  float sf=p.y-.385-k*2.2+.012*sin(p.x*5.+T*.6);
  if(sf>-.02){float z=.11/(sf+.045);vec2 u=vec2((p.x-.30)*z*3.4,z*2.6+T*.25);float ca=1.-abs(2.*n2(u+.8*n2(u*1.7+T*.2))-1.);
    c=mix(c,c*.9+vec3(.60,.90,.88)*(.10+.75*pow(ca,5.)),smoothstep(-.02,.06,sf)*day);}
  // specks; they rush past while the camera goes down
  for(int i=0;i<3;i++){
    float f=float(i),sc=9.+9.*f;vec2 g=p*sc+vec2(f*3.7+.25*sin(T*.2+f),-k*(34.-6.*f)+T*.10),id=floor(g);float h=h1(id+f*17.);
    vec2 o=fract(g)-.5-(vec2(h1(id+3.1),h1(id+8.4))-.5)*.7;
    c+=vec3(.55,.85,.90)*step(.72,h)*smoothstep(.075,.0,length(o))*(.10+.24*h1(id+5.))*(.55+.45*day);
  }
  vec3 cool=mix(vec3(.30,.78,.95),vec3(.70,.95,.96),day);
  // others, far away
  for(int i=0;i<6;i++){
    float f=float(i),z=mix(.018,.045,h1(vec2(f,3.3)));
    vec2 o=vec2((h1(vec2(f,1.1))-.5)*1.9+.03*sin(T*.13+f),mod(h1(vec2(f,7.7))*1.7+T*.008+k*1.1,1.7)-.85+.01*sin(T*.7+f));
    vec2 q=(p-o)/z;if(abs(q.x)<2.6&&q.y<2.4&&q.y>-3.)c+=small(q,f,cool)*(.28+.20*z/.045)*smoothstep(-.10,.15,o.x);
  }
  vec2 q=(p-C.xy)/C.z;
  if(abs(q.x)<4.&&q.y<3.8&&q.y>-5.)c+=jelly(q,1.3/(R.y*C.z),cool)*(.80+.20*k);
  return c;
}`},
dojo:{
shots:{title:[.40,.10,1,0],card:[0,.9,.8,1],numbers:[.74,.30,.62,0],versus:[.52,.33,.42,0],cards:[-.70,.40,.5,0],shot:[.75,.35,.5,0],list:[.78,.24,.8,0],credits:[0,.12,1.15,0]},
phone:{card:[0,.9,.46,1]},
code:`
float ridge(float x,float s){return fbm(vec2(x*1.5+s,s*3.1))*.62+.24*(1.-abs(2.*n2(vec2(x*2.3+s*2.,s))-1.))+.05*fbm(vec2(x*16.,s));}
vec3 film(vec2 p){
  float fib=fbm(p*vec2(9.,60.))*.5+fbm(p.yx*vec2(14.,90.)+7.)*.5,blot=fbm(p*3.1+2.);
  vec3 paper=vec3(.958,.956,.940)-.040*fib-.022*blot,ink=vec3(.075,.080,.092);
  vec3 c=paper;
  // the sun: one press of red pigment
  float sr=.235*C.z,sd=length(p-C.xy)+(fbm(p*26.)-.5)*.006;
  vec3 red=vec3(.800,.115,.090)*(.93+.16*fbm(p*7.))+.10*smoothstep(.62,.8,fbm(p*vec2(60.,50.)));
  c=mix(c,c*red/.93,smoothstep(sr+.0025,sr-.0025,sd)*(1.-smoothstep(.0,.5,C.w)));
  // ink mountains: dark at the ridge, washed out into mist below
  float low=1.-.9*smoothstep(0.,1.,C.w);
  for(int i=0;i<4;i++){
    float f=float(i),x=p.x+M.x*.008*f-C.x*(.10+.13*f);
    float side=.10+.26*exp(-pow((p.x-C.x-.12+.22*f)*(1.7+.2*f),2.));
    float h=-.47-.055*f+(ridge(x,f*4.7+2.3)*(.62-.07*f)+.09)*(.42+side*2.1)*(.35+.65*low);
    float d=h-p.y+(fbm(p*vec2(40.,24.)+f)-.5)*.010;
    float wash=.30+.70*exp(-d*(7.-f*.9)),grain=.62+.62*fbm(vec2(x*7.+d*9.,d*5.+f*3.));
    float edge=smoothstep(-.0016,.0030+.004*f,d);
    float dens=edge*wash*grain*(.20+.215*f);
    float mist=smoothstep(.10,.34,d+.10*(fbm(vec2(x*2.6+T*.018,f))-.5));
    c=mix(c,paper*.985,edge*(.55+.35*mist)*(1.-.12*f));
    c=mix(c,ink,clamp(dens*(1.-.80*mist),0.,.93));
  }
  // one pine on the near ridge
  vec2 b=(p-vec2(C.x-.215,-.262+.02*C.y))/.92;
  if(C.w<.5&&C.z>.9&&C.x>.1){
    float tx=.028*sin(b.y*17.+.5)+.10*b.y,w=.0105*(1.-b.y*2.1)+.002*fbm(b*70.);
    float tr=smoothstep(.0015,-.0015,max(abs(b.x-tx)-w,max(-.16-b.y,b.y-.300)))*smoothstep(-.13,.02,b.y);
    float br=smoothstep(.0014,-.0012,max(abs(b.y-.135-.30*(b.x-tx)*step(tx,b.x)+.10*(b.x-tx)*step(b.x,tx))-.0042,max(-.105-b.x,b.x-.155)));
    float lf=0.;
    for(int j=0;j<6;j++){float f=float(j);
      vec2 o=j==0?vec2(.050,.315):j==1?vec2(-.040,.262):j==2?vec2(.130,.232):j==3?vec2(-.100,.162):j==4?vec2(.165,.172):vec2(.030,.212);
      vec2 s=j==0?vec2(.084,.032):j==1?vec2(.074,.027):j==2?vec2(.074,.027):j==3?vec2(.070,.024):j==4?vec2(.052,.016):vec2(.052,.016);
      vec2 e=(b-o-vec2(.0015*sin(T*.8+f),0.))/s;e.y=e.y<0.?e.y*2.0:e.y;
      float q=length(e)+(fbm(b*vec2(60.,85.)+f)-.5)*.85;
      lf=max(lf,smoothstep(1.02,.86,q)*(.80+.25*fbm(b*110.)));}
    c=mix(c,ink,clamp(max(max(tr,br)*.93,lf),0.,.96));
  }
  // three birds
  for(int j=0;j<3;j++){float f=float(j);vec2 o=p-vec2(C.x-.36+.052*f+.006*T*.2,.315+.026*sin(f*2.2))-vec2(0.,.0);float s=.016+.005*f;
    float w=abs(o.x)/s,yy=(1.0+.25*sin(T*2.+f*2.))*s*(sqrt(max(w,0.))-.62*w);
    c=mix(c,ink,smoothstep(.0021,.0006,abs(o.y-yy))*step(w,1.)*.85*(1.-C.w)*step(.1,C.x)*step(.9,C.z));}
  // the brush circle paints itself
  if(C.w>.01){
    vec2 q=(p-vec2(0.,.005))*.8/C.z;float a=fract((atan(q.x,q.y)+2.55)/6.28318),r=length(q*vec2(.80,1.));
    float R0=.338+.012*sin(a*9.)+.010*a,w=.027*(1.15-.62*a)*smoothstep(0.,.03,a)*(1.+.25*fbm(vec2(a*20.,3.)));
    float d=(r-R0)/w,hair=n2(vec2(d*9.+30.,a*7.))*.6+n2(vec2(d*15.,a*11.))*.4;
    float dry=smoothstep(.12,.95,a),s=smoothstep(1.,.86,abs(d)+(fbm(p*50.)-.5)*.25)*smoothstep(dry*.62-.10,dry*.62+.12,hair);
    c=mix(c,ink,s*step(a,C.w*.965)*(.95-.12*dry));
    float sp=smoothstep(.0045,.003,length(q-vec2(-.40,-.35)))+smoothstep(.003,.0018,length(q-vec2(-.425,-.31)));
    c=mix(c,ink,min(sp,1.)*.85*step(.9,C.w));
  }
  return c;
}`}
};
