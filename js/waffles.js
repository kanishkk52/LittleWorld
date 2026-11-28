import { backdrop, plate, rounded, ellipse, berry, heart, text, distance, line } from './draw.js';

export function createWaffles(studio, ui) {
  let stage = 0;
  let tool = 'maple';
  let stroke = null;
  let lastStamp = null;
  const decorations = [];
  const bites = [];
  const layer = document.createElement('canvas');
  layer.width = 480;
  layer.height = 480;
  const food = layer.getContext('2d');
  const sauces = {maple: '#b87632', chocolate: '#694437', berry: '#bf6782'};
  const inside = point => point.x > 98 && point.x < 382 && point.y > 100 && point.y < 384;

  function undo() {
    decorations.pop();
    ui.feedback('A fresh little do-over.');
  }

  function drizzleExample() {
    const points = [];
    for (let index = 0; index < 120; index++) {
      const x = 125 + index * 1.9;
      points.push({x, y: 240 + Math.sin(index * .15) * 88});
    }
    decorations.push({type: 'stroke', color: sauces[tool], points});
    studio.sound.play();
    ui.feedback('A very generous drizzle. Excellent choice.');
  }

  function addToppings() {
    stage = 1;
    tool = 'strawberry';
    ui.stage({
      title: 'A little extra everything.',
      instruction: 'Choose a topping, then tap or sweep it onto your waffle. Make a face. Make a mess.',
      steps: ['Drizzle', 'Decorate', 'Enjoy'], step: 1,
      caption: 'there is no such thing as too many toppings.',
      help: 'Tap the waffle, or use “Scatter a few”.',
    });
    ui.tools([
      {label: 'Strawberries', value: 'strawberry', swatch: '#d5727c'},
      {label: 'Blueberries', value: 'blueberry', swatch: '#5b5d99'},
      {label: 'Love sprinkles', value: 'hearts', swatch: '#e0a2bf'},
    ], tool, value => { tool = value; studio.sound.play(); });
    ui.actions([
      {label: 'Serve my masterpiece', action: serve},
      {label: 'Undo', secondary: true, action: undo},
      {label: 'Scatter a few', secondary: true, action: () => {
        for (let index = 0; index < 5; index++) stamp({x: 135 + Math.random() * 205, y: 140 + Math.random() * 200});
      }},
    ]);
  }

  function stamp(point) {
    if (!inside(point) || decorations.length >= 200) return;
    decorations.push({type: tool, x: point.x, y: point.y, angle: Math.random() * 1.1 - .55});
    lastStamp = point;
    studio.sound.play();
  }

  function serve() {
    const photo = studio.snapshot();
    stage = 2;
    studio.burst(240, 240, '#d78a94', 35);
    ui.complete(
      'I volunteer as your official taste tester. Payment accepted in extra time together.',
      'Chef, you’re a masterpiece.',
      photo,
      [{label: 'Sneak a bite', secondary: true, action: () => nibble({x: 115 + (bites.length % 3) * 120, y: 140 + (Math.floor(bites.length / 3) % 3) * 100})}],
    );
    ui.caption('tap your waffle to sneak a bite.');
  }

  function nibble(point) {
    if (!inside(point) || bites.length >= 20) return;
    bites.push(point);
    studio.burst(point.x, point.y, '#d2a352', 8);
    studio.sound.play('cut');
    if (bites.length >= 9) ui.caption('chef’s privilege. every last crumb.');
  }

  ui.stage({
    title: 'Paint something delicious.',
    instruction: 'Choose your syrup and draw right on the waffle. A heart? Your initials? A glorious scribble?',
    steps: ['Drizzle', 'Decorate', 'Enjoy'], step: 0,
    caption: 'your waffle. your rules.',
    help: 'Draw with your finger, or tap “Drizzle for me”.',
  });
  ui.tools([
    {label: 'Maple', value: 'maple', swatch: '#b87632'},
    {label: 'Chocolate', value: 'chocolate', swatch: '#694437'},
    {label: 'Berry', value: 'berry', swatch: '#bf6782'},
  ], tool, value => { tool = value; studio.sound.play(); });
  ui.actions([
    {label: 'Add the toppings', action: addToppings},
    {label: 'Undo', secondary: true, action: undo},
    {label: 'Drizzle for me', secondary: true, action: drizzleExample},
  ]);

  return {
    down(point) {
      if (!inside(point)) return;
      if (stage === 0) {
        if (decorations.length >= 200) return;
        stroke = {type: 'stroke', color: sauces[tool], points: [point, {x: point.x + .1, y: point.y}]};
        decorations.push(stroke);
      } else if (stage === 1) stamp(point);
      else nibble(point);
    },
    move(point) {
      if (!studio.pointer.down || !inside(point)) return;
      if (stage === 0 && stroke && stroke.points.length < 1400) {
        if (distance(point, stroke.points.at(-1)) > 2) stroke.points.push(point);
      }
      if (stage === 1 && (!lastStamp || distance(point, lastStamp) > 33)) stamp(point);
    },
    up() { stroke = null; lastStamp = null; },
    cancel() { stroke = null; lastStamp = null; },
    draw(ctx, time) {
      backdrop(ctx, '#faead5', '#e2b97866', time);
      plate(ctx, 240, 243, 192, '#fff8ee');
      food.clearRect(0, 0, 480, 480);
      food.save();
      const crust = food.createLinearGradient(100, 100, 380, 380);
      crust.addColorStop(0, '#e6b85c');
      crust.addColorStop(.4, '#eac278');
      crust.addColorStop(1, '#c68b40');
      rounded(food, 100, 103, 280, 280, 30, crust, '#b77b39');
      rounded(food, 110, 113, 260, 260, 24, '#edc777');
      for (let row = 0; row < 7; row++) {
        for (let column = 0; column < 7; column++) {
          const x = 121 + column * 34;
          const y = 124 + row * 34;
          rounded(food, x, y, 23, 23, 4, '#bf8a49');
          rounded(food, x + 2, y + 3, 19, 19, 3, '#d4a05a');
          line(food, [{x: x + 2, y: y + 22}, {x: x + 22, y: y + 22}], '#f6d995', 2);
        }
      }
      food.beginPath();
      food.roundRect(100, 103, 280, 280, 30);
      food.clip();
      for (const mark of decorations) {
        if (mark.type === 'stroke') {
          line(food, mark.points.map(point => ({x: point.x + 2, y: point.y + 3})), '#69442c26', 12);
          line(food, mark.points, mark.color, 9);
          line(food, mark.points.map(point => ({x: point.x - 1, y: point.y - 2})), '#fff3', 1.5);
        } else if (mark.type === 'hearts') {
          heart(food, mark.x, mark.y, 8, '#eda3b6');
          heart(food, mark.x + 15, mark.y - 14, 5, '#fff4eb');
          heart(food, mark.x - 14, mark.y + 13, 5, '#b97fa6');
        } else berry(food, mark.x, mark.y, mark.type, mark.angle);
      }
      food.globalCompositeOperation = 'destination-out';
      for (const bite of bites) {
        ellipse(food, bite.x, bite.y, 29, 29, '#000');
        ellipse(food, bite.x + 20, bite.y - 12, 19, 19, '#000');
        ellipse(food, bite.x - 16, bite.y - 18, 19, 19, '#000');
      }
      food.restore();
      ctx.drawImage(layer, 0, 0);
      if (stage === 0 && studio.pointer.down && stroke) {
        const {x, y} = studio.pointer;
        line(ctx, [{x: x + 25, y: y - 65}, {x, y}], sauces[tool], 4);
        rounded(ctx, x + 10, y - 103, 36, 56, 10, sauces[tool]);
        rounded(ctx, x + 12, y - 84, 32, 20, 3, '#fff3db');
        text(ctx, '♡', x + 28, y - 74, 18, sauces[tool]);
      }
      text(ctx, 'made with love & a little too much syrup', 240, 422, 15, '#9c7856', true);
    },
  };
}
