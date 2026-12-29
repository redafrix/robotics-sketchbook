/* A year in motion. Original screen-print illustrations, made of paths and mechanical linkages. */
(function(host) {
  'use strict';
  const ink='#242139', midnight='#312952', hazy='#615888', pale='#F9EFDA', ivory='#FFFAE9', coral='#FC684E',
  pink='#FAC3B4', sun='#FFCA52', rust='#B23F35', mint='#7DD3BC', sea='#257478', teal='#13525D', sky='#9CDBD1',
  lilac='#B6ADE0', azure='#3674CF', corn='#FCDF8B';
  const p=(d,fill=ink,a='')=>'<path d="'+d+'" fill="'+fill+'" '+a+'/>';
  const stroke=(d,c=ink,w=3,a='')=>p(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+a);
  const c=(x,y,r,f=ink,a='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+a+'/>';
  const e=(x,y,rx,ry,f=ink,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" '+a+'/>';
  const rect=(x,y,w,h,f,r=0,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+a+'/>';
  const g=(v,t='',a='')=>'<g'+(t?' transform="'+t+'"':'')+(a?' '+a:'')+'>'+v+'</g>';
  const text=(x,y,t,sz,fill=ink,weight=700,align='start',font='Cabin, sans-serif',a='')=>'<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+fill+'" font-family="'+font+'" font-weight="'+weight+'" text-anchor="'+align+'" '+a+'>'+t+'</text>';
  const n=v=>Math.round(v*100)/100;
  const at=(x,y,angle=0,k=1)=>'translate('+n(x)+' '+n(y)+') rotate('+n(angle)+') scale('+n(k)+')';
  const times=(count,fun)=>Array.from({length:count},(_,i)=>fun(i)).join('');
  const halo=(x,y,r,f,w=2,a='')=>c(x,y,r,'none','stroke="'+f+'" stroke-width="'+w+'" '+a);
  const edge=(width=4,color=ink)=>'stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round"';
  const dim=value=>'opacity="'+value+'"';
  const part=(name,q='')=>'data-part="'+name+'" '+q;
  function seedRandom(s=35){return ()=>((s=(s*48271)%2147483647)/2147483647);}
  function star(x,y,size,color=ivory,angle=0){
    return g(p('M0 -25 Q2 -2 23 0 Q2 2 0 25 Q-2 2 -23 0 Q-2 -2 0 -25Z',color),at(x,y,angle,size/25));
  }
  function sunDisc(x,y,r,fg,bg){
    return c(x,y,r,fg)+times(9,i=>{
      const dy=r*(0.2+0.094*i),dx=Math.sqrt(r*r-dy*dy);
      return rect(x-dx-2,y+dy,dx*2+4,2+i*1.55,bg);
    });
  }
  function dots(x,y,w,h,dx,dy,color,r=2){
    return times(Math.floor(h/dy),j=>times(Math.floor(w/dx),i=>c(x+i*dx+(j%2)*dx/2,y+j*dy,r,color)));
  }
  function night(field=[0,0,960,640],count=60,light=pale){
    const rand=seedRandom(49290+count),[x,y,w,h]=field;
    return times(count,i=>{
      const u=n(x+w*rand()),v=n(y+h*rand());
      return i%7===0?star(u,v,6+rand()*12,light):c(u,v,n(1+rand()*2.2),light,dim(n(0.55+rand()*0.4)));
    });
  }
  function definitions(prefix){
    const rand=seedRandom(94761);
    const grit=times(130,i=>c(n(rand()*89),n(rand()*85),n(0.2+rand()*1.08),i%4?pale:ink,dim(n(0.1+rand()*0.26))));
    return '<defs>'+
      '<pattern id="'+prefix+'stipple" patternUnits="userSpaceOnUse" width="89" height="85">'+grit+'</pattern>'+
      '<pattern id="'+prefix+'screen" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(15)">'+c(4,4,1.8,ink)+'</pattern>'+
      '<pattern id="'+prefix+'hatch" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(25)">'+rect(0,0,2.3,9,ink)+'</pattern>'+
      '<pattern id="'+prefix+'white" patternUnits="userSpaceOnUse" width="11" height="11" patternTransform="rotate(25)">'+rect(0,0,2.5,11,ivory)+'</pattern>'+
      '<clipPath id="'+prefix+'crop">'+rect(0,0,960,640,pale)+'</clipPath></defs>';
  }
  function mountain(hue=coral){
    return p('M-25 375L83 311L123 315L168 294L191 321L232 315L263 351L347 302L380 295L509 338L578 313L608 329L654 320L706 290L754 299L848 233L875 246L934 203L991 232V583H-25Z',hue)+
      p('M-30 434L132 367L179 369L209 398L281 386L367 364L463 404L543 355L607 386L686 356L769 374L868 315L914 319L985 275V582H-30Z',ink,dim(.22));
  }
  function boltCircle(radius,rim=ink,cap=teal,ring=ivory){
    return c(0,0,radius,rim)+halo(0,0,radius*.79,ring,2.6)+c(0,0,radius*.54,cap)+c(0,0,radius*.22,rim)+halo(0,0,radius*.25,ring,1.4)+
      times(6,i=>g(c(0,-radius*.68,2.6,ring),'rotate('+i*60+')'))+stroke('M'+(-radius*.12)+' 0H'+(radius*.12),ring,1.6);
  }
  function robotMember(len,r=60,accent=sea){
    const side=n(r*.67),core=n(r*.49),gap=n(r*.32);
    let s=stroke('M0 0H'+len,ink,r*1.56)+
      p('M -8 -'+side+' Q 24 -'+r*1.15+' 85 -'+side+' L '+(len-56)+' -'+core+' Q '+len+' -'+r+' '+(len+2)+' -'+gap+'L '+(len+4)+' '+side+' L 29 '+(side+7)+' Q -38 '+r*.73+' -8 -'+side+' Z',pale,edge(6))+
      p('M 12 '+r*.24+'L '+(len-13)+' '+n(r*.11)+'L '+(len-4)+' '+n(r*.61)+'L 27 '+n(r*.76)+'Q3 '+n(r*.7)+' 12 '+n(r*.24)+'Z','#A5BDB6')+
      p('M 15 -'+n(r*.45)+' Q 23 -'+n(r*1.045)+' 88 -'+n(r*.626)+' L '+(len-62)+' -'+n(r*.44)+' L '+(len-64)+' -'+n(r*.29)+' L 49 -'+n(r*.51)+' Z',ivory)+
      rect(57,-r*.25,len-113,r*.46,ink,r*.22)+rect(65,-r*.17,len-130,r*.17,accent,r*.08)+
      stroke('M 53 '+n(r*.36)+' L '+(len-45)+' '+n(r*.32),ink,2.4)+
      times(4,i=>stroke('M'+(len-74-i*9)+' '+n(r*.43)+'l-4 '+n(r*.155),ink,3))+
      c(26,0,r*.3,ink);
    return s;
  }
  function poseArm(lift){
    // Solve the elbow from the distance between two fixed pivots and the target wrist.
    const sx=237,sy=435,wx=653-lift*56,wy=286-lift*104,l1=296,l2=261;
    const dx=wx-sx,dy=wy-sy,d=Math.hypot(dx,dy);
    const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
    const ex=sx+(dx*a+dy*h)/d,ey=sy+(dy*a-dx*h)/d;
    const shoulder=Math.atan2(ey-sy,ex-sx)*180/Math.PI,elbow=Math.atan2(wy-ey,wx-ex)*180/Math.PI;
    return {sx,sy,ex,ey,wx,wy,l1,l2,shoulder,elbow,
      cable:'M '+(sx-26)+' '+(sy+60)+' C '+(sx-172)+' '+(sy-124)+' '+n(ex-158)+' '+n(ey+2)+' '+n(ex-27)+' '+n(ey+7)+' Q '+n(ex+65)+' '+n(ey-55)+' '+n(wx-32)+' '+n(wy-31)};
  }
  function gripperBase(){
    return rect(-40,-8,80,74,ink,18)+rect(-34,3,68,61,teal,15)+
      rect(-27,16,54,55,mint,14)+times(4,i=>rect(-39,31+i*8,78,5,ink,1.5))+
      rect(-48,60,96,23,ink,6)+rect(-41,64,82,8,sun,2)+rect(-26,82,52,15,teal,2,edge(5))+
      rect(-106,88,212,42,pale,11,edge(6))+rect(-106,111,212,20,ink,8)+rect(-94,114,188,6,sea,3)+
      rect(-25,93,50,12,teal,6)+c(-15,99,3.8,mint)+c(-2,99,3.8,sun)+
      c(-86,101,5,ink)+c(86,101,5,ink);
  }
  function finger(side){
    return g(p('M-17 0H17V57L6 74H-3V37L-17 28Z',pale,edge(5))+p('M-16 0H3V69L-5 72V39L-16 29Z',sea)+rect(1,37,8,35,ink,1.3)+c(0,16,6.2,ink)+c(0,16,2,pale),'scale('+(-side)+' 1)');
  }
  function block(x,y,sz,fc=coral,tc=sun,sc=rust){
    return g(p('M-52 -31L-8 -52L52 -31V27L5 51L-52 27Z',fc,edge(6))+
      p('M-52 -31L-8 -52L52 -31L5 -8Z',tc,edge(3.6))+
      p('M5 -8L52 -31V27L5 51Z',sc,edge(3.6))+
      stroke('M-43 -17L-4 -1V36',pink,3)+p('M21 -4L37 -12V7L21 15Z',ink),at(x,y,0,sz/100));
  }
  function gripScene(id,small){
    const q=poseArm(0);
    return rect(0,0,960,640,'#F68B64')+
      c(641,255,247,corn)+halo(641,255,270,ivory,2,dim(.6))+
      p('M0 205H960V222H0ZM0 236H960V246H0ZM0 266H960V272H0Z','#F68B64',dim(.42))+
      mountain('#DA594B')+
      p('M-10 365L55 385L121 353L160 365L225 391L279 373L327 379L427 420L477 395L542 418L680 376L759 400L891 346L970 334V538H-10Z',midnight)+
      p('M-10 365L55 385L121 353L160 365L225 391L279 373L327 379L427 420L477 395L542 418L680 376L759 400L891 346L970 334V538H-10Z','url(#'+id+'white)',dim(.16))+
      rect(0,453,960,196,teal)+rect(0,447,960,9,ink)+
      times(9,i=>stroke('M0 '+n(459+i*7+i*i*2.7)+'H960',sky,1.3,dim(.36)))+
      times(21,i=>stroke('M'+(344+i*15)+' 454L'+(-455+i*94)+' 652',sky,1.3,dim(.4)))+
      p('M-20 558L210 468H767L1000 572V684H-20Z',sky,edge(6))+
      p('M-20 588L1000 588V670H-20Z',ink)+rect(0,581,960,9,ivory)+
      rect(26,610,164,9,mint,3)+times(14,i=>rect(760+12*i,606,6,19,teal,2))+
      e(353,521,250,27,sea)+e(653,512,118,16,sea,part('shadow'))+
      g(stroke(q.cable,ink,22,part('cable'))+stroke(q.cable,teal,5,part('wire')))+
      p('M135 511V482Q139 464 223 457Q318 455 329 482V511Z',ink)+e(232,511,97,26,ink)+e(232,500,91,23,sea)+e(232,486,95,24,pale,edge(5))+
      rect(160,444,148,42,ink,8)+e(234,482,74,17,ink)+rect(163,456,141,11,mint,4)+
      g(robotMember(q.l1,66,sea),at(q.sx,q.sy,q.shoulder),part('upper'))+
      g(robotMember(q.l2,61,coral),at(q.ex,q.ey,q.elbow),part('fore'))+
      g(c(0,0,72,pale,edge(6))+g(boltCircle(51,ink,sea,sun)),at(q.sx,q.sy))+
      g(c(0,0,62,pale,edge(6))+g(boltCircle(45,ink,teal,mint)),at(q.ex,q.ey),part('elbow'))+
      g(gripperBase()+g(c(0,0,57,pale,edge(6))+boltCircle(39,ink,sea,sun))+
        g(block(0,174,104),'',part('cube'))+
        g(finger(-1),at(-89,126),part('left'))+g(finger(1),at(89,126),part('right')),at(q.wx,q.wy),part('wrist'))+
      g(star(793,113,24)+star(836,146,11)+c(824,91,4,ivory)+star(129,172,13,ivory)+c(97,190,3,ivory))+
      stroke('M103 501H68V473 M100 545H68V560H110 M809 501H845V473 M817 560H845V543',ink,4)+
      (small?'':g(times(9,i=>rect(456+i*19,559,3,(i%4===0?14:7),teal,1))));
  }
  const simRoute='M282 329C310 198 422 245 427 292S547 380 546 277Q535 179 647 215';
  function browserScene(id,small){
    const monitors=rect(113,28,668,452,ink,47)+rect(237,29,604,450,sea,40,edge(7))+
      rect(229,38,595,394,'url(#'+id+'screen)',36,dim(.48))+
      times(15,i=>rect(776,104+i*12,56,6,teal,3))+
      rect(130,24,648,440,pale,39,edge(7))+rect(142,33,620,415,ivory,30)+
      rect(155,51,593,369,ink,40)+rect(168,64,567,349,teal,35)+
      rect(183,76,542,325,ink,32)+rect(190,86,528,305,'#243C46',25)+
      rect(194,90,520,34,teal,17)+rect(194,106,520,18,teal)+
      times(3,i=>c(215+i*17,106,4.7,[coral,sun,mint][i]))+rect(276,99,356,13,ink,6)+
      stroke('M660 101 L666 107 L660 113 M683 101 L689 107 L683 113',mint,2.4)+
      times(11,i=>stroke('M'+(236+42*i)+' 143V359',mint,1.1,dim(.27)))+
      times(6,i=>stroke('M219 '+(149+i*42)+'H684',mint,1.1,dim(.27)))+
      stroke('M220 141V360H688',mint,3)+stroke('M216 154L220 141L224 154M678 356L688 360L678 364',mint,3)+
      stroke('M329 281H385V340H329ZM482 170H512V253H482ZM570 309H653V344H570Z',sea,4)+
      p('M329 281H385V340H329ZM482 170H512V253H482ZM570 309H653V344H570Z','url(#'+id+'white)',dim(.35))+
      stroke(simRoute,mint,4,'stroke-dasharray="4 10"')+
      stroke(simRoute,sun,5,part('route','pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"'))+
      g(halo(0,0,17,coral,3)+halo(0,0,8,coral,3)+stroke('M-25 0H25M0 -25V25',coral,2.5),at(647,215))+
      g(halo(0,0,28,ivory,2.5)+rect(-19,-18,38,36,mint,9,edge(3))+rect(-25,-14,7,28,sun,2,edge(2.5))+rect(18,-14,7,28,sun,2,edge(2.5))+c(0,0,11,ink)+p('M-6 5L0 -7L6 5L0 3Z',ivory),at(282,329,10),part('rover'))+
      p('M210 130H382L262 389H211Q190 389 190 365V155Q190 132 210 130Z',ivory,dim(.055))+
      rect(145,423,616,30,pale,11)+rect(172,431,75,12,ink,6)+c(181,437,4.5,mint)+
      times(16,i=>rect(469+i*9,430,5,13,sea,2))+
      rect(628,428,73,17,ink,8)+rect(635,432,25,9,coral,4)+
      rect(231,466,509,40,ink,4)+rect(231,474,436,20,sea,2);
    const keyboard=g(p('M43 508H686L774 573V596L761 616H28Q18 614 18 598V581Z',ink,edge(6))+
      p('M43 502H684L767 573H23Z',ivory,edge(6))+p('M23 576H767L758 599H24Z',mint)+rect(40,583,664,6,sea,1)+
      times(4,row=>times(row===3?10:16,i=>{
        const wide=row===3&&i===4,w=wide?257:34,xx=50+i*39+row*2+(i>4&&row===3?223:0);
        return g(rect(0,0,w,12,i===15&&row===2?coral:ink,3)+rect(2,1.5,w-4,6,i===15&&row===2?sun:((row===3&&i===4)?mint:sea),2),at(xx,510+row*15));
      })));
    return rect(0,0,960,640,'#65CBBF')+c(430,256,413,'#A9E3C9')+halo(430,256,428,pale,1.6)+halo(430,256,457,pale,1.6)+
      rect(0,452,960,188,sea)+rect(0,451,960,6,teal)+rect(0,459,960,4,pale)+
      e(485,589,504,39,teal)+
      g(star(64,152,22,ivory)+star(883,151,31,pale)+c(926,118,4,ivory)+star(895,390,16)+star(93,331,11))+
      stroke('M740 439C957 405 990 485 894 522Q829 532 861 560',ink,8)+
      monitors+keyboard+g(p('M0 0Q15 -46 68 -41Q99 -29 106 31Q110 61 74 64H26Q-11 60 0 0Z',sea,edge(5))+
      p('M3 0Q3 -41 30 -47Q75 -51 88 -6L90 41H12Z',pale,edge(4))+
      stroke('M2 -1H89M41 -46V-1',ink,4)+rect(36,-31,10,21,coral,4),at(802,537,-6));
  }
  function mountainStory(id){
    const rand=seedRandom(27);
    const ribbon= p('M-56 4L-88 158L-41 133L-14 176L8 16Z',coral,edge(6))+
      p('M45 -11L90 145L48 132L22 168L-8 12Z',coral,edge(6))+
      stroke('M-58 26L-71 127M34 22L67 126',sun,4)+
      times(24,i=>g(p('M-21 -87L0 -105L21 -87L16 -61L-16 -61Z',i%2?corn:sun,edge(3.2)),'rotate('+i*15+')'))+
      c(0,0,82,coral,edge(5))+c(0,0,70,pale,edge(3))+halo(0,0,59,coral,2)+
      star(0,-38,12,rust)+star(0,38,12,rust)+text(0,7,'Très Bien',27,ink,700,'middle','Cabin, sans-serif','letter-spacing="-.5"');
    const cap=g(p('M-179 3L-183 79Q-175 148 0 142Q127 145 185 92L181 7Z',midnight,edge(7))+
      p('M-178 34L178 34L176 80Q102 137 -8 134L-17 103L-169 55Z',ink)+
      stroke('M-177 87Q-97 126 -15 123M86 117L161 84',lilac,4)+
      p('M-303 -8L-11 -120L296 -3L-7 117L-303 7Z',ink,edge(7))+
      p('M-303 -17L-8 -130L296 -13L-7 98Z','#423964',edge(7))+
      p('M-8 -130L296 -13L-6 98L-53 80L214 -8L-18 -99L-279 -8L-303 -17Z',hazy)+
      p('M-153 -40L-11 -96L201 -20L64 -69L-104 1Z','url(#'+id+'white)',dim(.16))+
      stroke('M-6 0Q-74 -1 -168 34Q-205 64 -196 151',ink,15)+stroke('M-6 0Q-74 -1 -168 34Q-205 64 -196 151',sun,8)+
      e(-6,-2,22,13,ink)+e(-6,-7,19,10,sun)+
      g(c(0,0,17,sun,edge(4))+p('M-8 12Q-35 47 -22 91Q2 98 27 88Q19 37 8 11Z',sun,edge(4))+
        stroke('M-6 20Q-12 38 -9 83M3 20Q9 50 12 82',rust,3)+rect(-15,8,30,10,coral,4,edge(3)),at(-196,150,-11)));
    const ridgeline=p('M-20 518L63 413L96 418L185 384L248 437L331 420L401 452L528 370L589 362L606 337L667 291L723 290L776 324L853 424L884 403L984 386V667H-20Z','#695B9B')+
      p('M391 461L594 368L604 344L668 296L719 297L741 312L679 318L659 344L601 404L571 391L465 471Z',lilac)+
      stroke('M694 289V214M689 290V252M686 246H702M686 254H702M680 289L695 252L710 289',midnight,4)+c(694,214,5,coral)+
      p('M-20 517L146 462L243 478L332 439L492 501L617 440L723 401L831 478L925 453L980 484V673H-20Z',midnight)+
      p('M-20 555L136 488L270 530L349 489L516 555L733 472L885 531L980 509V673H-20Z',ink);
    function tree(x,y,h){return g(p('M-24 0L-10 -25H-17L-9 -44H-13L0 -92L13 -44H9L17 -25H10L24 0Z',ink)+rect(-3,-8,6,32,ink),at(x,y,0,h/92));}
    return rect(0,0,960,640,'#D6C6ED')+sunDisc(660,304,258,'#FFB973','#D6C6ED')+halo(660,304,276,pale,2)+
      g(rect(0,0,178,13,pale,6)+rect(82,21,261,8,pale,4),at(540,127))+
      g(rect(0,0,178,13,pale,6)+rect(77,23,261,8,pale,4),at(-120,293))+
      p('M720 81Q750 53 780 81Q750 63 720 81Z',midnight)+
      ridgeline+times(45,i=>tree(n(i*24-22),n(536+rand()*53),n((i<6||i>36?80:34)+rand()*74)))+
      times(26,i=>g(rect(0,0,38+rand()*53,3,lilac,1.5),at(n(rand()*967),n(570+rand()*78),0),dim(.24)))+
      g(ribbon,at(443,418,0,0),part('ribbon','opacity="0"'))+
      g(cap,at(385,326,-13),part('cap'))+
      g(star(96,112,22)+star(137,84,12)+star(824,208,23)+star(575,123,14)+c(835,87,4,ivory))+
      g(times(34,i=>g(rect(-4,-9,8,18,[coral,sun,pale,sea][i%4],1),at(n(111+rand()*723),n(130+422*rand()),n(rand()*128)))), '',part('celebrate','opacity="0"'));
  }
  function cage(len,r,rest,accent=mint){
    return rect(-12,-r,len+24,2*r,accent,2,dim(.2))+
      stroke('M0 -'+r+'H'+len+'M0 '+r+'H'+len+'M0 0H'+len,accent,3.8)+
      times(6,i=>e(n(i*len/5),0,16,r,'none','stroke="'+accent+'" stroke-width="'+(i===0||i===5?4.7:2.5)+'"'))+
      (rest?halo(0,0,r,accent,4)+halo(0,0,r-10,accent,1.5):'');
  }
  function cadScene(id){
    const members=[{x:286,y:483,len:248,ang:-113,r:49},{x:189.1,y:254.72,len:291,ang:-18,r:44},{x:465.85,y:164.8,len:240,ang:37,r:46},{x:657.52,y:309.25,len:168,ang:-33,r:37}];
    let body='',wire='';
    members.forEach((v,i)=>{
      const tf=at(v.x,v.y,v.ang);
      body+=g(robotMember(v.len,v.r,i%2?coral:teal),tf);
      wire+=g(cage(v.len,v.r+11,true,i%2===0?corn:mint),tf);
    });
    members.forEach((v,i)=>{
      body+=g(c(0,0,v.r+12,ink)+c(0,0,v.r+7,pale)+boltCircle(v.r-5,ink,i%2?sea:coral,i%2?mint:sun),at(v.x,v.y));
    });
    body+=g(rect(0,-43,55,86,pale,12,edge(5))+rect(29,-55,19,111,ink,8)+
      p('M51 -39H103L130 -18H85L64 -9H51ZM51 39H103L130 18H85L64 9H51Z',sky,edge(5))+boltCircle(39,ink,coral,sun),at(799,218,37));
    wire+=g(cage(136,54,true),at(799,218,37));
    const cube=stroke('M-45 0V-56L-1 -77L46 -53V-1L1 23ZM-45 -56L1 -35L46 -53M1 -35V23',mint,3)+stroke('M-45 0L-2 -18V-77M-2 -18L46 -1',mint,2,'stroke-dasharray="7 6"');
    return rect(0,0,960,640,teal)+
      times(19,i=>stroke('M'+(30+i*50)+' 0V640',mint,1,dim(.23)))+
      times(13,i=>stroke('M0 '+(20+i*50)+'H960',mint,1,dim(.23)))+
      times(9,i=>stroke('M'+(80+i*100)+' 427L'+(5+i*130)+' 640',mint,1.3,dim(.4)))+
      halo(450,312,246,mint,1.8,dim(.5))+halo(450,312,265,mint,1.6,'stroke-dasharray="8 12" '+dim(.6))+
      g(cube,at(103,131))+
      g(p('M153 530L300 476L472 532L324 594Z',sea,edge(5))+p('M153 530L324 594L472 532V567L324 627L153 559Z',ink)+
      rect(201,500,164,50,ink)+e(283,545,82,27,ink)+e(283,501,82,26,pale,edge(6))+e(286,493,64,19,sea,edge(5)))+
      g(body,'',part('solid'))+g(wire,'',part('cages','opacity="0"'))+
      stroke('M64 205H33V40H916V186M912 382V589H649M529 589H498M35 345V589H113',mint,3)+
      times(21,i=>stroke('M'+(320+i*28)+' 44V'+(i%5===0?59:51),mint,1.6))+
      g(stroke('M0 0L-56 -28M0 0L57 -28M0 0V-67',mint,3)+c(-56,-28,6,coral)+c(57,-28,6,sun)+c(0,-67,6,mint)+c(0,0,7,pale)+
         text(-76,-26,'x',25,ivory)+text(67,-26,'y',25,ivory)+text(-5,-85,'z',25,ivory),at(793,530));
  }
  function explorer(coat,pack,leg){
    return g(stroke('M-3 -39L-15 -19L-29 -2M4 -44L17 -29L19 -3',ink,13)+
      stroke('M-30 -3L-38 -3M18 -3L9 -3',ink,8)+
      p('M-17 -41L-17 -81Q-18 -89 -8 -95L15 -91L23 -49L12 -32Z',coat,edge(5))+
      p('M12 -94Q27 -108 30 -76L35 -51L19 -42Z',pack,edge(4))+
      p('M-19 -72L-32 -54L-45 -48L-41 -37L-21 -43L-8 -63',coat,edge(4))+
      c(-44,-43,6,ink)+c(-11,-104,17,ink)+p('M-28 -102Q-29 -127 -6 -125Q8 -123 10 -106L6 -98Z',pack,edge(4))+
      rect(-29,-104,16,6,sun,1.5)+stroke('M-44 -44L-46 -7',ink,3.8)+
      stroke('M5 -85L10 -57M-12 -51L11 -48',leg,3));
  }
  function trailScene(id){
    const dusk='#595181',gold='#FBC86F';
    let clouds=times(8,i=>g(rect(0,0,i%2?109:167,5,ivory,3)+rect(55,-12,i%3?107:159,7,ivory,4),at([82,740,211,674,25,549,135,730][i],115+i*31),dim(.42)));
    const ridges=p('M-20 354L96 234L138 263L203 200L265 304L310 290L381 353L417 331L515 386L604 323L671 336L756 192L779 210L810 171L982 321V680H-20Z','#975077')+
      p('M79 250L96 234L138 263L204 200L245 270L202 237L156 283L122 277Z M674 336L756 192L779 210L810 171L913 261L806 213L791 259L761 239Z',pink)+
      p('M-20 354L107 331L209 375L288 370L361 406L471 449L526 422L600 394L654 392L733 354L801 366L881 312L993 277V661H-20Z','#52406D')+
      p('M-33 341L58 347L156 400L283 419L365 475L443 482L566 475L690 393L815 401L910 367L970 367V670H-33Z',midnight)+
      p('M0 266L38 292L87 351L145 355L224 394L240 428L286 437L410 552L607 593L750 510L812 485L863 433L964 410V665H0Z',ink)+
      p('M0 266L38 292L87 351L145 355L224 394L240 428L286 437L410 552L607 593L750 510L812 485L863 433L964 410V665H0Z','url(#'+id+'white)',dim(.11))+
      p('M0 449L159 468L370 403L484 433L580 493L604 492L700 525L798 521L979 595V655H0Z',ink)+
      p('M0 449L165 457L370 403L486 433L576 484L692 516L783 501L979 572V605L759 537L701 546L574 503L467 452L370 424L157 482L0 466Z',coral)+
      p('M0 456L157 462L370 411L484 439L577 491L701 526L781 518L978 590L780 530L690 531L565 496L466 446L370 417L157 469L0 462Z',sun);
    const pair=stroke('M374 369Q475 449 568 442',ink,6)+stroke('M374 369Q475 449 568 442',pale,2.4)+
      g(explorer(coral,sun,pale),at(377,414,-6,1.17))+
      g(explorer(mint,pale,sea),at(567,489,-2,1.03));
    return rect(0,0,960,640,dusk)+g(rect(0,200,960,230,'#AD5E78')+rect(0,275,960,150,'#DE6D62'))+
      g(rect(0,0,960,640,'#F98C65')+rect(0,187,960,248,'#FFB36B'),'',part('day','opacity="0"'))+
      g(night([15,10,918,284],57),'',part('stars'))+
      g(halo(0,0,219,pale,1.8,dim(.72))+halo(0,0,245,pale,1.3,dim(.44))+
        c(0,0,188,gold)+c(0,0,177,'#FFDC8E')+c(0,0,151,'#FEE5A5')+
        times(7,i=>rect(-185+i*7,49+i*17,370-i*14,2+i*1.7,'#F39368',2)),at(515,395),part('sun'))+
      clouds+ridges+pair+
      times(6,i=>g(stroke('M0 8Q16 -3 25 8Q32 -3 48 8',ink,4),at(675+i*33,87+i%3*13,-14+i*1.6,.59+i*.07)))+
      g(p('M70 388L70 226L81 234L81 389Z',ink)+p('M71 225L70 276L153 250Z',sun,edge(5))+c(75,220,7,pale),at(66,-33))+
      p('M-12 591L126 502L178 528L264 477L378 451L457 507L480 548L617 557L660 640H-12Z','#362945')+
      p('M0 629L264 477L379 452L209 534L160 533Z',hazy)+
      p('M267 640L376 530L501 578L556 640Z',ink)+
      star(880,84,17)+star(122,126,21);
  }
  function beaconsScene(id){
    const outline='M-11 0Q-11 -7 -4 -7H4Q11 -7 11 0V15H-11Z';
    const positions=[[317,359],[366,320],[412,343],[458,281],[506,307],[556,239],[610,262]];
    const stripes=times(14,i=>ellipseRing(i));
    function ellipseRing(i){
      return g(e(0,0,237+i*44,114+i*23,'none','stroke="'+(i%3===0?corn:coral)+'" stroke-width="'+(i%3===0?6:2.5)+'"'),at(467,302,-25),dim(.52));
    }
    const beacons=positions.map(([x,y],i)=>g(
      p('M-14 17H14L21 83H-20Z',teal,edge(3))+rect(-20,17,40,9,midnight,3)+
      p(outline,sea,edge(4))+g(
        c(0,2,36,sun,dim(.18))+c(0,2,26,sun,dim(.25))+c(0,2,16,sun,dim(.5))+
        p(outline,sun,edge(3))+c(-2,1,6,pale)+
        times(5,j=>g(stroke('M0 -21V-31',corn,3.2),'rotate('+(-86+43*j)+')')),
        '',part('beacon'+i,'opacity="'+(i<3?1:0)+'"'))
      ,at(x,y))).join('');
    const phone=rect(278,18,390,614,ink,65)+rect(281,17,374,602,pale,58,edge(7))+
      rect(284,18,361,595,'#FDC372',53,edge(4))+
      rect(295,29,337,573,ink,49)+rect(303,37,321,557,midnight,40)+
      rect(293,143,6,82,ink,3)+rect(271,156,10,55,ink,2)+rect(271,227,10,54,ink,2)+rect(667,178,7,84,ink,2)+
      rect(401,41,131,20,ink,9)+c(507,51,4,sea)+rect(431,48,54,6,hazy,3)+
      rect(311,203,305,340,midnight)+
      times(6,i=>rect(304,266+i*40,319,41,['#604B87','#784D87','#A56283','#D6757D','#F8A16D','#FFCF71'][i]))+
      night([315,128,291,142],22)+
      text(463,126,'07:00',63,pale,900,'middle','Lato, sans-serif','letter-spacing="-2"')+
      star(345,94,12,sun)+star(568,158,12,sun)+
      p('M304 402L350 381L403 404L458 335L504 385L568 329L624 337V581H304Z',sea)+
      '<defs><clipPath id="'+id+'panel">'+rect(303,37,321,557,pale,40)+'</clipPath></defs>'+g(beacons,'','clip-path="url(#'+id+'panel)"')+
      p('M304 404L372 355L404 373L463 337L508 356L561 300L623 329V535H304Z',teal)+
      p('M304 436L400 397L449 427L537 365L623 357V551H304Z',midnight)+
      p('M304 493L376 444L474 497L545 423L623 460V553Q623 593 586 593H340Q304 593 304 556Z',ink)+
      rect(398,574,126,5,ivory,3)+g(times(7,i=>c(365+32*i,533,6,sea)+c(365+32*i,533,6,sun,part('dot'+i,'opacity="'+(i<3?1:0)+'"'))))+
      halo(464,186,22,pale,2)+text(464,194,'3',24,pale,700,'middle','Lato, sans-serif',part('count'));
    return rect(0,0,960,640,'#B94E50')+c(460,325,409,midnight)+stripes+
      times(9,i=>g(star(0,0,i%3===0?30:14,[pale,corn,mint][i%3]),at([75,198,223,69,100,777,854,789,866][i],[235,97,420,460,585,121,556,322,245][i],i*7)))+
      g(phone,at(0,0));
  }
  function chartScene(id){
    function dial(cx,cy,value,cap,color,label){
      return g(c(0,0,135,ink,edge(5))+c(0,0,124,pale)+halo(0,0,116,ink,3)+
        times(21,i=>g(stroke('M0 -105V'+(i%5===0?'-85':'-96'),ink,i%5===0?4.5:2.2),'rotate('+(-125+12.5*i)+')'))+
        g(p('M-9 13L0 -93L9 13Z',color,edge(1.7)),at(0,0,-125+value*2.5))+c(0,0,14,ink)+c(0,0,6,coral)+
        text(0,58,value+'%',39,ink,900,'middle','Lato, sans-serif','letter-spacing="-1.7"')+
        text(0,89,cap,21,ink,700,'middle')+text(0,-153,label,28,ivory,700,'middle'),at(cx,cy));
    }
    function bar(x,y,width,value,color){
      return rect(x,y,width,23,'#494264',7)+rect(x,y,width*value/100,23,color,7)+
         text(x+width+18,y+20,value+'%',27,ivory,700);
    }
    const dials= dial(300,314,52.5,'21 of 40',rust,'First run')+dial(660,314,67.5,'27 of 40',sea,'Second run')+
      text(480,490,'More successes overall',32,pale,700,'middle');
    const graded=g(
      text(480,166,'The scene mix changed',34,pale,700,'middle')+
      text(204,214,'First run',25,corn,700)+text(553,214,'Second run',25,mint,700)+
      text(126,265,'Easy',25,pale,700)+bar(204,246,194,90,sun)+bar(553,246,194,80,mint)+
      text(204,298,'9 of 10',22,pale,400)+text(553,298,'24 of 30',22,pale,400)+
      stroke('M126 329H834',hazy,2)+
      text(126,377,'Hard',25,pale,700)+bar(204,357,194,40,sun)+bar(553,357,194,30,mint)+
      text(204,409,'12 of 30',22,pale,400)+text(553,409,'3 of 10',22,pale,400)+
      text(480,476,'Each success rate fell by 10 points.',29,pale,700,'middle'),'',part('split','opacity="0"'));
    return rect(0,0,960,640,'#F2AD49')+times(30,i=>g(rect(-200,-5,900,20,i%2?'#F6BA54':'#ED824E'),at(-388+60*i,0,56)))+
      rect(52,36,866,580,ink,40,edge(6))+rect(41,25,865,577,pale,37,edge(8))+
      rect(57,42,835,546,coral,26,edge(5))+rect(80,63,789,465,ink,28)+
      rect(89,71,771,450,midnight,21)+
      g(dials,'',part('combined'))+graded+
      text(477,106,'Illustrative robot trials',24,lilac,700,'middle')+
      times(17,i=>rect(100+i*14,544,8,28,ink,4))+rect(375,544,210,29,pale,4,edge(4))+
      times(3,i=>c(419+i*60,558,8,[teal,midnight,coral][i]))+g(boltCircle(22,ink,teal,pale),at(726,558))+
      g(boltCircle(22,ink,teal,pale),at(794,558));
  }
  const scenes=[gripScene,browserScene,mountainStory,cadScene,trailScene,beaconsScene,chartScene];
  const frameArt=(index,id='view',small=false)=>{
    if(!Number.isInteger(index)||index<0||index>=scenes.length||!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(id))throw Error('Unknown illustration.');
    return '<svg viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+definitions(id)+
       '<g clip-path="url(#'+id+'crop)">'+scenes[index](id,small)+rect(0,0,960,640,'url(#'+id+'stipple)',0,dim(.65))+'</g></svg>';
  };
  host.frameArt={frameArt,poseArm,at,n};
})(typeof module==='object'?module.exports:window);
