// Particles: spark bursts on catches, ripples on misses, floating score text that rises and fades.

export function createParticles() {
  return { sparks: [], ripples: [], texts: [] };
}

export function burstSparks(particles, x, y, color, count = 14) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.35;
    const speed = 90 + (i % 5) * 38;
    particles.sparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0.45,
      age: 0,
      color,
      size: 3 + (i % 3),
    });
  }
}

export function addRipple(particles, x, y) {
  particles.ripples.push({ x, y, radius: 6, age: 0, life: 0.55 });
  particles.ripples.push({ x, y, radius: 16, age: 0, life: 0.7 });
  particles.ripples.push({ x, y, radius: 26, age: 0, life: 0.85 });
}

export function addFloatingText(particles, x, y, text, color) {
  particles.texts.push({ x, y, text, color, age: 0, life: 0.9 });
}

export function updateParticles(particles, dt) {
  for (const spark of particles.sparks) {
    spark.age += dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += 260 * dt;
  }
  particles.sparks = particles.sparks.filter((spark) => spark.age < spark.life);
  for (const ripple of particles.ripples) {
    ripple.age += dt;
    ripple.radius += 130 * dt;
  }
  particles.ripples = particles.ripples.filter((ripple) => ripple.age < ripple.life);
  for (const text of particles.texts) {
    text.age += dt;
    text.y -= 52 * dt;
  }
  particles.texts = particles.texts.filter((text) => text.age < text.life);
}

export function drawParticles(ctx, particles) {
  for (const ripple of particles.ripples) {
    const alpha = 1 - ripple.age / ripple.life;
    ctx.strokeStyle = `rgba(180, 240, 255, ${0.55 * alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, ripple.radius, ripple.radius * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const spark of particles.sparks) {
    const alpha = 1 - spark.age / spark.life;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = spark.color;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px system-ui, sans-serif';
  for (const text of particles.texts) {
    const alpha = 1 - text.age / text.life;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(2, 20, 26, 0.85)';
    ctx.strokeText(text.text, text.x, text.y);
    ctx.fillStyle = text.color;
    ctx.fillText(text.text, text.x, text.y);
  }
  ctx.globalAlpha = 1;
}
