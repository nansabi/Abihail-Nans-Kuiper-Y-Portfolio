(function(){
  const section=document.getElementById('about');
  const canvas=document.getElementById('aboutBackdropCanvas');
  if(!section||!canvas)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;

  const isMobile=matchMedia('(max-width:760px),(pointer:coarse)').matches;
  const frontFaces=['rgba(151,103,30,.44)','rgba(116,24,43,.45)','rgba(44,62,132,.46)','rgba(81,69,87,.43)','rgba(100,49,35,.44)'];
  const sideFaces=['rgba(56,38,77,.62)','rgba(30,42,121,.64)','rgba(130,31,49,.6)','rgba(35,61,132,.6)','rgba(132,58,31,.58)'];

  const buildings=[];
  const buildingCount=isMobile?8:14;
  for(let i=0;i<buildingCount;i++){
    const step=1.08/buildingCount;
    buildings.push({
      x:-.04+i*step,w:step*(.88+Math.random()*.14),
      top:.28+Math.random()*.2,base:.68+Math.random()*.035,
      depth:.018+Math.random()*.025,palette:i%5
    });
  }
  let width=0,height=0;

  function drawCity(){
    for(let i=0;i<buildings.length;i++){
      const b=buildings[i],x=b.x*width,w=b.w*width,y=b.base*height,top=b.top*height;
      const depth=w*b.depth,raise=(y-top)*.065;
      ctx.globalAlpha=.82;
      ctx.beginPath();
      ctx.moveTo(x,top);ctx.lineTo(x+w,top);ctx.lineTo(x+w,y);ctx.lineTo(x,y);ctx.closePath();
      ctx.fillStyle=frontFaces[b.palette];
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x+w,top);ctx.lineTo(x+w+depth,top-raise);ctx.lineTo(x+w+depth,y-raise);ctx.lineTo(x+w,y);ctx.closePath();
      ctx.fillStyle=sideFaces[b.palette];
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x,top);ctx.lineTo(x+depth,top-raise);ctx.lineTo(x+w+depth,top-raise);ctx.lineTo(x+w,top);ctx.closePath();
      ctx.fillStyle='rgba(170,139,92,.3)';
      ctx.fill();
      ctx.strokeStyle=b.palette%2?'rgba(255,42,61,.28)':'rgba(47,91,255,.25)';
      ctx.lineWidth=.8;
      ctx.strokeRect(x,top,w,y-top);

      const cols=Math.max(2,Math.floor(w/17)),rows=Math.max(2,Math.floor((y-top)/18));
      for(let col=0;col<cols;col++){
        for(let row=0;row<rows;row++){
          const lit=(col*3+row*5+i)%11===0;
          ctx.globalAlpha=lit ? .48 : .34;
          ctx.fillStyle=lit?'#f0c77e':'#10111e';
          ctx.fillRect(x+5+col*(w-10)/cols,top+7+row*(y-top-12)/rows,3,4);
        }
      }
    }
    ctx.globalAlpha=1;
  }

  function drawGroundGlow(){
    ctx.save();
    ctx.translate(width*.52,height*.76);
    ctx.scale(1,.24);
    ctx.globalCompositeOperation='screen';
    const radius=width*.43;
    const glow=ctx.createRadialGradient(0,0,0,0,0,radius);
    glow.addColorStop(0,'rgba(255,42,61,.5)');
    glow.addColorStop(.38,'rgba(200,20,42,.3)');
    glow.addColorStop(.72,'rgba(47,91,255,.18)');
    glow.addColorStop(1,'rgba(47,91,255,0)');
    ctx.fillStyle=glow;
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }

  function draw(){
    if(!width||!height)return;
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='source-over';
    drawGroundGlow();
    drawCity();
    ctx.globalAlpha=1;
  }

  function resize(){
    const rect=section.getBoundingClientRect();
    width=rect.width;height=rect.height;
    if(!width||!height)return;
    const dpr=Math.min(window.devicePixelRatio||1,isMobile?1:1.25);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }

  resize();
  if(typeof ResizeObserver!=='undefined'){
    const resizeObserver=new ResizeObserver(resize);
    resizeObserver.observe(section);
  }
  window.addEventListener('resize',resize);
})();
