// The film sets. Each one is a fragment shader, film(p), and a camera position for each slide type.
// phone: camera positions for an upright screen, where the usual ones do not fit.
// p: screen position, height 1, centre 0. C: camera (x, y, zoom, mood). T: seconds. M: pointer. B: 1 at a cut, then falls to 0.
// Mood by film: airmail 0 sealed at night, 1 open at dawn. circuit 0 electronics, 1 email.
// deep 0 under the surface, 1 far down.
// dojo 0 the mountains, .5 the open hall, .75 a paper sheet let down, 1 a brush circle on it.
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
shots:{title:[.40,.10,1,0],card:[0,-.02,1.3,1],numbers:[.66,.12,1,.5],versus:[.56,.27,.56,.5],cards:[.54,.36,.52,.5],shot:[.62,.12,1,.5],list:[.60,.31,.54,.5],credits:[0,-.014,1.54,.75]},
phone:{card:[0,.03,.66,1],numbers:[.10,.38,.34,.5],versus:[.06,.28,.44,.5],cards:[.08,.40,.30,.5],shot:[.06,.36,.40,.5],list:[.06,.35,.40,.5],credits:[0,-.015,.90,.75]},
code:`
float ridge(float x,float s){return fbm(vec2(x*1.5+s,s*3.1))*.62+.24*(1.-abs(2.*n2(vec2(x*2.3+s*2.,s))-1.))+.05*fbm(vec2(x*16.,s));}
// the mountains and the sun; L is the place and the size of the sun
vec3 land(vec2 p,vec3 L,vec3 paper,vec3 ink){
  vec3 c=paper;
  // the sun: one press of red pigment
  float sr=.235*L.z,sd=length(p-L.xy)+(fbm(p*26.)-.5)*.006;
  vec3 red=vec3(.800,.115,.090)*(.93+.16*fbm(p*7.))+.10*smoothstep(.62,.8,fbm(p*vec2(60.,50.)));
  c=mix(c,c*red/.93,smoothstep(sr+.0025,sr-.0025,sd));
  // ink mountains: dark at the ridge, washed out into mist below
  for(int i=0;i<4;i++){
    float f=float(i),x=p.x+M.x*.008*f-L.x*(.10+.13*f);
    float side=.10+.26*exp(-pow((p.x-L.x-.12+.22*f)*(1.7+.2*f),2.));
    float h=-.47-.055*f+(ridge(x,f*4.7+2.3)*(.62-.07*f)+.09)*(.42+side*2.1);
    float d=h-p.y+(fbm(p*vec2(40.,24.)+f)-.5)*.010;
    float wash=.30+.70*exp(-d*(7.-f*.9)),grain=.62+.62*fbm(vec2(x*7.+d*9.,d*5.+f*3.));
    float edge=smoothstep(-.0016,.0030+.004*f,d);
    float dens=edge*wash*grain*(.20+.215*f);
    float mist=smoothstep(.10,.34,d+.10*(fbm(vec2(x*2.6+T*.018,f))-.5));
    c=mix(c,paper*.985,edge*(.55+.35*mist)*(1.-.12*f));
    c=mix(c,ink,clamp(dens*(1.-.80*mist),0.,.93));
  }
  // one pine on the near ridge
  vec2 b=(p-vec2(L.x-.215,-.262+.02*L.y))/.92;
  float near=smoothstep(.85,.95,L.z)*smoothstep(.1,.2,L.x);   // small suns, as on a phone, stand alone
  if(near>0.){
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
    c=mix(c,ink,clamp(max(max(tr,br)*.93,lf),0.,.96)*near);
  }
  // three birds
  for(int j=0;j<3;j++){float f=float(j);vec2 o=p-vec2(L.x-.36+.052*f+.006*T*.2,.315+.026*sin(f*2.2))-vec2(0.,.0);float s=.016+.005*f;
    float w=abs(o.x)/s,yy=(1.0+.25*sin(T*2.+f*2.))*s*(sqrt(max(w,0.))-.62*w);
    c=mix(c,ink,smoothstep(.0021,.0006,abs(o.y-yy))*step(w,1.)*.85*near);}
  return c;
}
// a training hall, in metres, seen from 1.5 m above the mats: 8 wide, 3.8 high, open to the mountains at its far end
vec3 film(vec2 p){
  float fib=fbm(p*vec2(9.,60.))*.5+fbm(p.yx*vec2(14.,90.)+7.)*.5,blot=fbm(p*3.1+2.);
  vec3 paper=vec3(.958,.956,.940)-.040*fib-.022*blot,ink=vec3(.075,.080,.092);
  if(C.w<.002)return land(p,C.xyz,paper,ink);
  // from 0 to .5 the camera moves back from the mountains into the hall
  float in1=smoothstep(0.,.5,C.w),far=.21*C.z,hs=far*(1.+5.*(1.-in1)*(1.-in1)),zb=.9/hs,px=1.5/(R.y*hs);
  vec2 v=C.xy+M*.010,b=(p-v)/hs+(vec2(n2(p*26.),n2(p*26.+9.))-.5)*.0016/hs;
  float t=min(min(4./abs(b.x),(b.y>0.?2.3:1.5)/max(abs(b.y),1e-4)),1.);
  vec3 c;
  if(t>=1.){
    if(abs(b.x)<2.2&&b.y<1.25){
      c=land(mix(p,(p-v)/(2.9*far)+vec2(.36,.05),in1),mix(C.xyz,vec3(.40,.10,1.),in1),paper,ink);
      c=mix(c,paper*.80,.75*smoothstep(-1.40-px,-1.40+px,-b.y-2.80));                       // the edge of the veranda
    }else{
      c=paper*(.90-.05*smoothstep(1.4,2.3,b.y));
      float x=abs(b.x),k=0.;
      k=max(k,.86*smoothstep(px,-px,abs(x-2.29)-.09)*step(b.y,1.42));                         // posts and lintel
      k=max(k,.86*smoothstep(px,-px,abs(b.y-1.34)-.09));
      k=max(k,.80*smoothstep(px,-px,abs(x-3.93)-.09));
      k=max(k,.62*smoothstep(px,-px,abs(b.y+1.42)-.08)*step(2.2,x));
      k=max(k,.55*smoothstep(px,-px,abs(fract(b.x/.16)-.5)*.16-.016)*step(1.56,b.y)*step(b.y,2.12)*step(x,2.2));  // the transom
      k=max(k,.62*smoothstep(px,-px,min(abs(b.y-1.56),abs(b.y-2.12))-.022)*step(x,2.2));
      // wooden swords on the left
      if(b.x<-2.4){
        k=max(k,.55*smoothstep(px,-px,abs(abs(b.x+3.11)-.36)-.028)*step(abs(b.y-.10),.62));
        for(int i=0;i<4;i++){
          float f=float(i),s=(b.x+3.11)/.60,y=b.y-(.55-.30*f)-.045*(1.-s*s);
          k=max(k,.90*smoothstep(px,-px,abs(y)-mix(.030,.017,.5+.5*s))*smoothstep(1.+px,1.-px,abs(s))*(1.-.8*smoothstep(px,-px,abs(s+.42)-.02)));
        }
      }
      // the members' name tags on the right
      if(b.x>2.4){
        vec2 g=vec2((b.x-2.60)/.145,(b.y+.42)/.56),id=floor(g),f=fract(g)-.5;
        k=max(k,.62*smoothstep(px,-px,abs(b.y-.72)-.025)*step(abs(b.x-3.11),.56));
        k=max(k,.62*smoothstep(px,-px,abs(b.y-.16)-.025)*step(abs(b.x-3.11),.56));
        if(id.x>=0.&&id.x<7.&&id.y>=0.&&id.y<2.){
          vec2 q=abs(f*vec2(.145,.56)+vec2(0.,.0))-vec2(.052,.20);float d=max(q.x,q.y);
          c=mix(c,vec3(.985,.975,.945),smoothstep(px,-px,d));
          k=max(k,.55*smoothstep(px*1.2,0.,abs(d)-.004));
          k=max(k,.75*smoothstep(px,-px,abs(f.x)*.145-.014)*step(abs(f.y),.26)*smoothstep(.42,.56,n2(vec2(f.y*26.+id.x*9.,id.y*5.+id.x))));
        }
      }
      c=mix(c,ink,k);
    }
  }else{
    vec3 P=vec3(b*t,t*zb);float d=zb-P.z,q=1.5*P.z/(.9*R.y),qz=q*P.z/1.5,k=0.,li=mix(.70,1.,smoothstep(0.,1.,t));
    if(abs(P.x)>3.999){
      // side walls: boards below, paper windows above
      qz=q*P.z/4.;float m=mod(d,1.8),post=min(m,1.8-m);
      c=paper*mix(.86,.92,li);
      if(P.y>-.62&&P.y<1.25){
        c=mix(c,vec3(.985,.982,.962),.85);
        vec2 g=abs(fract(vec2(d/.30,(P.y+.62)/.374))-.5)*vec2(.30,.374);
        k=max(k,.34*max(smoothstep(.138-qz,.150,g.x),smoothstep(.175-q,.187,g.y)));
      }else if(P.y<=-.62){k=.46+.10*n2(vec2(d*2.,P.y*30.));k=max(k,.62*smoothstep(.02+qz,.0,min(mod(d,.3),.3-mod(d,.3))));}
      k=max(k,.80*smoothstep(q,-q,min(abs(P.y+.62)-.045,abs(P.y-1.34)-.09)));
      k=max(k,.82*smoothstep(qz,-qz,post-.075));
    }else if(b.y<0.){
      // tatami mats with their cloth edges
      vec2 g=vec2(P.x/1.8+.5*mod(floor(d/.9),2.),d/.9),f=fract(g);
      float ez=min(f.y,1.-f.y)*.9,ex=min(f.x,1.-f.x)*1.8;
      c=mix(paper,vec3(.86,.855,.80),.55)*(.97+.05*h1(floor(g))+.05*(n2(vec2(P.x*3.,d*70.))-.5)*smoothstep(.03,.0,qz));
      k=.74*smoothstep(.040+qz,.040-qz,ez);k=max(k,.40*smoothstep(.008+q,.0,ex));
      c+=.10*exp(-d*.7)*smoothstep(3.2,1.2,abs(P.x));                                       // light from the open end
    }else{
      // ceiling: boards and beams
      float m=mod(d+.45,1.35);qz=q*P.z/2.3;c=paper*.80;
      k=max(.20+.10*n2(vec2(P.x*9.,d*.6)),.40*smoothstep(.012+q,.0,min(mod(P.x,.5),.5-mod(P.x,.5))));
      k=max(k,.84*smoothstep(qz,-qz,abs(m-.675)-.11));
    }
    c=mix(c,ink,k)*li;
  }
  // from .5 to .75 a sheet unrolls over the open end; to 1 a brush paints a circle on it
  float un=smoothstep(.5,.75,C.w);
  if(un>0.){
    float bot=mix(1.30,-1.12,un);vec2 q=vec2(abs(b.x)-2.36,max(b.y-1.36,bot-b.y));float d=max(q.x,q.y);
    if(b.y<1.36)c*=1.-.30*exp(-max(d,0.)*9.);
    c=mix(c,paper*1.035,smoothstep(px,-px,d));
    float ro=max(abs(b.x)-2.50,abs(b.y-bot)-.062);
    c=mix(c,ink*(1.+2.2*smoothstep(.05,.0,abs(b.y-bot-.025))),smoothstep(px,-px,ro));
    float pa=clamp((C.w-.75)*4.,0.,1.);
    if(pa>.01){
      vec2 o=(p-v-hs*vec2(0.,.11))/(3.22*hs);float a=fract((atan(o.x,o.y)+2.55)/6.28318),r=length(o*vec2(.80,1.));
      float R0=.338+.012*sin(a*9.)+.010*a,w=.027*(1.15-.62*a)*smoothstep(0.,.03,a)*(1.+.25*fbm(vec2(a*20.,3.)));
      float e=(r-R0)/w,hair=n2(vec2(e*9.+30.,a*7.))*.6+n2(vec2(e*15.,a*11.))*.4;
      float dry=smoothstep(.12,.95,a),s=smoothstep(1.,.86,abs(e)+(fbm(o*50.)-.5)*.25)*smoothstep(dry*.62-.10,dry*.62+.12,hair);
      c=mix(c,ink,s*step(a,pa*.965)*(.95-.12*dry));
    }
  }
  return c;
}
`}
};
