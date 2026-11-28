import { TAU, backdrop, bowl, soup, noodleCake, rounded, ellipse, face, text, line, clamp, distance, mix } from './draw.js';

export function createMaggi(studio, ui) {
  let stage = 0;
  let gestureStart = null;
  let cake = {x: 240, y: 136};
  let draggingCake = false;
  let draggingSpice = false;
  let spice = {x: 80, y: 128};
  let seasoned = false;
  let stirred = 0;
  let angle = null;
  let swirl = 0;
  let lastTurn = -1;
  let lift = 0;
  let liftTarget = 0;
  let lifting = false;
  let slurping = false;
  let tearProgress = 0;

  function dropStage() {
    stage = 1;
    ui.stage({
      title: 'Into the warm water.',
      instruction: 'Drag the noodle cake into the pot. Splish, splash.',
      steps: ['Tear', 'Drop', 'Stir', 'Slurp'], step: 1,
      caption: 'tiny kitchen. big comfort.',
      help: 'Drag into the pot, or tap “Drop the noodles”.',
    });
    ui.actions([{label: 'Drop the noodles', secondary: true, action: dropNoodles}]);
    studio.sound.play('cut');
    studio.burst(240, 150, '#e9b258', 15);
  }

  function dropNoodles() {
    draggingCake = false;
    stage = 2;
    studio.burst(240, 300, '#b1d7d0', 22);
    ui.stage({
      title: 'A pinch of comfort.',
      instruction: 'Drag the masala packet over the pot. Then stir in slow circles.',
      steps: ['Tear', 'Drop', 'Stir', 'Slurp'], step: 2,
      caption: 'the best things need a little attention.',
      help: 'Drop in the masala, or tap “Add the masala”.',
    });
    ui.actions([{label: 'Add the masala', secondary: true, action: addSpice}]);
  }

  function addSpice() {
    if (seasoned) return;
    seasoned = true;
    draggingSpice = false;
    studio.burst(240, 285, '#ca984d', 18);
    ui.instruction('Move your finger in four full circles around the pot. Watch the noodles follow your spoon.');
    ui.feedback('Smells like a very good idea.');
    ui.help('Circle the pot, or tap “Stir one round”.');
    ui.actions([{label: 'Stir one round', secondary: true, action: () => stir(TAU)}]);
  }

  function stir(amount) {
    if (!seasoned || stage !== 2) return;
    stirred += Math.abs(amount);
    swirl += amount;
    const rounds = Math.min(4, Math.floor(stirred / TAU));
    if (rounds !== lastTurn) {
      lastTurn = rounds;
      ui.caption(rounds + ' of 4 lovely stirs');
      ui.feedback(['A little stir. A little patience.', 'Already looking delicious.', 'You’re a natural at this.', 'One more lovely swirl.', 'Ready when you are, chef.'][rounds]);
      studio.sound.play();
    }
    if (stirred >= TAU * 4 - .01) liftStage();
  }

  function liftStage() {
    stage = 3;
    angle = null;
    ui.stage({
      title: 'The noodle stretch.',
      instruction: 'Grab the fork above the bowl and lift it up. How long can a noodle be?',
      steps: ['Tear', 'Drop', 'Stir', 'Slurp'], step: 3,
      caption: 'one gloriously long forkful.',
      help: 'Drag upward from the fork, or tap “Lift a forkful”.',
    });
    ui.actions([{label: 'Lift a forkful', secondary: true, action: () => {
      liftTarget = 1;
      finish();
    }}]);
    studio.burst(240, 260, '#e8bd6e', 15);
  }

  function finish() {
    stage = 4;
    lift = Math.max(lift, .9);
    liftTarget = 1;
    ui.complete(
      'A warm bowl, you beside me, and time to hear every little thing on your mind. That sounds like my favorite evening.',
      'Comfort, with extra noodles.',
      null,
      [{label: 'One lovely slurp', secondary: true, action: () => {
        slurping = true;
        ui.caption('sluuuurp. chef approved.');
        studio.sound.play('cut');
      }}],
    );
    studio.burst(240, 210, '#d7b65c', 25);
  }

  ui.stage({
    title: 'Open a little happiness.',
    instruction: 'Swipe across the top of the noodle packet to tear it open.',
    steps: ['Tear', 'Drop', 'Stir', 'Slurp'], step: 0,
    caption: 'your comfort food is calling.',
    help: 'Swipe along the dotted line, or tap “Tear it open”.',
  });
  ui.actions([{label: 'Tear it open', secondary: true, action: dropStage}]);

  return {
    down(point) {
      gestureStart = point;
      if (stage === 1) draggingCake = distance(point, cake) < 95;
      if (stage === 2 && !seasoned) draggingSpice = distance(point, spice) < 70;
      if (stage === 2 && seasoned) angle = Math.atan2(point.y - 297, point.x - 240);
      if (stage === 3) lifting = distance(point, {x: 240, y: 255 - lift * 190}) < 90;
    },
    move(point) {
      if (!studio.pointer.down) return;
      if (stage === 0 && gestureStart) tearProgress = clamp(Math.abs(point.x - gestureStart.x) / 185);
      if (draggingCake) cake = {...point};
      if (draggingSpice) spice = {...point};
      if (stage === 2 && seasoned) {
        const radius = distance(point, {x: 240, y: 297});
        if (radius < 40 || radius > 170) { angle = null; return; }
        const current = Math.atan2(point.y - 297, point.x - 240);
        if (angle !== null) {
          let delta = current - angle;
          if (delta > Math.PI) delta -= TAU;
          if (delta < -Math.PI) delta += TAU;
          if (Math.abs(delta) < 1.2) stir(delta);
        }
        angle = current;
      }
      if (stage === 3 && lifting) liftTarget = clamp((255 - point.y) / 160);
    },
    up(point) {
      if (stage === 0 && gestureStart) {
        if (Math.abs(point.x - gestureStart.x) > 145 && Math.abs(point.y - gestureStart.y) < 100 && Math.min(point.y, gestureStart.y) < 195 && Math.max(point.y, gestureStart.y) > 90) dropStage();
        else { tearProgress = 0; ui.feedback('Try a long swipe across the dotted line.'); }
      }
      if (draggingCake) {
        if (distance(point, {x: 240, y: 300}) < 140) dropNoodles();
        else cake = {x: 240, y: 136};
      }
      if (draggingSpice) {
        if (distance(point, {x: 240, y: 297}) < 145) addSpice();
        else spice = {x: 80, y: 128};
      }
      if (stage === 3 && lifting && liftTarget > .7) finish();
      draggingCake = false;
      draggingSpice = false;
      lifting = false;
      gestureStart = null;
      angle = null;
    },
    cancel() {
      draggingCake = false;
      draggingSpice = false;
      lifting = false;
      gestureStart = null;
      angle = null;
    },
    update(dt) {
      lift = mix(lift, liftTarget, 1 - Math.exp(-10 * dt));
      if (slurping) liftTarget = Math.max(0, liftTarget - dt * .85);
    },
    draw(ctx, time) {
      backdrop(ctx, '#f6dfd3', '#d9aa8d66', time);
      if (stage === 0) {
        ctx.save();
        ctx.translate(240, 245);
        ctx.rotate(Math.sin(time) * .025);
        rounded(ctx, -105, -128, 210, 248, 10, '#efd071', '#d3ac54');
        rounded(ctx, -99, -102, 198, 185, 3, '#f4dc91');
        rounded(ctx, -105, -133 - tearProgress * 25, 210, 30, 4, '#c78356');
        for (let index = 0; index < 21; index++) {
          line(ctx, [{x: -100 + index * 10, y: 103}, {x: -100 + index * 10, y: 118}], '#c4a35d', 2);
        }
        ctx.setLineDash([7, 6]);
        line(ctx, [{x: -100, y: -94}, {x: 100, y: -94}], '#fff8df', 3);
        ctx.setLineDash([]);
        text(ctx, 'MAGGI', 0, -48, 38, '#a95745');
        text(ctx, 'a little comfort', 0, -10, 19, '#916a47', true);
        face(ctx, 0, 45, 'happy', 1.3);
        ctx.restore();
      } else {
        rounded(ctx, 63, 344, 354, 51, 20, '#c48670');
        rounded(ctx, 83, 358, 314, 9, 4, '#ae6b58');
        ellipse(ctx, 240, 345, 135, 27, '#bd7353');
        bowl(ctx, 240, 295, '#faf1da');
        if (stage >= 2) soup(ctx, 240, 293, seasoned, swirl * .32 + Math.sin(time) * .025);
        if (stage === 1) {
          noodleCake(ctx, cake.x, cake.y, draggingCake ? 1.04 : 1, draggingCake ? -.1 : Math.sin(time) * .03);
          if (!draggingCake) text(ctx, 'drop me in', 240, 69, 22, '#9a634c', true);
        }
        if (stage === 2 && !seasoned) {
          rounded(ctx, spice.x - 28, spice.y - 38, 56, 76, 5, '#c78952', '#b37745');
          rounded(ctx, spice.x - 24, spice.y - 15, 48, 32, 2, '#f7db91');
          text(ctx, 'masala', spice.x, spice.y, 14, '#87572f', true);
        }
        if (stage === 2 && seasoned) {
          const px = studio.pointer.down ? studio.pointer.x : 240 + Math.sin(time * .7) * 60;
          const py = studio.pointer.down ? studio.pointer.y : 296 + Math.cos(time * .7) * 20;
          line(ctx, [{x: px, y: py}, {x: px + 60, y: py - 138}], '#af7950', 11);
          ellipse(ctx, px, py, 12, 20, '#bd8858', .45);
          ctx.beginPath();
          ctx.ellipse(240, 295, 158, 79, 0, -Math.PI / 2, -Math.PI / 2 + clamp(stirred / (TAU * 4)) * TAU);
          ctx.strokeStyle = '#9d6659';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        if (stage >= 3) {
          const forkY = 255 - lift * 160;
          if (lift > .02) {
            for (let index = 0; index < 8; index++) {
              ctx.beginPath();
              ctx.moveTo(225 + index * 4, forkY + 17);
              ctx.bezierCurveTo(200 + index * 9 + Math.sin(time * 2 + index) * 9, forkY + 55, 215 + index * 8, 300 - lift * 20, 205 + index * 10, 295);
              ctx.strokeStyle = index % 2 ? '#e7bd62' : '#f8d787';
              ctx.lineWidth = 4;
              ctx.stroke();
            }
          }
          line(ctx, [{x: 240, y: forkY - 47}, {x: 240, y: forkY + 8}], '#9b9592', 6);
          line(ctx, [{x: 225, y: forkY + 8}, {x: 255, y: forkY + 8}], '#9b9592', 4);
          for (let index = 0; index < 4; index++) line(ctx, [{x: 225 + index * 10, y: forkY - 4}, {x: 225 + index * 10, y: forkY + 21}], '#b6aeaa', 4);
        }
        if (stage >= 2) {
          for (let index = 0; index < 3; index++) {
            ctx.globalAlpha = .25 + Math.sin(time * 1.4 + index) * .1;
            const points = [];
            for (let part = 0; part < 25; part++) points.push({x: 165 + index * 75 + Math.sin(part * .2 + time + index) * 9, y: 240 - part * 3});
            line(ctx, points, '#fffaf2', 6);
          }
          ctx.globalAlpha = 1;
        }
      }
    },
  };
}
