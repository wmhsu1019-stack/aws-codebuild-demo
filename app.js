const http = require('http');
const port = process.env.PORT || 8080;

const htmlContent = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>炭治郎・水之呼吸 | AWS 自動化部署展示</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      overflow: hidden;
      background-color: #071318;
      font-family: 'Segoe UI', 'Microsoft JhengHei', sans-serif;
      color: #ffffff;
      user-select: none;
    }
    /* 炭治郎經典綠黑市松紋背景疊層 */
    .ichimatsu-bg {
      position: fixed;
      inset: 0;
      opacity: 0.16;
      background-image:
        linear-gradient(45deg, #1b9963 25%, transparent 25%),
        linear-gradient(-45deg, #1b9963 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #1b9963 75%),
        linear-gradient(-45deg, transparent 75%, #1b9963 75%);
      background-size: 80px 80px;
      background-position: 0 0, 0 40px, 40px -40px, -40px 0px;
      z-index: 0;
    }
    canvas {
      position: fixed;
      inset: 0;
      z-index: 1;
      cursor: crosshair;
    }
    .hud {
      position: fixed;
      top: 8%;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
      z-index: 2;
      pointer-events: none;
      width: 90%;
    }
    .badge {
      display: inline-block;
      padding: 6px 16px;
      border-radius: 999px;
      background: rgba(0, 180, 255, 0.18);
      border: 1px solid rgba(56, 189, 248, 0.6);
      color: #7dd3fc;
      font-size: 0.9rem;
      letter-spacing: 2px;
      margin-bottom: 12px;
      box-shadow: 0 0 15px rgba(56, 189, 248, 0.3);
    }
    h1 {
      font-size: clamp(2rem, 5vw, 3.8rem);
      font-weight: 900;
      letter-spacing: 6px;
      text-shadow: 0 0 20px #0284c7, 0 0 40px #38bdf8;
      margin-bottom: 10px;
    }
    .subtitle {
      font-size: 1.1rem;
      color: #bae6fd;
      letter-spacing: 3px;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.8);
    }
    .controls {
      position: fixed;
      bottom: 6%;
      left: 50%;
      transform: translateX(-50%);
      z-index: 3;
      display: flex;
      gap: 14px;
      flex-wrap: wrap;
      justify-content: center;
    }
    button {
      background: linear-gradient(135deg, #0369a1, #0284c7);
      color: #fff;
      border: 1px solid #7dd3fc;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: bold;
      letter-spacing: 1px;
      cursor: pointer;
      box-shadow: 0 0 20px rgba(2, 132, 199, 0.5);
      transition: transform 0.15s, box-shadow 0.15s;
    }
    button:hover {
      transform: translateY(-2px) scale(1.03);
      box-shadow: 0 0 28px rgba(56, 189, 248, 0.9);
    }
    button:active {
      transform: scale(0.97);
    }
  </style>
</head>
<body>
  <div class="ichimatsu-bg"></div>
  <canvas id="battleCanvas"></canvas>

  <div class="hud">
    <div class="badge">AWS CODEPIPELINE 自動化部署戰場</div>
    <h1 id="skillTitle">水之呼吸・壹之型 水面斬！</h1>
    <div class="subtitle">移動滑鼠揮刀斬擊・點擊畫面釋放連擊水花</div>
  </div>

  <div class="controls">
    <button onclick="triggerSkill('水之呼吸・壹之型 水面斬！', '#38bdf8')">壹之型・水面斬</button>
    <button onclick="triggerSkill('水之呼吸・貳之型 水車！', '#0ea5e9')">貳之型・水車</button>
    <button onclick="triggerSkill('水之呼吸・拾之型 生生流轉！', '#60a5fa')">拾之型・生生流轉</button>
    <button onclick="triggerSkill('火之神神樂・圓舞！', '#f97316')">火之神神樂・圓舞</button>
  </div>

  <script>
    const canvas = document.getElementById('battleCanvas');
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    let currentColor = '#38bdf8';
    const slashes = [];
    const droplets = [];
    let waveOffset = 0;

    function triggerSkill(name, color) {
      currentColor = color;
      const titleEl = document.getElementById('skillTitle');
      titleEl.textContent = name;
      titleEl.style.textShadow = \`0 0 25px \${color}, 0 0 50px #ffffff\`;

      // 在畫面中央產生大範圍連擊斬擊波
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          const x1 = width * (0.15 + Math.random() * 0.7);
          const y1 = height * (0.25 + Math.random() * 0.5);
          const x2 = x1 + (Math.random() - 0.5) * 450;
          const y2 = y1 + (Math.random() - 0.5) * 350;
          createSlash(x1, y1, x2, y2, color, 18);
          spawnDroplets((x1 + x2) / 2, (y1 + y2) / 2, color, 35);
        }, i * 90);
      }
    }

    function createSlash(x1, y1, x2, y2, color, lineWidth = 10) {
      slashes.push({ x1, y1, x2, y2, color, lineWidth, alpha: 1 });
    }

    function spawnDroplets(x, y, color, count = 15) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 8;
        droplets.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          radius: 2 + Math.random() * 4.5,
          color: Math.random() > 0.3 ? color : '#ffffff',
          alpha: 1
        });
      }
    }

    let lastX = null, lastY = null;
    window.addEventListener('mousemove', (e) => {
      if (lastX !== null && lastY !== null) {
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        if (dist > 18) {
          createSlash(lastX, lastY, e.clientX, e.clientY, currentColor, 8);
          spawnDroplets(e.clientX, e.clientY, currentColor, 6);
        }
      }
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener('mousedown', (e) => {
      spawnDroplets(e.clientX, e.clientY, currentColor, 30);
      createSlash(e.clientX - 140, e.clientY + 90, e.clientX + 140, e.clientY - 90, currentColor, 16);
    });

    function drawWaves() {
      waveOffset += 0.04;
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 20) {
          const y = height - 90 - layer * 28 +
            Math.sin(x * 0.008 + waveOffset + layer) * 22 +
            Math.cos(x * 0.015 - waveOffset) * 12;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = currentColor === '#f97316'
          ? \`rgba(249, 115, 22, \${0.12 + layer * 0.06})\`
          : \`rgba(14, 165, 233, \${0.14 + layer * 0.07})\`;
        ctx.fill();
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      drawWaves();

      // 繪製日輪刀斬擊軌跡
      for (let i = slashes.length - 1; i >= 0; i--) {
        const s = slashes[i];
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 25;
        ctx.lineWidth = s.lineWidth * s.alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
        ctx.restore();

        s.alpha -= 0.045;
        if (s.alpha <= 0) slashes.splice(i, 1);
      }

      // 繪製水花與火光粒子
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.22; // 重力下墜效果
        d.alpha -= 0.025;

        ctx.save();
        ctx.globalAlpha = Math.max(0, d.alpha);
        ctx.fillStyle = d.color;
        ctx.shadowColor = d.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (d.alpha <= 0) droplets.splice(i, 1);
      }

      requestAnimationFrame(animate);
    }

    animate();
    // 進場自動釋放一次招式
    setTimeout(() => triggerSkill('水之呼吸・壹之型 水面斬！', '#38bdf8'), 500);
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(htmlContent);
});

server.listen(port, () => {
  console.log(\`Server running on port \${port}\`);
});
