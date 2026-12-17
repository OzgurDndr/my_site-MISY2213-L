// Pixel-art procedural renderer (no smooth antialiasing)
(function () {
  const PIXEL = 3; // Base pixel block size

  function snap(v) {
    return Math.round(v / PIXEL) * PIXEL;
  }

  function getSkinColors(skinId, baseColor) {
    if (skinId === 'legendary') {
      return {
        primary: '#eaff00',
        secondary: '#ffff88',
        outline: '#7a8000',
        glow: true,
      };
    }
    if (skinId === 'green_camo') {
      return {
        primary: '#4f8f3b',
        secondary: '#2d5922',
        tertiary: '#8bc34a',
        outline: '#162b11',
        camo: true,
      };
    }
    if (skinId === 'gray_camo') {
      return {
        primary: '#8a929e',
        secondary: '#4b525c',
        tertiary: '#c3cad4',
        outline: '#22262b',
        camo: true,
      };
    }
    return {
      primary: baseColor,
      secondary: '#ffffff',
      outline: '#0b0c14',
    };
  }

  function drawPixelRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Draw player character in pixel art
  function drawPlayer(ctx, x, y, shape, skinId, options = {}) {
    const { invisible = false, time = 0 } = options;
    const baseColors = {
      circle: '#111116',
      square: '#111116',
      triangle: '#111116',
    };
    const palette = getSkinColors(skinId, baseColors[shape] || '#111116');
    if (skinId === 'default') {
      palette.outline = '#e8e8f0';
      palette.secondary = '#4a4a58';
    }

    ctx.save();
    if (invisible) {
      ctx.globalAlpha = 0.35 + 0.15 * Math.sin(time * 18);
    }

    // Legendary glow
    if (palette.glow) {
      const pulse = 2 + Math.sin(time * 8) * 1.5;
      drawPixelRect(ctx, x - 11 - pulse, y - 11 - pulse, 22 + pulse * 2, 22 + pulse * 2, 'rgba(234, 255, 0, 0.24)');
    }

    const r = 8;
    if (shape === 'square') {
      drawPixelRect(ctx, x - r - 2, y - r - 2, (r + 2) * 2, (r + 2) * 2, palette.outline);
      drawPixelRect(ctx, x - r, y - r, r * 2, r * 2, palette.primary);
      if (palette.camo) {
        drawPixelRect(ctx, x - r + 1, y - r + 1, 5, 4, palette.secondary);
        drawPixelRect(ctx, x + 1, y - 1, 5, 5, palette.tertiary);
        drawPixelRect(ctx, x - 4, y + 2, 6, 4, palette.secondary);
      } else {
        drawPixelRect(ctx, x - r + 2, y - r + 2, 4, 3, palette.secondary);
      }
    } else if (shape === 'circle') {
      // Pixelated circle (smaller)
      const rows = [
        [-4, 4],
        [-7, 7],
        [-8, 8],
        [-8, 8],
        [-7, 7],
        [-4, 4],
      ];
      const rowH = 3;
      const startY = y - (rows.length * rowH) / 2;
      rows.forEach(([lx, rx], idx) => {
        drawPixelRect(ctx, x + lx - 2, startY + idx * rowH - 1, rx - lx + 4, rowH + 2, palette.outline);
      });
      rows.forEach(([lx, rx], idx) => {
        drawPixelRect(ctx, x + lx, startY + idx * rowH, rx - lx, rowH, palette.primary);
        if (palette.camo && idx % 2 === 0) {
          drawPixelRect(ctx, x + lx + 1, startY + idx * rowH, 4, rowH, palette.secondary);
        }
      });
      if (palette.camo) {
        drawPixelRect(ctx, x + 1, y - 3, 4, 4, palette.tertiary);
      } else {
        drawPixelRect(ctx, x - 4, y - 5, 4, 2, palette.secondary);
      }
    } else if (shape === 'triangle') {
      // Pixelated upward triangle (smaller)
      for (let row = 0; row < 6; row++) {
        const halfW = Math.round((row + 1) * 1.5);
        const py = y - 9 + row * 3;
        drawPixelRect(ctx, x - halfW - 2, py - 1, (halfW + 2) * 2, 5, palette.outline);
      }
      for (let row = 0; row < 6; row++) {
        const halfW = Math.round((row + 1) * 1.5);
        const py = y - 9 + row * 3;
        drawPixelRect(ctx, x - halfW, py, halfW * 2, 3, palette.primary);
        if (palette.camo && row >= 2 && row <= 4) {
          drawPixelRect(ctx, x - halfW + 1, py, Math.max(2, halfW - 1), 3, row % 2 === 0 ? palette.secondary : palette.tertiary);
        }
      }
      if (!palette.camo) {
        drawPixelRect(ctx, x - 1, y - 4, 3, 3, palette.secondary);
      }
    }

    // Center hitbox pixel dot
    drawPixelRect(ctx, x - 2, y - 2, 4, 4, '#ffffff');
    ctx.restore();
  }

  function drawEnemy(ctx, enemy) {
    const { x, y, type } = enemy;
    if (type === 'classic_tri') {
      // Light gray triangle pointing down with thick black outline
      for (let row = 0; row < 5; row++) {
        const halfW = Math.round((5 - row) * 1.8);
        const py = y - 7 + row * 3;
        drawPixelRect(ctx, x - halfW - 4, py - 2, (halfW + 4) * 2, 7, '#000000');
      }
      for (let row = 0; row < 5; row++) {
        const halfW = Math.round((5 - row) * 1.8);
        const py = y - 7 + row * 3;
        drawPixelRect(ctx, x - halfW, py, halfW * 2, 3, '#cfd6e6');
      }
      drawPixelRect(ctx, x - 2, y - 4, 4, 3, '#ff3b5c');
    } else if (type === 'pink_tri') {
      // Pink triangle with thick black outline
      for (let row = 0; row < 5; row++) {
        const halfW = Math.round((5 - row) * 1.8);
        const py = y - 7 + row * 3;
        drawPixelRect(ctx, x - halfW - 4, py - 2, (halfW + 4) * 2, 7, '#000000');
      }
      for (let row = 0; row < 5; row++) {
        const halfW = Math.round((5 - row) * 1.8);
        const py = y - 7 + row * 3;
        drawPixelRect(ctx, x - halfW, py, halfW * 2, 3, '#ff66b2');
      }
      drawPixelRect(ctx, x - 2, y - 4, 4, 3, '#ffe6f2');
    } else if (type === 'purple_circle') {
      // Purple circle with thick black outline
      const rows = [
        [-4, 4],
        [-7, 7],
        [-8, 8],
        [-7, 7],
        [-4, 4],
      ];
      const startY = y - 7;
      rows.forEach(([lx, rx], idx) => {
        drawPixelRect(ctx, x + lx - 4, startY + idx * 3 - 3, rx - lx + 8, 9, '#000000');
      });
      rows.forEach(([lx, rx], idx) => {
        drawPixelRect(ctx, x + lx, startY + idx * 3, rx - lx, 3, '#9b4dff');
      });
      drawPixelRect(ctx, x - 3, y - 3, 3, 3, '#e0b3ff');
    } else if (type === 'gray_square') {
      // Gray square with thick black outline
      drawPixelRect(ctx, x - 12, y - 12, 24, 24, '#000000');
      drawPixelRect(ctx, x - 8, y - 8, 16, 16, '#7d8594');
      drawPixelRect(ctx, x - 4, y - 4, 8, 8, '#4a505c');
      drawPixelRect(ctx, x - 2, y - 2, 4, 4, '#ff3b5c');
    }
  }

  function drawBullet(ctx, b) {
    const x = Math.round(b.x);
    const y = Math.round(b.y);
    if (b.shape === 'square') {
      const s = b.radius * 2;
      drawPixelRect(ctx, x - b.radius - 1, y - b.radius - 1, s + 2, s + 2, '#111');
      drawPixelRect(ctx, x - b.radius, y - b.radius, s, s, b.color);
      drawPixelRect(ctx, x - 2, y - 2, 4, 4, '#ffd6d6');
    } else {
      const r = b.radius;
      drawPixelRect(ctx, x - r - 1, y - r + 1, (r + 1) * 2, (r - 1) * 2, '#111');
      drawPixelRect(ctx, x - r + 1, y - r - 1, (r - 1) * 2, (r + 1) * 2, '#111');
      drawPixelRect(ctx, x - r, y - r + 1, r * 2, (r - 1) * 2, b.color);
      drawPixelRect(ctx, x - r + 1, y - r, (r - 1) * 2, r * 2, b.color);
      drawPixelRect(ctx, x - 2, y - 2, 3, 3, '#ffffff');
    }
  }

  function drawPickup(ctx, p, time) {
    const bob = Math.round(Math.sin(time * 6) * 3);
    const x = Math.round(p.x);
    const y = Math.round(p.y + bob);
    ctx.save();
    ctx.shadowBlur = 18 + Math.round((Math.sin(time * 8) + 1) * 5);
    ctx.shadowColor = p.kind === 'skin' ? '#fff7a0' : p.kind === 'music' ? '#38b6ff' : '#55ff99';
    ctx.fillStyle = p.kind === 'skin' ? 'rgba(255, 247, 160, 0.22)' : p.kind === 'music' ? 'rgba(56, 182, 255, 0.22)' : 'rgba(85, 255, 153, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (p.kind === 'buff') {
      drawPixelRect(ctx, x - 11, y - 11, 22, 22, '#000');
      drawPixelRect(ctx, x - 9, y - 9, 18, 18, '#28e070');
      drawPixelRect(ctx, x - 5, y - 5, 10, 10, '#b8ffd2');
      ctx.fillStyle = '#0b0c14';
      ctx.font = '10px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('B', x + 1, y + 1);
    } else if (p.kind === 'skin') {
      const isLeg = p.skinId === 'legendary';
      const border = isLeg ? '#eaff00' : '#ffffff';
      const fill = isLeg ? '#eaff00' : p.skinId === 'green_camo' ? '#4f8f3b' : '#8a929e';
      drawPixelRect(ctx, x - 12, y - 12, 24, 24, '#000');
      drawPixelRect(ctx, x - 10, y - 10, 20, 20, border);
      drawPixelRect(ctx, x - 7, y - 7, 14, 14, fill);
      ctx.fillStyle = '#000';
      ctx.font = '9px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('S', x + 1, y + 1);
    } else if (p.kind === 'music') {
      drawPixelRect(ctx, x - 11, y - 11, 22, 22, '#000');
      drawPixelRect(ctx, x - 9, y - 9, 18, 18, '#38b6ff');
      drawPixelRect(ctx, x - 6, y - 6, 12, 12, '#bde8ff');
      ctx.fillStyle = '#0b0c14';
      ctx.font = '10px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('M', x + 1, y + 1);
    }
  }

  function drawBoss(ctx, boss) {
    const { x, y, broken = false, time = 0, minute = 1 } = boss;
    const pulse = Math.round(Math.sin(time * 6) * 3);
    const variant = ((minute - 1) % 5) + 1;

    if (variant === 1) {
      // Boss 1: Hyrule Titan (Obsidian square + gold triangle wings)
      drawPixelRect(ctx, x - 56, y - 48, 112, 96, '#0d170f');
      drawPixelRect(ctx, x - 50, y - 42, 100, 84, '#2c3e50');
      drawPixelRect(ctx, x - 44, y - 36, 88, 72, '#4a235a');
      if (!broken) {
        for (let i = 0; i < 12; i++) {
          const h = (12 - i) * 6;
          drawPixelRect(ctx, x - 56 - i * 6, y - h / 2, 6, h, '#d4af37');
          drawPixelRect(ctx, x + 50 + i * 6, y - h / 2, 6, h, '#d4af37');
        }
      }
      drawPixelRect(ctx, x - 24, y - 68 - pulse, 48, 22, '#e74c3c');
    } else if (variant === 2) {
      // Boss 2: Triforce Prism (Giant golden diamond + crimson core)
      for (let i = 0; i < 12; i++) {
        const w = (12 - i) * 10;
        drawPixelRect(ctx, x - w / 2, y - 72 + i * 6, w, 6, '#b7950b');
        drawPixelRect(ctx, x - w / 2, y + 66 - i * 6, w, 6, '#f4d03f');
      }
      if (!broken) {
        drawPixelRect(ctx, x - 84, y - 18, 28, 36, '#e74c3c');
        drawPixelRect(ctx, x + 56, y - 18, 28, 36, '#e74c3c');
      }
    } else if (variant === 3) {
      // Boss 3: Dark Geomancer (Violet octagon + orbiting blocks)
      drawPixelRect(ctx, x - 64, y - 40, 128, 80, '#1a0b2e');
      drawPixelRect(ctx, x - 40, y - 64, 80, 128, '#1a0b2e');
      drawPixelRect(ctx, x - 54, y - 32, 108, 64, '#6c3483');
      drawPixelRect(ctx, x - 32, y - 54, 64, 108, '#8e44ad');
      if (!broken) {
        drawPixelRect(ctx, x - 90, y - 48 + pulse, 22, 22, '#38b6ff');
        drawPixelRect(ctx, x + 68, y - 48 - pulse, 22, 22, '#38b6ff');
      }
    } else if (variant === 4) {
      // Boss 4: Ganon Construct (Crimson fortress + twin horns)
      drawPixelRect(ctx, x - 62, y - 44, 124, 88, '#4a0e0e');
      drawPixelRect(ctx, x - 54, y - 36, 108, 72, '#922b21');
      if (!broken) {
        drawPixelRect(ctx, x - 62, y - 84, 20, 40, '#d4af37');
        drawPixelRect(ctx, x + 42, y - 84, 20, 40, '#d4af37');
      }
    } else {
      // Boss 5: Void Sovereign (Emerald/black monolith + glowing rings)
      drawPixelRect(ctx, x - 48, y - 64, 96, 128, '#0b1f13');
      drawPixelRect(ctx, x - 40, y - 56, 80, 112, '#1e8449');
      if (!broken) {
        drawPixelRect(ctx, x - 86, y - 14 - pulse, 34, 28, '#55ff99');
        drawPixelRect(ctx, x + 52, y - 14 + pulse, 34, 28, '#55ff99');
      }
    }

    // Glowing eye (shared across all 5 bosses)
    drawPixelRect(ctx, x - 18, y - 16, 36, 32, '#f4d03f');
    drawPixelRect(ctx, x - 8, y - 8, 16, 16, '#ff3b5c');
    drawPixelRect(ctx, x - 3, y - 3, 6, 6, '#ffffff');
  }

  window.PixelArt = {
    snap,
    drawPlayer,
    drawEnemy,
    drawBullet,
    drawPickup,
    drawBoss,
  };
})();
