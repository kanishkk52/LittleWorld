import { heart, sparkle, clamp } from './draw.js';

export class Studio {
  constructor(canvas, sound) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = sound;
    this.particles = [];
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pointer = { x: 240, y: 240, down: false };
    this.frame = 0;
    this.time = 0;
    this.active = false;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = 480 * scale;
    canvas.height = 480 * scale;
    this.ctx.scale(scale, scale);
    this.ctx.lineCap = 'round';
    canvas.addEventListener('pointerdown', event => this.input(event, 'down'));
    canvas.addEventListener('pointermove', event => this.input(event, 'move'));
    canvas.addEventListener('pointerup', event => this.input(event, 'up'));
    canvas.addEventListener('pointercancel', event => this.input(event, 'cancel'));
    canvas.addEventListener('lostpointercapture', () => {
      if (this.pointer.down) {
        this.pointer.down = false;
        this.game?.cancel?.();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.pointer.down) {
        this.pointer.down = false;
        this.game?.cancel?.();
      }
    });
  }

  input(event, kind) {
    if (!this.active || !event.isPrimary) return;
    const box = this.canvas.getBoundingClientRect();
    const point = {
      x: clamp((event.clientX - box.left) / box.width, 0, 1) * 480,
      y: clamp((event.clientY - box.top) / box.height, 0, 1) * 480,
    };
    this.pointer.x = point.x;
    this.pointer.y = point.y;
    if (kind === 'down') {
      this.pointer.down = true;
      this.canvas.setPointerCapture(event.pointerId);
      this.sound.resume();
    }
    this.game?.[kind]?.(point);
    if (kind === 'up' || kind === 'cancel') this.pointer.down = false;
  }

  start(game) {
    this.stop();
    this.game = game;
    this.active = true;
    this.time = 0;
    this.previous = performance.now();
    const tick = now => {
      if (!this.active) return;
      const dt = Math.min((now - this.previous) / 1000, .04);
      this.previous = now;
      if (!document.hidden) {
        this.time += dt;
        game.update?.(dt);
        this.render(dt);
      }
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  render(dt = 0) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 480, 480);
    ctx.save();
    this.game.draw(ctx, this.reducedMotion ? 0 : this.time);
    ctx.restore();
    this.particles = this.particles.filter(particle => particle.life > 0);
    for (const particle of this.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 80 * dt;
      ctx.globalAlpha = clamp(particle.life / .45);
      if (particle.kind === 'heart') heart(ctx, particle.x, particle.y, particle.size, particle.color);
      else sparkle(ctx, particle.x, particle.y, particle.size, particle.color);
    }
    ctx.globalAlpha = 1;
  }

  burst(x = 240, y = 240, color = '#d87f9e', count = 18) {
    if (this.reducedMotion) return;
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 95;
      this.particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
        size: 3 + Math.random() * 5, life: 1 + Math.random() * .5, color,
        kind: index % 3 ? 'sparkle' : 'heart',
      });
    }
    this.particles = this.particles.slice(-160);
    this.sound.play('bloom');
  }

  snapshot() {
    this.render();
    const thumbnail = document.createElement('canvas');
    thumbnail.width = 240;
    thumbnail.height = 240;
    thumbnail.getContext('2d').drawImage(this.canvas, 0, 0, 240, 240);
    return thumbnail.toDataURL('image/webp', .75);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.active = false;
    this.pointer.down = false;
    this.game?.cancel?.();
    this.particles = [];
  }
}

export class Sound {
  constructor() {
    this.enabled = false;
    this.context = null;
    this.lastPlayed = 0;
  }

  resume() {
    if (!this.enabled) return;
    try {
      this.context ??= new (window.AudioContext || window.webkitAudioContext)();
      this.context.resume().catch(() => {});
    } catch { this.enabled = false; }
  }

  play(kind = 'tap') {
    if (!this.enabled) return;
    this.resume();
    if (!this.context) return;
    const now = this.context.currentTime;
    if (now - this.lastPlayed < .08) return;
    this.lastPlayed = now;
    const tones = kind === 'bloom' ? [523.25, 659.25, 783.99] : [kind === 'cut' ? 185 : 392];
    tones.forEach((frequency, index) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(.045, now + index * .075 + .01);
      gain.gain.exponentialRampToValueAtTime(.001, now + index * .075 + .35);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(now + index * .075);
      oscillator.stop(now + index * .075 + .4);
    });
  }
}
