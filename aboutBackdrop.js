(function(){
  const section=document.getElementById('about');
  const canvas=document.getElementById('aboutBackdropCanvas');
  if(!section||!canvas)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;

  const isMobile=matchMedia('(max-width:760px),(pointer:coarse)').matches;
  const frontFaces=['rgba(143,91,30,.42)','rgba(100,20,39,.43)','rgba(85,77,91,.42)','rgba(79,48,37,.44)','rgba(72,79,131,.42)'];
  const sideFaces=['rgba(44,30,65,.56)','rgba(24,33,102,.6)','rgba(107,28,47,.56)','rgba(31,55,125,.55)','rgba(125,52,29,.5)'];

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
      ctx.fillStyle='rgba(195,122,52,.28)';
      ctx.fill();
      ctx.strokeStyle=b.palette%2?'rgba(255,42,61,.28)':'rgba(47,91,255,.25)';
      ctx.lineWidth=.8;
      ctx.strokeRect(x,top,w,y-top);

      const cols=Math.max(2,Math.floor(w/17)),rows=Math.max(2,Math.floor((y-top)/18));
      for(let col=0;col<cols;col++){
        for(let row=0;row<rows;row++){
          const lit=(col*3+row*5+i)%9===0;
          ctx.globalAlpha=lit ? .4 : .3;
          ctx.fillStyle=lit?'#d8bd9a':'#170d20';
          ctx.fillRect(x+5+col*(w-10)/cols,top+7+row*(y-top-12)/rows,3,4);
        }
      }
    }
    ctx.globalAlpha=1;
  }

  function draw(){
    if(!width||!height)return;
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='source-over';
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
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(section);
  window.addEventListener('resize',resize);
})();
