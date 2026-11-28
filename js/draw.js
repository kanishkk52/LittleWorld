export const TAU = Math.PI * 2;
export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const mix = (a, b, amount) => a + (b - a) * amount;

export function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}

export function rounded(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function line(ctx, points, color, width = 3) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function text(ctx, value, x, y, size = 20, color = '#6d4655', italic = false) {
  ctx.fillStyle = color;
  ctx.font = (italic ? 'italic ' : '') + size + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function heart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.bezierCurveTo(-24, -7, -8, -24, 0, -11);
  ctx.bezierCurveTo(8, -24, 24, -7, 0, 7);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function sparkle(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * .18, -size * .18, size, 0);
  ctx.quadraticCurveTo(size * .18, size * .18, 0, size);
  ctx.quadraticCurveTo(-size * .18, size * .18, -size, 0);
  ctx.quadraticCurveTo(-size * .18, -size * .18, 0, -size);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function backdrop(ctx, color, accent, time = 0) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 480, 480);
  ellipse(ctx, 240, 228, 200, 185, '#ffffff45');
  for (let index = 0; index < 8; index++) {
    const x = 30 + (index * 73) % 430;
    const y = 35 + (index * 127) % 395 + Math.sin(time + index) * 4;
    sparkle(ctx, x, y, index % 2 ? 4 : 7, accent);
  }
}

export function lily(ctx, x, y, size, color = '#f2bdd1', opening = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const scale = Math.max(.12, opening);
  ctx.scale(size / 48, size / 48);
  if (opening < .3) {
    ellipse(ctx, 0, -8, 8 + opening * 10, 17 + opening * 8, color, -.1);
    line(ctx, [{x: 0, y: 6}, {x: 1, y: -24}], '#b9809966', 1);
    ctx.restore();
    return;
  }
  for (let index = 0; index < 6; index++) {
    ctx.save();
    ctx.rotate(index * TAU / 6);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-24 * scale, -13, -15 * scale, -40 * scale, 0, -50 * scale);
    ctx.bezierCurveTo(13 * scale, -34 * scale, 25 * scale, -12, 0, 6);
    const gradient = ctx.createLinearGradient(0, 5, 0, -50);
    gradient.addColorStop(0, '#bd658b');
    gradient.addColorStop(.38, color);
    gradient.addColorStop(1, '#fff9f1');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = '#b6678833';
    ctx.lineWidth = .8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -20 * scale, 0, -40 * scale);
    ctx.strokeStyle = '#e0a3bc';
    ctx.stroke();
    if (opening > .5) {
      ellipse(ctx, 3, -19 * scale, 1.1, 1.5, '#a652793e');
      ellipse(ctx, -5, -24 * scale, 1, 1.3, '#a6527955');
    }
    ctx.restore();
  }
  ellipse(ctx, 0, 1, 7, 7, '#f4dc8b');
  for (let index = 0; index < 5; index++) {
    const angle = index * TAU / 5;
    const px = Math.sin(angle) * 12 * opening;
    const py = Math.cos(angle) * 12 * opening;
    line(ctx, [{x: 0, y: 0}, {x: px, y: py}], '#9c8c42', 1.2);
    ellipse(ctx, px, py, 2.3, 3.4, '#a97542', angle);
  }
  ctx.restore();
}

export function leaf(ctx, x, y, length, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-22, -length * .7, 0, -length);
  ctx.quadraticCurveTo(20, -length * .5, 0, 0);
  ctx.fillStyle = '#708c68';
  ctx.fill();
  line(ctx, [{x: 0, y: 0}, {x: 0, y: -length * .85}], '#becb91', 1);
  ctx.restore();
}

export function ribbon(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-65, -47, -68, 12, 0, 4);
  ctx.bezierCurveTo(63, 11, 67, -47, 0, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-34, 56);
  ctx.lineTo(-17, 49);
  ctx.lineTo(-9, 60);
  ctx.lineTo(5, 0);
  ctx.moveTo(5, 0);
  ctx.lineTo(31, 50);
  ctx.lineTo(17, 44);
  ctx.lineTo(13, 56);
  ctx.lineTo(-5, 0);
  ctx.fill();
  rounded(ctx, -8, -10, 16, 19, 5, color, '#fff5');
  ctx.restore();
}

export function face(ctx, x, y, mood = 'happy', scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, -25, 8, 9, 5, '#dc8e8c77');
  ellipse(ctx, 25, 8, 9, 5, '#dc8e8c77');
  if (mood === 'sour') {
    line(ctx, [{x: -23, y: -8}, {x: -15, y: -4}, {x: -23, y: 0}], '#58433f', 3);
    line(ctx, [{x: 23, y: -8}, {x: 15, y: -4}, {x: 23, y: 0}], '#58433f', 3);
    line(ctx, [{x: -7, y: 12}, {x: -3, y: 8}, {x: 1, y: 12}, {x: 5, y: 8}], '#58433f', 2.5);
  } else {
    ellipse(ctx, -17, -5, 3, 4, '#58433f');
    ellipse(ctx, 17, -5, 3, 4, '#58433f');
    ctx.beginPath();
    ctx.arc(0, 4, 9, .15, Math.PI - .15);
    ctx.strokeStyle = '#58433f';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();
}

export function plate(ctx, x, y, radius, color = '#fff9ec') {
  ellipse(ctx, x + 2, y + 12, radius, radius * .97, '#76514018');
  ellipse(ctx, x, y, radius, radius, color);
  ctx.beginPath();
  ctx.arc(x, y, radius - 12, 0, TAU);
  ctx.strokeStyle = '#ccaba24d';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function mangoFruit(ctx, x, y, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-15, -90);
  ctx.bezierCurveTo(105, -111, 108, 22, 29, 99);
  ctx.bezierCurveTo(-8, 134, -90, 93, -80, 11);
  ctx.bezierCurveTo(-75, -49, -68, -82, -15, -90);
  const gradient = ctx.createLinearGradient(-75, -55, 80, 60);
  gradient.addColorStop(0, '#bdd26e');
  gradient.addColorStop(.48, '#8ca848');
  gradient.addColorStop(1, '#51713c');
  ctx.fillStyle = gradient;
  ctx.fill();
  ellipse(ctx, -33, -30, 18, 38, '#eff0a02b', .4);
  line(ctx, [{x: -5, y: -90}, {x: 0, y: -111}], '#80653e', 6);
  leaf(ctx, -1, -105, 46, 1.3);
  face(ctx, 0, 13, 'happy', .85);
  ctx.restore();
}

export function mangoSlice(ctx, x, y, angle = 0, bites = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const shape = new Path2D();
  shape.moveTo(-43, -47);
  shape.bezierCurveTo(44, -42, 66, 12, 17, 64);
  shape.bezierCurveTo(1, 6, -14, -14, -43, -47);
  ctx.fillStyle = '#6b8a46';
  ctx.fill(shape);
  ctx.save();
  ctx.scale(.86, .9);
  ctx.fillStyle = '#faf2ac';
  ctx.fill(shape);
  ctx.restore();
  if (bites > 0) {
    ctx.globalCompositeOperation = 'destination-out';
    ellipse(ctx, 19, -15, 24, 24, '#fff');
    ellipse(ctx, 8, -27, 18, 18, '#fff');
  }
  ctx.restore();
}

export function berry(ctx, x, y, type, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (type === 'blueberry') {
    ellipse(ctx, 0, 0, 10, 10, '#5b5d99');
    ellipse(ctx, -3, -3, 4, 4, '#9698c7');
    sparkle(ctx, 3, 2, 3, '#333b67');
  } else {
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.bezierCurveTo(-18, -23, 14, -23, 14, -6);
    ctx.quadraticCurveTo(10, 10, 0, 18);
    ctx.quadraticCurveTo(-10, 11, -13, -6);
    ctx.fillStyle = '#d5727c';
    ctx.fill();
    for (const [sx, sy] of [[-5,-6],[5,-6],[0,2],[0,10]]) ellipse(ctx,sx,sy,1.2,2,'#ffe0a9');
    leaf(ctx, 0, -13, 15, -.9);
    leaf(ctx, 0, -13, 15, .9);
  }
  ctx.restore();
}

export function noodleCake(ctx, x, y, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  rounded(ctx, -65, -43, 130, 86, 10, '#e8bc70', '#c89950');
  for (let row = 0; row < 9; row++) {
    const points = [];
    for (let px = -58; px <= 58; px += 3) {
      points.push({x: px, y: -34 + row * 8 + Math.sin(px * .35 + row) * 3});
    }
    line(ctx, points, row % 2 ? '#f9dfa0' : '#dbad60', 3);
  }
  ctx.restore();
}

export function bowl(ctx, x, y, color = '#fdf3d9') {
  ellipse(ctx, x + 3, y + 83, 138, 26, '#795b431a');
  ctx.beginPath();
  ctx.moveTo(x - 139, y);
  ctx.bezierCurveTo(x - 130, y + 130, x + 130, y + 130, x + 139, y);
  ctx.fillStyle = color;
  ctx.fill();
  ellipse(ctx, x, y, 141, 62, '#fff9ee');
  ellipse(ctx, x, y - 2, 126, 51, '#c5d4cc');
  face(ctx, x, y + 57, 'happy', .8);
}

export function soup(ctx, x, y, cooked, phase = 0) {
  ellipse(ctx, x, y, 127, 51, cooked ? '#d6a553' : '#b9d0cb');
  for (let index = 0; index < 18; index++) {
    const radius = 10 + index * 5.7;
    const start = index * 1.7 + phase;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(index * 6) * 9, y + Math.cos(index * 5) * 5, radius, radius * .35, 0, start, start + 4.8);
    ctx.strokeStyle = index % 2 ? '#f1d28b' : '#f8df9b';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  for (let index = 0; index < 9; index++) {
    const angle = index * 2.4 + phase;
    ellipse(ctx, x + Math.sin(angle) * (25 + index * 9), y + Math.cos(angle) * (10 + index * 3), 3, 2, index % 2 ? '#d47c50' : '#6e8e58', angle);
  }
}
