// Original procedural CCTV artwork. No downloaded or franchise assets.
const palettes = { dock: ['#121c19', '#394b3e'], workshop: ['#161d1d', '#46514a'], breakroom: ['#1a201c', '#4a5141'], corridor: ['#111b19', '#3f5147'] };
function box(ctx, x, y, w, h, color = '#465044') {
  ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#111b18'; ctx.fillRect(x + 5, y + 4, w - 10, 3);
  ctx.strokeStyle = '#75816b55'; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#92927b44'; ctx.fillRect(x + w * .4, y, w * .12, h);
  ctx.fillStyle = '#202a24'; ctx.fillRect(x + 8, y + h * .64, w * .35, h * .2);
}
function person(ctx, x, y, scale, id) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#030b08aa'; ctx.beginPath(); ctx.ellipse(0, 5, 28, 8, 0, 0, Math.PI * 2); ctx.fill();
  const uniform = id === 'mara' ? '#727465' : id === 'ivo' ? '#465f58' : id === 'lena' ? '#6a6b60' : '#1b2620';
  ctx.fillStyle = '#1b2521'; ctx.fillRect(-14, -52, 11, 54); ctx.fillRect(4, -52, 11, 54);
  ctx.fillStyle = uniform; ctx.beginPath(); ctx.moveTo(-19, -102); ctx.lineTo(14, -102); ctx.lineTo(21, -50); ctx.lineTo(-19, -50); ctx.fill();
  ctx.fillStyle = uniform; ctx.fillRect(-28, -98, 11, 50); ctx.fillRect(17, -98, 11, 50);
  ctx.fillStyle = id === 'unknown' ? '#26392c' : '#8d9680'; ctx.beginPath(); ctx.ellipse(-1, -119, 13, 17, -.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a251d'; ctx.beginPath(); ctx.ellipse(-2, -130, 14, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  if (id !== 'unknown') { ctx.fillStyle = '#adba9a'; ctx.fillRect(7, -91, 5, 9); }
  ctx.restore();
}
export function drawCamera(canvas, room, snapshot, frame = 0) {
  const ctx = canvas.getContext('2d');
  const w = 1100, h = 620;
  if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
  const [dark, light] = palettes[room];
  ctx.fillStyle = dark; ctx.fillRect(0, 0, w, h);
  const wall = ctx.createLinearGradient(0, 80, 0, 440); wall.addColorStop(0, dark); wall.addColorStop(.7, light); wall.addColorStop(1, '#26352c');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, w, 410);
  ctx.fillStyle = '#18251f'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(310, 135); ctx.lineTo(310, 390); ctx.lineTo(0, 620); ctx.fill();
  ctx.fillStyle = '#202d25'; ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(850, 135); ctx.lineTo(850, 390); ctx.lineTo(w, 620); ctx.fill();
  const floor = ctx.createLinearGradient(0, 390, 0, 620); floor.addColorStop(0, '#3b493c'); floor.addColorStop(1, '#121e17');
  ctx.fillStyle = floor; ctx.beginPath(); ctx.moveTo(310, 390); ctx.lineTo(850, 390); ctx.lineTo(w, 620); ctx.lineTo(0, 620); ctx.fill();
  ctx.strokeStyle = '#7d8d7033'; ctx.lineWidth = 1;
  for (let x = -800; x <= 1900; x += 170) { ctx.beginPath(); ctx.moveTo(570 + (x - 570) * .1, 280); ctx.lineTo(x, 620); ctx.stroke(); }
  for (const y of [405, 430, 466, 515, 585]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  // Exposed roof beams and fluorescent fixtures.
  ctx.strokeStyle = '#0d1813'; ctx.lineWidth = 18;
  for (const y of [55, 105, 148]) { ctx.beginPath(); ctx.moveTo(0, y - 55); ctx.lineTo(1100, y + 35); ctx.stroke(); }
  ctx.fillStyle = '#b1b894'; ctx.shadowBlur = 24; ctx.shadowColor = '#b2c9a277'; ctx.fillRect(454, 120, 169, 5); ctx.shadowBlur = 0;
  const glow = ctx.createRadialGradient(540, 220, 10, 540, 220, 380); glow.addColorStop(0, '#b4c69913'); glow.addColorStop(1, '#b4c69900'); ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  if (room === 'dock') {
    ctx.fillStyle = '#15231c'; ctx.fillRect(490, 165, 270, 227);
    ctx.strokeStyle = '#65725d66'; ctx.lineWidth = 3;
    for (let y = 176; y < 390; y += 17) { ctx.beginPath(); ctx.moveTo(494, y); ctx.lineTo(755, y); ctx.stroke(); }
    ctx.fillStyle = '#89917666'; ctx.font = '17px monospace'; ctx.fillText('LOADING / 04', 550, 155);
    for (const a of [[30, 340, 130, 170], [145, 310, 135, 180], [70, 245, 130, 95], [180, 217, 95, 94], [820, 330, 160, 155], [890, 250, 110, 80], [775, 290, 90, 100]]) box(ctx, ...a);
    ctx.fillStyle = '#9b9b6533'; ctx.fillRect(388, 412, 375, 9);
    ctx.strokeStyle = '#141e16'; ctx.lineWidth = 10; for (let x = 390; x < 775; x += 28) { ctx.beginPath(); ctx.moveTo(x, 410); ctx.lineTo(x - 13, 424); ctx.stroke(); }
    ctx.fillStyle = '#3e5142'; ctx.fillRect(318, 330, 65, 106); ctx.fillStyle = '#0a1711'; ctx.fillRect(333, 315, 39, 70); ctx.fillRect(308, 420, 18, 37); ctx.fillRect(373, 420, 18, 37);
  } else if (room === 'workshop') {
    ctx.fillStyle = '#1c2a24'; ctx.fillRect(332, 204, 200, 150);
    ctx.strokeStyle = '#687362'; ctx.lineWidth = 3; for (let x = 350; x < 510; x += 24) { ctx.beginPath(); ctx.moveTo(x, 223); ctx.lineTo(x - 8, 278); ctx.stroke(); }
    ctx.fillStyle = '#56614d'; ctx.fillRect(300, 350, 380, 23); ctx.fillStyle = '#1d2d23'; ctx.fillRect(315, 373, 18, 100); ctx.fillRect(645, 373, 18, 100);
    box(ctx, 724, 225, 100, 180, '#394b3e'); ctx.fillStyle = '#98b68e'; for (let y = 250; y < 350; y += 22) ctx.fillRect(739, y, 7, 4);
    ctx.fillStyle = '#242e25'; ctx.fillRect(50, 280, 153, 230); ctx.strokeStyle = '#81897555'; ctx.strokeRect(50, 280, 153, 230);
    ctx.fillStyle = '#899176'; ctx.font = '14px monospace'; ctx.fillText('RELAY / B', 735, 211);
  } else if (room === 'breakroom') {
    ctx.fillStyle = '#17251b'; ctx.fillRect(340, 200, 160, 150); ctx.fillStyle = '#5f706055'; ctx.fillRect(350, 211, 140, 130);
    ctx.strokeStyle = '#1b2b20'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(420, 210); ctx.lineTo(420, 345); ctx.stroke();
    ctx.fillStyle = '#45513e'; ctx.fillRect(410, 367, 290, 25); ctx.fillStyle = '#1c2b1f'; ctx.fillRect(442, 391, 14, 80); ctx.fillRect(662, 391, 14, 80);
    for (const x of [380, 665]) { ctx.fillStyle = '#283a2b'; ctx.fillRect(x, 335, 45, 75); ctx.fillRect(x + 3, 410, 8, 52); ctx.fillRect(x + 34, 410, 8, 52); }
    ctx.fillStyle = '#25352a'; ctx.fillRect(760, 225, 72, 178); ctx.fillStyle = '#536450'; ctx.fillRect(772, 236, 47, 57);
    ctx.fillStyle = '#999b78'; ctx.fillRect(540, 347, 12, 21); ctx.fillStyle = '#637356'; ctx.fillRect(602, 352, 16, 15);
    ctx.font = '15px monospace'; ctx.fillStyle = '#89917688'; ctx.fillText('LEAVE IT AS YOU FOUND IT', 519, 227);
  } else {
    ctx.fillStyle = '#09150e'; ctx.fillRect(480, 173, 200, 221);
    ctx.strokeStyle = '#61715a'; ctx.lineWidth = 7; ctx.strokeRect(480, 173, 200, 221);
    ctx.fillStyle = '#3f523e'; ctx.fillRect(521, 194, 121, 190); ctx.fillStyle = '#849273'; ctx.fillRect(623, 294, 7, 20);
    ctx.font = '14px monospace'; ctx.fillStyle = '#94a281'; ctx.fillText('SECURITY', 544, 246);
    ctx.fillStyle = '#365a3f'; ctx.fillRect(538, 142, 84, 19); ctx.fillStyle = '#a5c394'; ctx.fillText('OFFICE', 551, 157);
    ctx.strokeStyle = '#65745b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 275); ctx.lineTo(480, 320); ctx.moveTo(w, 275); ctx.lineTo(680, 320); ctx.stroke();
    ctx.fillStyle = '#667b5e'; ctx.fillRect(420, 270, 20, 28); ctx.fillStyle = '#9abd81'; ctx.fillRect(425, 275, 6, 7);
  }
  if (snapshot) for (const [i, id] of snapshot.occupants.entries()) person(ctx, 625 + i * 100 - (room === 'corridor' ? 60 : 0), 460 + i * 27, room === 'corridor' ? 1.35 : .86 + i * .12, id);
  // Film grain, scan lines and optical vignetting are cosmetic only.
  ctx.globalAlpha = .07;
  for (let i = 0; i < 2100; i++) { const n = Math.sin(i * 127.1 + frame * .8) * 43758.5453; const v = n - Math.floor(n); ctx.fillStyle = v > .5 ? '#d7e9bf' : '#020b06'; ctx.fillRect((i * 71.7) % w, (i * 43.3) % h, 2, 2); }
  ctx.globalAlpha = 1; ctx.fillStyle = '#02090222'; for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  const vignette = ctx.createRadialGradient(550, 300, 180, 550, 300, 650); vignette.addColorStop(0, '#00000000'); vignette.addColorStop(1, '#000d09ce'); ctx.fillStyle = vignette; ctx.fillRect(0, 0, w, h);
}
