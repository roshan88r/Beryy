import {
  Butterfly,
  FallingItem,
  Firefly,
  FloatingPopup,
  GroundRoller,
  Particle,
  PipState,
} from './types';

const INK = '#4A3525';

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number
): void {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawW = w;
    drawH = w / imgRatio;
    offsetY = (h - drawH) * 0.55;
  } else {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = (w - drawW) * 0.5;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

export function drawMeadowBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  dayImg: HTMLImageElement | null,
  sunsetImg: HTMLImageElement | null,
  sunsetBlend: number,
  feverActive: boolean,
  time: number
): void {
  // 1. Cozy fallback painterly gradient (shown instantly while images load or if unavailable)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  if (sunsetBlend < 0.5) {
    skyGrad.addColorStop(0, '#BCE5EE');
    skyGrad.addColorStop(0.55, '#E9F5EA');
    skyGrad.addColorStop(1, '#C9E4A6');
  } else {
    skyGrad.addColorStop(0, '#C7B8DC');
    skyGrad.addColorStop(0.55, '#F9C99B');
    skyGrad.addColorStop(1, '#A6B87A');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Hand-painted storybook day meadow backdrop
  if (dayImg && dayImg.complete && dayImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 1;
    drawImageCover(ctx, dayImg, w, h);
    ctx.restore();
  }

  // 3. Smooth twilight/golden-hour crossfade as levels advance
  if (sunsetBlend > 0.01 && sunsetImg && sunsetImg.complete && sunsetImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, sunsetBlend));
    drawImageCover(ctx, sunsetImg, w, h);
    ctx.restore();
  }

  // 4. Sunny Party warm golden-rainbow shimmer wash in upper sky
  if (feverActive) {
    ctx.save();
    const pulse = 0.14 + Math.sin(time * 6) * 0.04;
    const feverGrad = ctx.createLinearGradient(0, 0, w, groundY * 0.7);
    feverGrad.addColorStop(0, `rgba(254, 240, 138, ${pulse})`);
    feverGrad.addColorStop(0.5, `rgba(253, 186, 116, ${pulse * 0.85})`);
    feverGrad.addColorStop(1, `rgba(249, 168, 212, ${pulse})`);
    ctx.fillStyle = feverGrad;
    ctx.fillRect(0, 0, w, groundY);
    ctx.restore();
  }

  // 5. Subtle warm meadow path band at Pip's ground line so characters pop cleanly
  const grassBandGrad = ctx.createLinearGradient(0, groundY - 12, 0, h);
  grassBandGrad.addColorStop(0, 'rgba(104, 152, 76, 0.0)');
  grassBandGrad.addColorStop(0.28, 'rgba(92, 140, 66, 0.45)');
  grassBandGrad.addColorStop(0.65, 'rgba(71, 115, 53, 0.78)');
  grassBandGrad.addColorStop(1, 'rgba(54, 92, 41, 0.92)');
  ctx.fillStyle = grassBandGrad;
  ctx.fillRect(0, groundY - 12, w, h - groundY + 12);

  // 6. Soft overhanging leafy corner sprigs (framing the orchard canopy without blocking sky)
  drawCanopyCorner(ctx, 0, 0, 1, time);
  drawCanopyCorner(ctx, w, 0, -1, time + 1.4);
}

function drawCanopyCorner(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  flipX: 1 | -1,
  time: number
): void {
  const sway = Math.sin(time * 1.4) * 3;
  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.scale(flipX, 1);

  // Soft branch stem
  ctx.strokeStyle = '#6D4C3D';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 18);
  ctx.quadraticCurveTo(42, 32 + sway * 0.5, 92, 16 + sway);
  ctx.stroke();

  const leaves = [
    { x: 18, y: 12, r: 22, c: '#5B9A4C' },
    { x: 48, y: 20 + sway * 0.3, r: 20, c: '#74B45E' },
    { x: 80, y: 14 + sway * 0.6, r: 17, c: '#8AC56E' },
    { x: 26, y: 34 + sway * 0.2, r: 16, c: '#4E8742' },
    { x: 64, y: 34 + sway * 0.5, r: 15, c: '#68A653' },
  ];

  for (const lf of leaves) {
    ctx.fillStyle = lf.c;
    ctx.beginPath();
    ctx.arc(lf.x, lf.y, lf.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny pink orchard blossoms
  ctx.fillStyle = '#FFE4E8';
  ctx.beginPath();
  ctx.arc(42, 26 + sway * 0.3, 5, 0, Math.PI * 2);
  ctx.arc(74, 24 + sway * 0.5, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawForegroundGrass(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
): void {
  ctx.save();
  const step = 36;
  const count = Math.ceil(w / step) + 1;
  for (let i = 0; i < count; i++) {
    const bx = i * step + (i % 2) * 8;
    const sway = Math.sin(time * 2.1 + i * 0.7) * 4;
    const bladeH = 16 + (i % 3) * 6;
    ctx.strokeStyle = i % 2 === 0 ? '#4B7D3A' : '#5E9347';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, h + 2);
    ctx.quadraticCurveTo(bx + sway * 0.5, h - bladeH * 0.6, bx + sway, h - bladeH);
    ctx.stroke();

    // Occasional tiny meadow daisy
    if (i % 5 === 2) {
      const fx = bx + sway;
      const fy = h - bladeH - 2;
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(fx, fy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawAmbientCritters(
  ctx: CanvasRenderingContext2D,
  butterflies: Butterfly[],
  fireflies: Firefly[],
  sunsetBlend: number,
  time: number
): void {
  // Fluttering butterflies
  for (const b of butterflies) {
    const flap = Math.abs(Math.sin(time * 11 + b.wingPhase));
    const wingW = b.size * (0.35 + flap * 0.65);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(Math.atan2(b.vy, b.vx) * 0.15);

    ctx.fillStyle = b.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;

    // Left wing
    ctx.beginPath();
    ctx.ellipse(-wingW * 0.55, -2, wingW * 0.6, b.size * 0.55, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Right wing
    ctx.beginPath();
    ctx.ellipse(wingW * 0.55, -2, wingW * 0.6, b.size * 0.55, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiny body
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.8, b.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Evening fireflies appear smoothly during Golden Orchard & Firefly Twilight
  if (sunsetBlend > 0.3) {
    const visibility = Math.min(1, (sunsetBlend - 0.3) / 0.5);
    for (const f of fireflies) {
      const glow = (0.45 + 0.55 * Math.sin(time * 3.5 + f.phase)) * visibility;
      ctx.save();
      ctx.globalAlpha = glow;
      const g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.radius * 3.2);
      g.addColorStop(0, '#FEF08A');
      g.addColorStop(0.5, 'rgba(251, 191, 36, 0.45)');
      g.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

export function drawPip(
  ctx: CanvasRenderingContext2D,
  pip: PipState,
  groundY: number,
  feverActive: boolean,
  time: number
): void {
  // Invulnerability gentle blink
  if (pip.invulnTimer > 0 && Math.floor(pip.invulnTimer * 16) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.52;
  } else {
    ctx.save();
  }

  // Ground shadow beneath Pip (shrinks softly as Pip hops higher)
  const heightAboveGround = Math.max(0, groundY - pip.y);
  const shadowScale = Math.max(0.45, 1 - heightAboveGround / 280);
  ctx.fillStyle = 'rgba(46, 74, 34, 0.28)';
  ctx.beginPath();
  ctx.ellipse(pip.x, groundY + 4, 38 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sunny Party gentle golden aura behind Pip
  if (feverActive) {
    const auraR = 54 + Math.sin(time * 10) * 5;
    const auraGrad = ctx.createRadialGradient(pip.x, pip.y - 36, 8, pip.x, pip.y - 36, auraR);
    auraGrad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
    auraGrad.addColorStop(0.65, 'rgba(251, 191, 36, 0.22)');
    auraGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(pip.x, pip.y - 36, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pivot at Pip's feet for natural squash-and-stretch
  ctx.translate(pip.x, pip.y);
  ctx.scale(pip.facing * pip.scaleX, pip.scaleY);

  const trot = pip.onGround ? Math.sin(pip.runCycle) * Math.min(1, Math.abs(pip.vx) / 220) : 0;

  // Fluffy cottontail behind body
  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-26, -24 + Math.abs(trot) * 2, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Back foot
  ctx.fillStyle = '#E8CEB0';
  ctx.beginPath();
  ctx.ellipse(-12 - trot * 9, -6 + (pip.onGround ? 0 : 4), 11, 7, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Plump bunny body
  ctx.fillStyle = '#F7E9D7';
  ctx.beginPath();
  ctx.ellipse(-2, -28, 25, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream belly patch
  ctx.fillStyle = '#FFFBF2';
  ctx.beginPath();
  ctx.ellipse(5, -24, 15, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front foot
  ctx.fillStyle = '#F7E9D7';
  ctx.beginPath();
  ctx.ellipse(10 + trot * 9, -5 + (pip.onGround ? 0 : 3), 12, 7, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cozy red scarf fluttering gently behind Pip
  const scarfFlutter = Math.sin(time * 9) * 3 - pip.earLag * 0.4;
  ctx.fillStyle = '#D94B43';
  ctx.beginPath();
  ctx.moveTo(-14, -44);
  ctx.quadraticCurveTo(-30, -40 + scarfFlutter, -38, -32 + scarfFlutter);
  ctx.quadraticCurveTo(-32, -26 + scarfFlutter, -14, -36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back bunny ear (with spring lag!)
  ctx.save();
  ctx.translate(-8, -68);
  ctx.rotate(-0.24 + pip.earLag * 0.03);
  ctx.fillStyle = '#E8CEB0';
  ctx.beginPath();
  ctx.ellipse(0, -17, 9, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F7B6C2';
  ctx.beginPath();
  ctx.ellipse(1, -16, 4.5, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bunny head
  ctx.fillStyle = '#F7E9D7';
  ctx.beginPath();
  ctx.ellipse(2, -57, 23, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front bunny ear
  ctx.save();
  ctx.translate(4, -71);
  ctx.rotate(0.1 + pip.earLag * 0.035);
  ctx.fillStyle = '#F7E9D7';
  ctx.beginPath();
  ctx.ellipse(0, -18, 9.5, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F7B6C2';
  ctx.beginPath();
  ctx.ellipse(1.5, -17, 4.8, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Scarf collar wrap
  ctx.fillStyle = '#E0544C';
  ctx.beginPath();
  ctx.roundRect(-16, -44, 34, 10, 5);
  ctx.fill();
  ctx.stroke();

  // Rosy cheek
  ctx.fillStyle = 'rgba(244, 134, 152, 0.55)';
  ctx.beginPath();
  ctx.ellipse(14, -52, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes
  if (pip.expression === 'oops') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    // Cute "> <" startled eye
    ctx.beginPath();
    ctx.moveTo(6, -63);
    ctx.lineTo(13, -59);
    ctx.lineTo(6, -55);
    ctx.stroke();
  } else if (pip.isBlinking || pip.expression === 'excited') {
    // Joyful curved happy "^" eye
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(10, -58, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (pip.expression === 'starry' || feverActive) {
    // Sparkly star eye
    drawMiniStar(ctx, 10, -59, 6.5, '#F59E0B', INK);
  } else {
    // Bright cheerful storybook eye with shine
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(10, -59, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(11.6, -60.6, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute pink nose & smile
  ctx.fillStyle = '#EB8598';
  ctx.beginPath();
  ctx.ellipse(21, -56, 3.6, 2.7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (pip.expression === 'oops') {
    ctx.arc(17, -49, 3, 0, Math.PI * 2);
  } else if (pip.expression === 'excited') {
    ctx.arc(17, -52, 4.5, 0.1, Math.PI - 0.1);
  } else {
    ctx.moveTo(15, -51);
    ctx.quadraticCurveTo(18.5, -48.5, 21.5, -51.5);
  }
  ctx.stroke();

  // Woven wicker catch basket held in front!
  drawBasket(ctx, 22, -31, pip.basketFillCount);

  // Front paw holding the basket
  ctx.fillStyle = '#F7E9D7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(10, -31, 8, 6, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawBasket(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  fillCount: number
): void {
  ctx.save();
  ctx.translate(bx, by);

  // Visible colorful berries peeking out of the basket!
  const visibleBerries = Math.min(5, Math.floor(fillCount / 2));
  const peekColors = ['#E63946', '#3B66D4', '#F4A236', '#E63946', '#FBBF24'];
  for (let i = 0; i < visibleBerries; i++) {
    const px = -14 + i * 7;
    const py = -12 - (i % 2) * 3;
    ctx.fillStyle = peekColors[i % peekColors.length];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Basket tapered woven body
  ctx.fillStyle = '#D99B4E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-24, -10);
  ctx.lineTo(24, -10);
  ctx.lineTo(17, 14);
  ctx.quadraticCurveTo(0, 18, -17, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Woven cross-hatch lines
  ctx.strokeStyle = '#A86E2B';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-20, -2);
  ctx.lineTo(20, -2);
  ctx.moveTo(-18, 6);
  ctx.lineTo(18, 6);
  ctx.moveTo(-8, -10);
  ctx.lineTo(-6, 15);
  ctx.moveTo(8, -10);
  ctx.lineTo(6, 15);
  ctx.stroke();

  // Thick braided rim
  ctx.fillStyle = '#EAB567';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-27, -14, 54, 8, 4);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawFallingItem(
  ctx: CanvasRenderingContext2D,
  item: FallingItem,
  groundY: number,
  time: number
): void {
  const isTelegraph = item.telegraphTimer > 0;
  const distToGround = Math.max(0, groundY - item.y);

  // Subtle landing shadow on meadow grass so kids can easily line up Pip!
  if (!isTelegraph) {
    const proximity = Math.max(0.15, 1 - distToGround / (groundY * 0.92));
    ctx.save();
    ctx.fillStyle =
      item.type === 'pinecone'
        ? `rgba(120, 53, 15, ${0.14 + proximity * 0.22})`
        : `rgba(46, 74, 34, ${0.08 + proximity * 0.22})`;
    ctx.beginPath();
    ctx.ellipse(
      item.x,
      groundY + 5,
      item.radius * (0.45 + proximity * 0.55),
      5.5 * (0.5 + proximity * 0.5),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  let drawX = item.x;
  let drawY = item.y;
  let scale = 1;

  if (isTelegraph) {
    const p = 1 - item.telegraphTimer / item.telegraphDuration;
    drawX += Math.sin(time * 36 + item.id) * 4.5;
    scale = 0.65 + p * 0.4;

    // Clear windup telegraph halo (distinct dashed warning ring for pinecones!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(drawX, drawY, item.radius + 9 + (1 - p) * 6, 0, Math.PI * 2);
    if (item.type === 'pinecone') {
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(217, 75, 67, 0.85)';
      ctx.lineWidth = 2.6;
    } else {
      ctx.strokeStyle = 'rgba(255, 253, 245, 0.8)';
      ctx.lineWidth = 2.2;
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.translate(drawX, drawY);
  ctx.rotate(item.rotation);
  ctx.scale(scale, scale);

  switch (item.type) {
    case 'strawberry':
      drawStrawberry(ctx, item.radius);
      break;
    case 'blueberry':
      drawBlueberry(ctx, item.radius);
      break;
    case 'apple':
      drawSunApple(ctx, item.radius);
      break;
    case 'star':
      drawGoldenStar(ctx, item.radius, time);
      break;
    case 'heart':
      drawHeartBlossom(ctx, item.radius);
      break;
    case 'pinecone':
      drawPinecone(ctx, item.radius, false);
      break;
  }

  ctx.restore();
}

function drawStrawberry(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.fillStyle = '#E63946';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, r * 1.05);
  ctx.bezierCurveTo(-r * 1.15, r * 0.25, -r * 0.95, -r * 0.85, 0, -r * 0.65);
  ctx.bezierCurveTo(r * 0.95, -r * 0.85, r * 1.15, r * 0.25, 0, r * 1.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden seeds
  ctx.fillStyle = '#FDE68A';
  const seeds = [
    [-7, -2],
    [7, -2],
    [0, 3],
    [-5, 9],
    [5, 9],
    [0, -7],
  ];
  for (const [sx, sy] of seeds) {
    ctx.beginPath();
    ctx.ellipse(sx * (r / 22), sy * (r / 22), 1.8, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gloss highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.2, r * 0.16, r * 0.3, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Leafy green cap
  ctx.fillStyle = '#4D9B45';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.65, -r * 0.62);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.35, 0, -r * 0.72);
  ctx.quadraticCurveTo(r * 0.2, -r * 0.35, r * 0.65, -r * 0.62);
  ctx.quadraticCurveTo(r * 0.25, -r * 0.95, 0, -r * 0.82);
  ctx.quadraticCurveTo(-r * 0.25, -r * 0.95, -r * 0.65, -r * 0.62);
  ctx.fill();
  ctx.stroke();
}

function drawBlueberry(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.fillStyle = '#3B66D4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 1, r * 0.88, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft indigo shading crescent
  ctx.fillStyle = 'rgba(147, 197, 253, 0.35)';
  ctx.beginPath();
  ctx.arc(-r * 0.28, -r * 0.2, r * 0.28, 0, Math.PI * 2);
  ctx.fill();

  // Crown calyx
  ctx.fillStyle = '#25449A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-6, -r * 0.75);
  ctx.lineTo(-2, -r * 0.98);
  ctx.lineTo(0, -r * 0.76);
  ctx.lineTo(3, -r * 0.98);
  ctx.lineTo(6, -r * 0.75);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawSunApple(ctx: CanvasRenderingContext2D, r: number): void {
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  grad.addColorStop(0, '#FDE047');
  grad.addColorStop(0.55, '#F59E0B');
  grad.addColorStop(1, '#EA580C');

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.65);
  ctx.bezierCurveTo(r * 1.05, -r * 1.05, r * 1.15, r * 0.7, 0, r * 0.92);
  ctx.bezierCurveTo(-r * 1.15, r * 0.7, -r * 1.05, -r * 1.05, 0, -r * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stem & leaf
  ctx.strokeStyle = '#6D4C3D';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.68);
  ctx.quadraticCurveTo(3, -r * 1.1, 6, -r * 1.15);
  ctx.stroke();

  ctx.fillStyle = '#5CA94E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(9, -r * 0.95, 7, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gloss
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.25, r * 0.16, r * 0.28, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawMiniStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  fill: string,
  stroke?: string
): void {
  const innerR = outerR * 0.48;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * rad;
    const y = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

function drawGoldenStar(ctx: CanvasRenderingContext2D, r: number, time: number): void {
  // Soft warm outer glow
  const glowR = r * (1.45 + Math.sin(time * 8) * 0.12);
  const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, glowR);
  g.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
  g.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, glowR, 0, Math.PI * 2);
  ctx.fill();

  drawMiniStar(ctx, 0, 0, r * 1.05, '#FBBF24', INK);
  drawMiniStar(ctx, 0, 0, r * 0.58, '#FEF3C7');

  // Cute tiny smiling star face
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-4.5, -1, 1.8, 0, Math.PI * 2);
  ctx.arc(4.5, -1, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 1.5, 3, 0.15, Math.PI - 0.15);
  ctx.stroke();
}

function drawHeartBlossom(ctx: CanvasRenderingContext2D, r: number): void {
  // Soft pink halo
  ctx.fillStyle = 'rgba(244, 114, 182, 0.24)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Heart shape
  ctx.fillStyle = '#F472B6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.78);
  ctx.bezierCurveTo(-r * 1.15, r * 0.1, -r * 0.95, -r * 0.9, 0, -r * 0.3);
  ctx.bezierCurveTo(r * 0.95, -r * 0.9, r * 1.15, r * 0.1, 0, r * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gloss shine
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.24, r * 0.15, r * 0.24, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPinecone(ctx: CanvasRenderingContext2D, r: number, isRoller: boolean): void {
  // Spiky distinct silhouette (easy to tell apart from round berries even without color!)
  const spikes = 10;
  ctx.fillStyle = isRoller ? '#5C3A21' : '#6F472B';
  ctx.strokeStyle = '#362115';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i * Math.PI) / spikes;
    const rad = i % 2 === 0 ? r * 1.12 : r * 0.76;
    const x = Math.cos(angle) * rad;
    const y = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner wood-scale ring
  ctx.fillStyle = '#8B5E3C';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();

  // Grumpy little eyebrows + sleepy eyes (playful visual warning!)
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.arc(-5, -1, 3.3, 0, Math.PI * 2);
  ctx.arc(5, -1, 3.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2B1810';
  ctx.beginPath();
  ctx.arc(-4.5, -0.5, 1.7, 0, Math.PI * 2);
  ctx.arc(4.5, -0.5, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Grumpy brows
  ctx.strokeStyle = '#2B1810';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, -6);
  ctx.lineTo(-2, -3.5);
  ctx.moveTo(9, -6);
  ctx.lineTo(2, -3.5);
  ctx.stroke();
}

export function drawGroundRoller(
  ctx: CanvasRenderingContext2D,
  roller: GroundRoller,
  w: number,
  groundY: number,
  time: number
): void {
  if (roller.telegraphTimer > 0) {
    // Clear edge warning signpost before pinecone rolls in!
    const edgeX = roller.dir === 1 ? 38 : w - 38;
    const bob = Math.sin(time * 18) * 4;
    ctx.save();
    ctx.translate(edgeX, groundY - 38 + bob);

    // Warm cream circular warning badge with directional chevron + spiky icon
    ctx.fillStyle = '#FFF7ED';
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Exclamation + arrow direction
    ctx.fillStyle = '#C2410C';
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(roller.dir === 1 ? '!' : '!', 0, -1);

    // Directional chevron
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const ax = roller.dir === 1 ? 29 : -29;
    ctx.beginPath();
    ctx.moveTo(ax - roller.dir * 5, -7);
    ctx.lineTo(ax + roller.dir * 3, 0);
    ctx.lineTo(ax - roller.dir * 5, 7);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Rolling ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(46, 74, 34, 0.34)';
  ctx.beginPath();
  ctx.ellipse(roller.x, groundY + 5, roller.radius * 0.95, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(roller.x, roller.y);
  ctx.rotate(roller.rotation);
  drawPinecone(ctx, roller.radius, true);
  ctx.restore();
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p.active) continue;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (p.shape === 'star') {
      drawMiniStar(ctx, 0, 0, p.size, p.color);
    } else if (p.shape === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.shape === 'petal' || p.shape === 'leaf') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.2, p.size * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export function drawFloatingPopups(
  ctx: CanvasRenderingContext2D,
  popups: FloatingPopup[]
): void {
  for (let i = 0; i < popups.length; i++) {
    const pop = popups[i];
    if (!pop.active) continue;

    const progress = 1 - pop.life / pop.maxLife;
    const alpha = progress > 0.65 ? 1 - (progress - 0.65) / 0.35 : 1;
    const bounce = progress < 0.18 ? 0.8 + (progress / 0.18) * 0.35 : 1.05;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(pop.x, pop.y);
    ctx.scale(pop.scale * bounce, pop.scale * bounce);
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#FFFDF5';
    ctx.strokeText(pop.text, 0, 0);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, 0, 0);
    ctx.restore();
  }
}
