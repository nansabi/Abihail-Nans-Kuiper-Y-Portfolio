(function(){
  const hero=document.querySelector('.hero');
  const canvas=document.getElementById('heroNet');
  if(!hero||!canvas)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;

  const TAU=Math.PI*2;
  const specs=[
    {color:'#5fe3ff',halo:'rgba(95,227,255,.55)',cx:.14,cy:.22},
    {color:'#ff3b3b',halo:'rgba(255,59,59,.55)',cx:.82,cy:.18},
    {color:'#9bff6a',halo:'rgba(155,255,106,.55)',cx:.10,cy:.70},
    {color:'#ffe14a',halo:'rgba(255,225,74,.55)',cx:.86,cy:.66},
    {color:'#b06bff',halo:'rgba(176,107,255,.55)',cx:.48,cy:.88}
  ];
  const clusters=specs.map(spec=>{
    const nodes=[];
    const count=4+Math.floor(Math.random()*4);
    for(let i=0;i<count;i++){
      nodes.push({
        ox:(Math.random()-.5)*180,oy:(Math.random()-.5)*180,
        r:5+Math.random()*4,phase:Math.random()*TAU,
        driftX:(Math.random()-.5)*24,driftY:(Math.random()-.5)*24,
        speed:TAU/(6+Math.random()*4),x:0,y:0
      });
    }
    const links=[];
    for(let i=0;i<nodes.length;i++){
      let first=-1,second=-1,firstDist=Infinity,secondDist=Infinity;
      for(let j=0;j<nodes.length;j++){
        if(i===j)continue;
        const dx=nodes[i].ox-nodes[j].ox,dy=nodes[i].oy-nodes[j].oy;
        const distance=dx*dx+dy*dy;
        if(distance<firstDist){second=first;secondDist=firstDist;first=j;firstDist=distance;}
        else if(distance<secondDist){second=j;secondDist=distance;}
      }
      const nearest=[first,second];
      for(let n=0;n<nearest.length;n++){
        const j=nearest[n],a=Math.min(i,j),b=Math.max(i,j);
        let exists=false;
        for(let l=0;l<links.length;l++)if(links[l][0]===a&&links[l][1]===b){exists=true;break;}
        if(!exists)links.push([a,b]);
      }
    }
    const pulses=[];
    for(let i=0;i<2+Math.floor(Math.random()*2);i++){
      pulses.push({link:Math.floor(Math.random()*links.length),t:Math.random(),speed:.004+Math.random()*.004});
    }
    return {color:spec.color,halo:spec.halo,cx:spec.cx,cy:spec.cy,nodes,links,pulses};
  });
  const stars=[];
  for(let i=0;i<40;i++){
    stars.push({x:Math.random(),y:Math.random(),r:.4+Math.random()*1.1,phase:Math.random()*TAU,speed:.35+Math.random()*1.2});
  }

  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,mobile=false;
  let targetX=0,targetY=0,parallaxX=0,parallaxY=0,lastTime=0;
  let visible=false,running=false,frameId=0;

  function draw(time){
    if(!width||!height)return;
    ctx.clearRect(0,0,width,height);

    const maxR=.75*Math.max(width,height);
    ctx.save();
    ctx.translate(width*.6-parallaxX*6,height*.62-parallaxY*6);
    ctx.rotate(time*.026);
    const breath=1+Math.sin(time*.5)*.03;
    ctx.scale(breath,breath);
    ctx.globalCompositeOperation='lighter';
    for(let k=1;k<=7;k++){
      ctx.beginPath();
      ctx.arc(0,0,k*maxR/7,0,TAU);
      ctx.strokeStyle=k%2?'#c8142a':'#2f5bff';
      ctx.globalAlpha=k%2?.35:.28;
      ctx.lineWidth=1;
      ctx.stroke();
    }
    for(let i=0;i<14;i++){
      const angle=i*TAU/14;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(Math.cos(angle)*maxR,Math.sin(angle)*maxR);
      ctx.strokeStyle=i%2?'#2f5bff':'#c8142a';
      ctx.globalAlpha=i%2?.28:.35;
      ctx.lineWidth=1;
      ctx.stroke();
    }
    ctx.restore();

    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#fff';
    for(let i=0;i<stars.length;i++){
      const star=stars[i];
      ctx.globalAlpha=.2+.6*Math.abs(Math.sin(time*star.speed+star.phase));
      ctx.beginPath();
      ctx.arc(star.x*width,star.y*height,star.r,0,TAU);
      ctx.fill();
    }

    const clusterCount=mobile?3:clusters.length;
    const offsetScale=mobile?.6:1;
    for(let c=0;c<clusterCount;c++){
      const cluster=clusters[c];
      const cx=cluster.cx*width-parallaxX*14;
      const cy=cluster.cy*height-parallaxY*14;
      for(let i=0;i<cluster.nodes.length;i++){
        const node=cluster.nodes[i],phase=time*node.speed+node.phase;
        node.x=cx+node.ox*offsetScale+Math.sin(phase)*node.driftX;
        node.y=cy+node.oy*offsetScale+Math.cos(phase)*node.driftY;
      }

      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=.45;
      ctx.strokeStyle=cluster.color;
      ctx.lineWidth=1;
      for(let i=0;i<cluster.links.length;i++){
        const link=cluster.links[i],a=cluster.nodes[link[0]],b=cluster.nodes[link[1]];
        ctx.beginPath();
        ctx.moveTo(a.x,a.y);
        ctx.lineTo(b.x,b.y);
        ctx.stroke();
      }

      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<cluster.nodes.length;i++){
        const node=cluster.nodes[i];
        const twinkle=.7+.3*Math.sin(time*2+node.phase);
        ctx.globalAlpha=twinkle;
        const halo=ctx.createRadialGradient(node.x,node.y,0,node.x,node.y,node.r*4);
        halo.addColorStop(0,cluster.halo);
        halo.addColorStop(1,'rgba(255,255,255,0)');
        ctx.fillStyle=halo;
        ctx.beginPath();
        ctx.arc(node.x,node.y,node.r*4,0,TAU);
        ctx.fill();
        ctx.shadowColor=cluster.color;
        ctx.shadowBlur=18;
        ctx.fillStyle=cluster.color;
        ctx.beginPath();
        ctx.arc(node.x,node.y,node.r,0,TAU);
        ctx.fill();
        ctx.shadowBlur=0;
        ctx.fillStyle='rgba(255,255,255,.85)';
        ctx.beginPath();
        ctx.arc(node.x,node.y,node.r*.45,0,TAU);
        ctx.fill();
      }

      for(let i=0;i<cluster.pulses.length;i++){
        const pulse=cluster.pulses[i];
        pulse.t+=pulse.speed;
        if(pulse.t>=1){pulse.t-=1;pulse.link=Math.floor(Math.random()*cluster.links.length);}
        const link=cluster.links[pulse.link],a=cluster.nodes[link[0]],b=cluster.nodes[link[1]];
        const x=a.x+(b.x-a.x)*pulse.t,y=a.y+(b.y-a.y)*pulse.t;
        ctx.globalAlpha=1;
        ctx.shadowColor=cluster.color;
        ctx.shadowBlur=12;
        ctx.fillStyle=cluster.color;
        ctx.beginPath();
        ctx.arc(x,y,2.5,0,TAU);
        ctx.fill();
        ctx.shadowBlur=0;
        ctx.fillStyle='rgba(255,255,255,.95)';
        ctx.beginPath();
        ctx.arc(x,y,1.1,0,TAU);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    ctx.shadowBlur=0;
    ctx.shadowColor='transparent';
  }

  function resize(){
    const rect=hero.getBoundingClientRect();
    width=rect.width;
    height=rect.height;
    if(!width||!height)return;
    mobile=width<760;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw(lastTime);
  }

  function stop(){
    if(!running)return;
    running=false;
    cancelAnimationFrame(frameId);
  }
  function loop(timestamp){
    if(!running)return;
    lastTime=timestamp*.001;
    parallaxX+=(targetX-parallaxX)*.08;
    parallaxY+=(targetY-parallaxY)*.08;
    draw(lastTime);
    frameId=requestAnimationFrame(loop);
  }
  function syncLoop(){
    if(reduced)return;
    if(visible&&!document.hidden){
      if(!running){running=true;frameId=requestAnimationFrame(loop);}
    }else stop();
  }

  resize();
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(hero);
  window.addEventListener('resize',resize);
  if(reduced)return;

  addEventListener('mousemove',event=>{
    targetX=event.clientX/innerWidth-.5;
    targetY=event.clientY/innerHeight-.5;
  });
  document.addEventListener('visibilitychange',syncLoop);
  if(typeof IntersectionObserver!=='undefined'){
    const visibilityObserver=new IntersectionObserver(entries=>{
      for(let i=0;i<entries.length;i++){
        if(entries[i].target===hero){visible=entries[i].isIntersecting;syncLoop();}
      }
    },{threshold:0});
    visibilityObserver.observe(hero);
  }else{
    visible=true;
    syncLoop();
  }
})();
