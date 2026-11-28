import { backdrop, plate, mangoFruit, mangoSlice, face, ellipse, line, text, rounded, distance, mix, clamp } from './draw.js';

export function createMango(studio, ui) {
  let stage = 0;
  let cuts = 0;
  let trail = [];
  let seasoning = 'salt';
  let spiceClock = 0;
  let chili = 0;
  let bites = 0;
  let reaction = 0;
  let photo = null;
  const grains = [];
  const slices = [
    {x: 142, y: 188, angle: -.5},
    {x: 240, y: 155, angle: -.05},
    {x: 336, y: 191, angle: .55},
    {x: 197, y: 276, angle: -.8},
    {x: 294, y: 279, angle: .65},
  ].map(item => ({...item, visualX: 240, visualY: 232, bites: 0}));
  const foodLayer = document.createElement('canvas');
  foodLayer.width = 480;
  foodLayer.height = 480;
  const food = foodLayer.getContext('2d');

  function cut() {
    cuts += 1;
    studio.sound.play('cut');
    studio.burst(240, 230, '#abc978', 8);
    ui.feedback(['One neat slice.', 'Very professional. I’m impressed.', 'Look at you, chef.'][cuts - 1]);
    ui.caption(cuts + ' of 3 cuts');
    if (cuts === 3) season();
  }

  function season() {
    stage = 1;
    trail = [];
    ui.stage({
      title: 'Your kind of khatta.',
      instruction: 'Choose salt or chilli, then rub your finger over the slices to sprinkle it on.',
      steps: ['Slice', 'Season', 'Taste'], step: 1,
      caption: 'the masala is entirely your business.',
      help: 'Tap “A little sprinkle” for a ready-made pinch.',
    });
    ui.tools([
      {label: 'Salt', value: 'salt', swatch: '#e7e5d5'},
      {label: 'Chilli', value: 'chilli', swatch: '#b86545'},
    ], seasoning, value => { seasoning = value; studio.sound.play(); });
    ui.actions([
      {label: 'Time for a taste', action: taste},
      {label: 'A little sprinkle', secondary: true, action: () => {
        for (const slice of slices) sprinkle(slice, 14);
      }},
    ]);
  }

  function sprinkle(point, amount = 5) {
    if (distance(point, {x: 240, y: 230}) > 170) return;
    for (let index = 0; index < amount; index++) {
      grains.push({
        x: point.x + (Math.random() - .5) * 42,
        y: point.y + (Math.random() - .5) * 42,
        color: seasoning === 'salt' ? '#fffff1' : '#b34d31',
        size: seasoning === 'salt' ? 1.5 : 2.2,
      });
    }
    if (seasoning === 'chilli') chili += amount;
    if (grains.length > 650) grains.splice(0, grains.length - 650);
    ui.feedback(chili > 120 ? 'Okay, brave girl. That’s a LOT of chilli.' : grains.length > 80 ? 'That looks like your kind of snack.' : 'A pinch of this. A little of that.');
  }

  function taste() {
    photo = studio.snapshot();
    stage = 2;
    ui.stage({
      title: 'The taste test.',
      instruction: 'Tap the slices to take little bites. I’m saving the best one for you.',
      steps: ['Slice', 'Season', 'Taste'], step: 2,
      caption: 'go on. sneak a bite.',
      help: 'Tap a slice or use “Take a bite”.',
    });
    ui.actions([{label: 'Take a bite', secondary: true, action: () => {
      const slice = slices.find(item => item.bites < 2);
      if (slice) bite(slice);
    }}]);
  }

  function bite(slice) {
    if (slice.bites >= 2 || stage !== 2) return;
    slice.bites += 1;
    bites += 1;
    reaction = 1;
    studio.sound.play('cut');
    studio.burst(slice.x, slice.y, '#e7cd72', 7);
    const responses = ['Oof. Khatta!', 'That face. I wish I could see it.', 'The chilli is saying hello.', 'Who took all my mango?', 'Okay, you can have the last one.'];
    ui.feedback(responses[Math.min(4, Math.floor((bites - 1) / 2))]);
    if (bites === 10) {
      stage = 3;
      ui.complete('You can steal every last slice. I just want to be sitting next to you when you do.', 'Official mango thief.', photo);
      studio.burst(240, 220, '#aac46a', 32);
    }
  }

  ui.stage({
    title: 'Let’s cut something khatta.',
    instruction: 'Swipe across the mango to slice it. Three nice cuts should do it.',
    steps: ['Slice', 'Season', 'Taste'], step: 0,
    caption: 'a mango with main-character energy.',
    help: 'Swipe across the fruit, or tap “Make a slice”.',
  });
  ui.actions([{label: 'Make a slice', secondary: true, action: cut}]);

  return {
    down(point) {
      trail = [point];
      if (stage === 1) sprinkle(point);
      if (stage === 2) {
        const slice = slices.find(item => item.bites < 2 && distance(point, item) < 62);
        if (slice) bite(slice);
      }
    },
    move(point) {
      if (studio.pointer.down && stage === 0) {
        trail.push(point);
        if (trail.length > 100) trail.shift();
      }
    },
    up(point) {
      if (stage !== 0 || trail.length < 2) return;
      const start = trail[0];
      const length = distance(start, point);
      const dx = point.x - start.x;
      const dy = point.y - start.y;
      const fraction = clamp(((240 - start.x) * dx + (240 - start.y) * dy) / Math.max(1, length * length));
      const nearest = {x: start.x + dx * fraction, y: start.y + dy * fraction};
      if (length > 130 && distance(nearest, {x: 240, y: 240}) < 70) cut();
      else ui.feedback('Try one long swipe all the way across.');
      trail = [];
    },
    cancel() { trail = []; },
    update(dt) {
      reaction = Math.max(0, reaction - dt * .55);
      for (const slice of slices) {
        slice.visualX = mix(slice.visualX, slice.x, 1 - Math.exp(-9 * dt));
        slice.visualY = mix(slice.visualY, slice.y, 1 - Math.exp(-9 * dt));
      }
      if (stage === 1 && studio.pointer.down) {
        spiceClock += dt;
        if (spiceClock > .035) { sprinkle(studio.pointer, 3); spiceClock = 0; }
      }
    },
    draw(ctx, time) {
      backdrop(ctx, '#eaf0da', '#b7c58b66', time);
      if (stage === 0) {
        rounded(ctx, 63, 68, 354, 346, 55, '#cbaa7b');
        rounded(ctx, 74, 78, 332, 322, 45, '#e8ce9f');
        for (let index = 0; index < 13; index++) line(ctx, [{x: 100, y: 99 + index * 23}, {x: 380, y: 106 + index * 23}], '#b08e6020', 1);
        mangoFruit(ctx, 240, 225, 1.23, Math.sin(time * 1.3) * .025);
        ctx.setLineDash([7, 7]);
        line(ctx, [{x: 137, y: 300}, {x: 340, y: 145}], '#fff9daaa', 2);
        ctx.setLineDash([]);
        for (let index = 0; index < cuts; index++) line(ctx, [{x: 168 + index * 42, y: 295}, {x: 229 + index * 42, y: 160}], '#eff0b8', 4);
        line(ctx, trail, '#ffffee', 5);
      } else {
        plate(ctx, 240, 237, 179, '#fbf6df');
        food.clearRect(0, 0, 480, 480);
        for (const slice of slices) {
          if (slice.bites < 2) mangoSlice(food, slice.visualX, slice.visualY, slice.angle, slice.bites);
        }
        food.save();
        food.globalCompositeOperation = 'source-atop';
        for (const grain of grains) ellipse(food, grain.x, grain.y, grain.size, grain.size * .7, grain.color);
        food.restore();
        ctx.drawImage(foodLayer, 0, 0);
        face(ctx, 240, 362, reaction > 0 || chili > 120 ? 'sour' : 'happy', 1.05);
        if (stage === 1 && studio.pointer.down) {
          const {x, y} = studio.pointer;
          rounded(ctx, x + 10, y - 68, 35, 48, 8, seasoning === 'salt' ? '#f5f2e5' : '#bb6b4e', '#a88f65');
          rounded(ctx, x + 8, y - 72, 39, 12, 5, '#8b9a75');
          text(ctx, seasoning === 'salt' ? 'S' : 'C', x + 27, y - 43, 18, '#65573d');
        }
        if (stage === 3) {
          text(ctx, 'all yours. always.', 240, 229, 31, '#748454', true);
          for (let index = 0; index < 8; index++) ellipse(ctx, 180 + index * 16, 285 + Math.sin(index) * 15, 2, 2, '#cfb674');
        }
      }
    },
  };
}
