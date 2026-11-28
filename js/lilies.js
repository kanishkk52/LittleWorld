import { backdrop, ellipse, lily, leaf, ribbon, rounded, line, text, distance, mix, clamp } from './draw.js';

export function createLilies(studio, ui) {
  let stage = 0;
  let dragged = null;
  let ribbonColor = '#b16c8d';
  let bouquetReady = false;
  const flowers = [
    { x: 78, y: 223, size: 41, color: '#efb7cf' },
    { x: 158, y: 160, size: 47, color: '#f5d0d9' },
    { x: 240, y: 207, size: 43, color: '#eda7c5' },
    { x: 325, y: 153, size: 46, color: '#fff0de' },
    { x: 399, y: 220, size: 40, color: '#eab5d5' },
  ].map((flower, index) => ({ ...flower, homeX: flower.x, targetX: flower.x, targetY: flower.y, growth: .08, bloom: .08, placed: false, index }));

  const countBlooms = () => flowers.filter(flower => flower.growth >= 1).length;
  const countPicked = () => flowers.filter(flower => flower.placed).length;

  function water(flower, amount) {
    const before = flower.growth;
    flower.growth = clamp(flower.growth + amount);
    if (before < 1 && flower.growth === 1) {
      studio.burst(flower.x, flower.y, flower.color, 13);
      ui.feedback(['Oh, there you are.', 'A little pink looks good on you.', 'This one’s showing off.', 'One more little bloom.', 'A whole garden, just for you.'][countBlooms() - 1]);
      if (countBlooms() === flowers.length) {
        ui.actions([{label: 'Pick my bouquet', action: arrange}]);
        ui.caption('hello, beautiful.');
      }
    }
  }

  function arrange() {
    stage = 1;
    flowers.forEach((flower, index) => {
      flower.targetX = 63 + index * 88;
      flower.targetY = 91 + (index % 2) * 13;
    });
    ui.stage({
      title: 'Florist for the day.',
      instruction: 'Drag the lilies into the vase. Move them around until it feels like you.',
      steps: ['Water', 'Arrange', 'Wrap'], step: 1,
      caption: 'a little wild, a little wonderful.',
      help: 'You can also tap “Pick a lily” to add one.',
    });
    ui.actions([{label: 'Pick a lily', action: pickNext, secondary: true}]);
  }

  function place(flower, point) {
    flower.placed = true;
    flower.targetX = clamp(point.x, 130, 350);
    flower.targetY = clamp(point.y - 70, 190, 270);
    studio.burst(flower.targetX, flower.targetY, flower.color, 8);
    ui.feedback(countPicked() + ' of 5 lilies in your bouquet.');
    if (countPicked() === flowers.length) {
      ui.actions([{label: 'Choose a ribbon', action: wrap}]);
      ui.feedback('A very you kind of bouquet.');
    }
  }

  function pickNext() {
    const flower = flowers.find(item => !item.placed);
    if (flower) place(flower, { x: 145 + flower.index * 46, y: 283 + Math.sin(flower.index * 2) * 30 });
  }

  function wrap() {
    stage = 2;
    ui.stage({
      title: 'The finishing touch.',
      instruction: 'Choose a ribbon for your very own bouquet.',
      steps: ['Water', 'Arrange', 'Wrap'], step: 2,
      caption: 'picked with love.',
    });
    ui.tools([
      {label: 'Rose', value: '#b16c8d', swatch: '#b16c8d'},
      {label: 'Sage', value: '#7d9576', swatch: '#7d9576'},
      {label: 'Sky', value: '#839cb8', swatch: '#839cb8'},
    ], ribbonColor, value => { ribbonColor = value; studio.sound.play(); });
    ui.actions([{label: 'Tie it with love', action: () => {
      bouquetReady = true;
      stage = 3;
      studio.burst(240, 220, '#cd85a0', 32);
      ui.complete('If I could reach through the screen, I’d hand you these and hold your hand for a while.', 'Flowers, just for you.');
    }}]);
  }

  ui.stage({
    title: 'Wake up the lilies.',
    instruction: 'Hold or move your finger over the buds to water them. Watch each one open up.',
    steps: ['Water', 'Arrange', 'Wrap'], step: 0,
    caption: 'a little sunshine. a little water. a little love.',
    help: 'Touch and hold a bud, or use “Water a lily”.',
  });
  ui.actions([{label: 'Water a lily', secondary: true, action: () => {
    const flower = flowers.find(item => item.growth < 1);
    if (flower) water(flower, 1);
  }}]);

  return {
    down(point) {
      if (stage === 0) {
        const flower = flowers.find(item => distance(point, item) < 72 && item.growth < 1);
        if (flower) water(flower, .25);
      }
      if (stage === 1) {
        dragged = [...flowers].reverse().find(flower => distance(point, flower) < 58);
      }
    },
    move(point) {
      if (dragged) {
        dragged.x = point.x;
        dragged.y = point.y;
      }
    },
    up(point) {
      if (!dragged) return;
      if (point.x > 95 && point.x < 385 && point.y > 165 && point.y < 430) place(dragged, point);
      dragged = null;
    },
    cancel() { dragged = null; },
    update(dt) {
      for (const flower of flowers) {
        flower.bloom = mix(flower.bloom, flower.growth, 1 - Math.exp(-7 * dt));
        if (flower !== dragged) {
          flower.x = mix(flower.x, flower.targetX, 1 - Math.exp(-12 * dt));
          flower.y = mix(flower.y, flower.targetY, 1 - Math.exp(-12 * dt));
        }
        if (stage === 0 && studio.pointer.down && distance(studio.pointer, flower) < 72) water(flower, dt * .85);
      }
    },
    draw(ctx, time) {
      backdrop(ctx, '#f3e6eb', '#c9a2b56b', time);
      if (stage === 0) {
        rounded(ctx, 31, 337, 418, 65, 16, '#dcc4b3');
        rounded(ctx, 22, 329, 436, 20, 8, '#cda895');
        for (let index = 0; index < 13; index++) line(ctx, [{x: 40 + index * 32, y: 355}, {x: 40 + index * 32, y: 389}], '#c9aa982f', 2);
      } else {
        ellipse(ctx, 240, 413, 111, 16, '#8563761a');
        if (stage === 1) {
          ctx.setLineDash([5, 6]);
          ctx.strokeStyle = '#af7e9277';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(240, 289, 124, 110, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      const ordered = flowers.filter(flower => flower !== dragged);
      if (dragged) ordered.push(dragged);
      for (const flower of ordered) {
        const sway = Math.sin(time * 1.2 + flower.index) * (stage === 0 ? 3 : 1.5);
        const baseX = stage === 0 ? flower.homeX : flower.placed ? 240 : flower.x;
        const baseY = stage === 0 ? 340 : flower.placed ? 379 : flower.y + 75;
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(flower.x + 10, flower.y + 65, flower.x + sway, flower.y);
        ctx.strokeStyle = '#6d8c68';
        ctx.lineWidth = 4;
        ctx.stroke();
        leaf(ctx, mix(baseX, flower.x, .5), mix(baseY, flower.y, .5), 45, flower.index % 2 ? -.9 : .9);
        lily(ctx, flower.x + sway, flower.y, flower.size, flower.color, flower.bloom, flower.index * .3);
      }
      if (stage > 0) {
        ctx.beginPath();
        ctx.moveTo(181, 307);
        ctx.bezierCurveTo(194, 340, 173, 406, 210, 413);
        ctx.lineTo(270, 413);
        ctx.bezierCurveTo(307, 406, 286, 340, 299, 307);
        ctx.closePath();
        const glass = ctx.createLinearGradient(180, 310, 300, 410);
        glass.addColorStop(0, '#e4e8ddce');
        glass.addColorStop(.35, '#fafff2a6');
        glass.addColorStop(1, '#bfcac4ce');
        ctx.fillStyle = glass;
        ctx.fill();
        ctx.strokeStyle = '#acbdb2';
        ctx.lineWidth = 2;
        ctx.stroke();
        ellipse(ctx, 240, 307, 59, 10, '#e2e9dc99');
        line(ctx, [{x: 199, y: 332}, {x: 204, y: 389}], '#fff9', 5);
        if (stage >= 2) ribbon(ctx, 240, 348, ribbonColor);
        if (bouquetReady) text(ctx, 'for my favorite person', 240, 37, 22, '#8d4c66', true);
      }
      if (stage === 0 && studio.pointer.down) {
        const {x, y} = studio.pointer;
        ctx.save();
        ctx.translate(x + 28, y - 60);
        ctx.rotate(-.3);
        rounded(ctx, 0, 0, 49, 38, 9, '#b482a3');
        line(ctx, [{x: 5, y: 15}, {x: -28, y: 4}], '#b482a3', 12);
        rounded(ctx, 35, 4, 26, 26, 12, null, '#b482a3');
        ctx.restore();
        for (let index = 0; index < 7; index++) {
          const fall = (time * 120 + index * 13) % 55;
          ellipse(ctx, x + Math.sin(index * 3) * 11, y - 40 + fall, 2, 4, '#90b9c9aa');
        }
      }
    },
  };
}
