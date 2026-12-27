/**
 * Live 360°-interactive, z-buffered, UV-textured 3D Minecraft Pet Viewer for SnekuiVisual!
 * Renders the EXACT handcrafted 64x64 textures/entity/pet3d/<id>.png textures directly
 * inside an HTML5 <canvas> with drag-to-orbit, auto-turntable, animated walking limbs,
 * flapping wings, wagging tails, and sculpted 3D weapons/accessories. Zero dependencies!
 */
(() => {
  const BUF = 168;
  const skinCache = new Map();

  function loadSkin(id) {
    if (skinCache.has(id)) return skinCache.get(id);
    const entry = { ready: false, data: null };
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 64; c.height = 64;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, 64, 64);
      entry.data = ctx.getImageData(0, 0, 64, 64).data;
      entry.ready = true;
    };
    img.src = `assets/pet3d/${id}.png`;
    skinCache.set(id, entry);
    return entry;
  }

  function shadeRGB(rgb, m) {
    const r = Math.min(255, Math.max(0, Math.round(((rgb >>> 16) & 255) * m)));
    const g = Math.min(255, Math.max(0, Math.round(((rgb >>> 8) & 255) * m)));
    const b = Math.min(255, Math.max(0, Math.round((rgb & 255) * m)));
    return [r, g, b];
  }

  class Raster {
    constructor(outData, zbuf, skinData, yawDeg, pitchDeg, scale, oy) {
      this.out = outData;
      this.z = zbuf;
      this.skin = skinData;
      this.yaw = (yawDeg * Math.PI) / 180;
      this.pitch = (pitchDeg * Math.PI) / 180;
      this.cy = Math.cos(this.yaw); this.sy = Math.sin(this.yaw);
      this.cp = Math.cos(this.pitch); this.sp = Math.sin(this.pitch);
      this.scale = scale;
      this.ox = BUF * 0.5;
      this.oy = oy;
      outData.fill(0);
      zbuf.fill(-1e9);
    }

    proj(x, y, z) {
      const x1 = x * this.cy + z * this.sy;
      const z1 = -x * this.sy + z * this.cy;
      const y2 = y * this.cp - z1 * this.sp;
      const z2 = y * this.sp + z1 * this.cp;
      return [this.ox + x1 * this.scale, this.oy - y2 * this.scale, z2];
    }

    // Rotate local offset around pivot (X, Y, Z) then project
    xformBox(cx, cy, cz, hx, hy, hz, rxDeg, ryDeg, rzDeg, px, py, pz) {
      const x0 = cx - hx, x1 = cx + hx, y0 = cy - hy, y1 = cy + hy, z0 = cz - hz, z1 = cz + hz;
      const corners = [
        [x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],
        [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]
      ];
      const rx = (rxDeg * Math.PI) / 180, crx = Math.cos(rx), srx = Math.sin(rx);
      const ry = (ryDeg * Math.PI) / 180, cry = Math.cos(ry), sry = Math.sin(ry);
      const rz = (rzDeg * Math.PI) / 180, crz = Math.cos(rz), srz = Math.sin(rz);
      return corners.map(([cx0, cy0, cz0]) => {
        let lx = cx0 - px, ly = cy0 - py, lz = cz0 - pz;
        if (rzDeg) { const nx = lx * crz - ly * srz, ny = lx * srz + ly * crz; lx = nx; ly = ny; }
        if (rxDeg) { const ny = ly * crx - lz * srx, nz = ly * srx + lz * crx; ly = ny; lz = nz; }
        if (ryDeg) { const nx = lx * cry + lz * sry, nz = -lx * sry + lz * cry; lx = nx; lz = nz; }
        return this.proj(px + lx, py + ly, pz + lz);
      });
    }

    solid(cx, cy, cz, hx, hy, hz, rgb, rx = 0, ry = 0, rz = 0, px = cx, py = cy, pz = cz) {
      const p = this.xformBox(cx, cy, cz, hx, hy, hz, rx, ry, rz, px, py, pz);
      const f = [[4,5,6,7],[1,0,3,2],[3,2,6,7],[0,1,5,4],[5,1,2,6],[0,4,7,3]];
      const sh = [1.0, 0.72, 1.12, 0.60, 0.88, 0.82];
      for (let i = 0; i < 6; i++) {
        const q = f[i];
        const col = shadeRGB(rgb, sh[i]);
        this.triSolid(p[q[0]], p[q[1]], p[q[2]], col);
        this.triSolid(p[q[0]], p[q[2]], p[q[3]], col);
      }
    }

    uv(cx, cy, cz, hx, hy, hz, u, v, w, h, d, rx = 0, ry = 0, rz = 0, px = cx, py = cy, pz = cz) {
      const p = this.xformBox(cx, cy, cz, hx, hy, hz, rx, ry, rz, px, py, pz);
      this.quadUv(p[3], p[2], p[1], p[0], u+2*d+w, v+d, u+2*d+2*w, v+d+h, 0.78, true);
      this.quadUv(p[7], p[6], p[5], p[4], u+d,     v+d, u+d+w,     v+d+h, 1.00, false);
      this.quadUv(p[3], p[2], p[6], p[7], u+d,     v,   u+d+w,     v+d,   1.10, false);
      this.quadUv(p[4], p[5], p[1], p[0], u+d+w,   v,   u+d+2*w,   v+d,   0.64, false);
      this.quadUv(p[6], p[2], p[1], p[5], u,       v+d, u+d,       v+d+h, 0.89, false);
      this.quadUv(p[3], p[7], p[4], p[0], u+d+w,   v+d, u+2*d+w,   v+d+h, 0.84, false);
    }

    quadUv(a, b, c, d, u0, v0, u1, v1, sh, flipX) {
      const ua = flipX ? u1 : u0, ub = flipX ? u0 : u1;
      this.triUv(a, b, c, ua, v0, ub, v0, ub, v1, sh);
      this.triUv(a, c, d, ua, v0, ub, v1, ua, v1, sh);
    }

    triUv(a, b, c, ua, va, ub, vb, uc, vc, sh) {
      if (!this.skin) return;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
      const x1 = Math.min(BUF - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
      const y1 = Math.min(BUF - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(den) < 1e-5) return;
      const inv = 1 / den;
      const out = this.out, zb = this.z, sk = this.skin;
      for (let y = y0; y <= y1; y++) {
        const py = y + 0.5, row = y * BUF;
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5;
          const w0 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) * inv;
          const w1 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) * inv;
          const w2 = 1 - w0 - w1;
          if (w0 < -0.001 || w1 < -0.001 || w2 < -0.001) continue;
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          const idx = row + x;
          if (z <= zb[idx]) continue;
          const tx = Math.min(63, Math.max(0, Math.floor(w0 * ua + w1 * ub + w2 * uc)));
          const ty = Math.min(63, Math.max(0, Math.floor(w0 * va + w1 * vb + w2 * vc)));
          const si = (ty * 64 + tx) * 4;
          if (sk[si + 3] < 128) continue;
          zb[idx] = z;
          const oi = idx * 4;
          out[oi]     = Math.min(255, Math.round(sk[si] * sh));
          out[oi + 1] = Math.min(255, Math.round(sk[si + 1] * sh));
          out[oi + 2] = Math.min(255, Math.round(sk[si + 2] * sh));
          out[oi + 3] = 255;
        }
      }
    }

    triSolid(a, b, c, rgb) {
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
      const x1 = Math.min(BUF - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
      const y1 = Math.min(BUF - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(den) < 1e-5) return;
      const inv = 1 / den;
      const out = this.out, zb = this.z;
      for (let y = y0; y <= y1; y++) {
        const py = y + 0.5, row = y * BUF;
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5;
          const w0 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) * inv;
          const w1 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) * inv;
          const w2 = 1 - w0 - w1;
          if (w0 < -0.001 || w1 < -0.001 || w2 < -0.001) continue;
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          const idx = row + x;
          if (z <= zb[idx]) continue;
          zb[idx] = z;
          const oi = idx * 4;
          out[oi] = rgb[0]; out[oi + 1] = rgb[1]; out[oi + 2] = rgb[2]; out[oi + 3] = 255;
        }
      }
    }
  }

  function renderPet(r, id, t) {
    const flies = id === "azazel" || id === "incubus" || id === "guppy" || id === "king";
    const bob = flies ? Math.sin(t * 2.8) * 0.045 : Math.abs(Math.sin(t * 5.2)) * 0.025;
    const stride = flies ? 0 : Math.sin(t * 5.2) * 24;
    const armSwing = flies ? Math.sin(t * 2.4) * 8 : Math.sin(t * 5.2) * 22;
    const hYaw = Math.sin(t * 1.15) * 9;

    if (id === "hawk") {
      const st = Math.sin(t * 6.5) * 22;
      r.uv(-0.095, 0.065 + bob,  0.115, 0.036, 0.062, 0.036, 0, 16, 4, 6, 4,  st, 0, 0, -0.095, 0.125 + bob,  0.115);
      r.uv( 0.095, 0.065 + bob,  0.115, 0.036, 0.062, 0.036, 0, 16, 4, 6, 4, -st, 0, 0,  0.095, 0.125 + bob,  0.115);
      r.uv(-0.095, 0.065 + bob, -0.115, 0.036, 0.062, 0.036, 0, 16, 4, 6, 4, -st, 0, 0, -0.095, 0.125 + bob, -0.115);
      r.uv( 0.095, 0.065 + bob, -0.115, 0.036, 0.062, 0.036, 0, 16, 4, 6, 4,  st, 0, 0,  0.095, 0.125 + bob, -0.115);
      r.uv(0, 0.245 + bob, 0, 0.168, 0.132, 0.218, 16, 16, 8, 8, 4);
      r.uv(0, 0.295 + bob, 0.225, 0.148, 0.130, 0.122, 0, 0, 8, 8, 8, 0, hYaw * 0.6, 0, 0, 0.295 + bob, 0.225);
      r.solid(0, 0.245 + bob, 0.365, 0.070, 0.048, 0.032, 0xF9A8D4, 0, hYaw * 0.6, 0, 0, 0.295 + bob, 0.225);
      r.solid(-0.028, 0.245 + bob, 0.400, 0.014, 0.018, 0.006, 0x831843, 0, hYaw * 0.6, 0, 0, 0.295 + bob, 0.225);
      r.solid( 0.028, 0.245 + bob, 0.400, 0.014, 0.018, 0.006, 0x831843, 0, hYaw * 0.6, 0, 0, 0.295 + bob, 0.225);
      r.solid(-0.125, 0.425 + bob, 0.215, 0.046, 0.036, 0.040, 0xF472B6, 0, hYaw * 0.6, 0, 0, 0.295 + bob, 0.225);
      r.solid( 0.125, 0.425 + bob, 0.215, 0.046, 0.036, 0.040, 0xF472B6, 0, hYaw * 0.6, 0, 0, 0.295 + bob, 0.225);
      r.solid( 0.172, 0.365 + bob, 0.225, 0.032, 0.036, 0.014, 0x22C55E, 0, hYaw * 0.6, 0, 0, 0.295 + bob, 0.225);
      const wag = Math.sin(t * 7.5) * 0.032;
      r.solid(wag, 0.270 + bob, -0.245, 0.026, 0.028, 0.034, 0xF472B6);
      r.solid(wag * 1.4, 0.298 + bob, -0.275, 0.018, 0.018, 0.018, 0xEC4899);
      return;
    }

    if (id === "guppy") {
      const y = 0.28 + bob;
      r.uv(0, y + 0.18, 0, 0.168, 0.148, 0.148, 0, 0, 8, 8, 8, 0, hYaw, 0, 0, y + 0.18, 0);
      r.solid(-0.112, y + 0.355, 0.010, 0.046, 0.058, 0.030, 0x2A2538, 0, hYaw, 0, 0, y + 0.18, 0);
      r.solid( 0.112, y + 0.355, 0.010, 0.046, 0.058, 0.030, 0x2A2538, 0, hYaw, 0, 0, y + 0.18, 0);
      r.solid(-0.112, y + 0.350, 0.044, 0.024, 0.034, 0.006, 0xF48FB1, 0, hYaw, 0, 0, y + 0.18, 0);
      r.solid( 0.112, y + 0.350, 0.044, 0.024, 0.034, 0.006, 0xF48FB1, 0, hYaw, 0, 0, y + 0.18, 0);
      r.uv(0, y - 0.035, -0.010, 0.118, 0.105, 0.095, 16, 16, 8, 8, 4);
      r.solid(0, y + 0.045, 0.010, 0.104, 0.020, 0.092, 0xDC2626);
      r.solid(0, y + 0.025, 0.108, 0.030, 0.030, 0.022, 0xFACC15);
      r.solid(-0.068, y - 0.145, 0.068, 0.036, 0.030, 0.046, 0xF8FAFC);
      r.solid( 0.068, y - 0.145, 0.068, 0.036, 0.030, 0.046, 0xF8FAFC);
      const tw = Math.sin(t * 4.2) * 0.045;
      r.solid(tw, y - 0.055, -0.150, 0.026, 0.026, 0.085, 0x2A2538);
      r.solid(tw * 1.6, y + 0.015, -0.220, 0.024, 0.065, 0.024, 0xF8FAFC);
      return;
    }

    if (id === "king") {
      const y = 0.19 + bob;
      r.solid(0, y - 0.035, 0, 0.285, 0.068, 0.265, 0x65A30D);
      r.solid(0, y - 0.088, 0, 0.255, 0.036, 0.235, 0x3F6212);
      r.solid(0, y + 0.032, 0, 0.245, 0.014, 0.225, 0x84CC16);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        r.solid(sx * 0.280, y - 0.01, sz * 0.260, 0.028, 0.028, 0.028, 0xFACC15);
      }
      r.uv(0, y + 0.155, 0.02, 0.112, 0.115, 0.076, 16, 16, 8, 8, 4);
      r.uv(0, y + 0.435, 0.04, 0.160, 0.160, 0.160, 0, 0, 8, 8, 8, 0, hYaw, 0, 0, y + 0.435, 0.04);
      r.uv(0, y + 0.435, 0.04, 0.175, 0.175, 0.175, 32, 0, 8, 8, 8, 0, hYaw, 0, 0, y + 0.435, 0.04);
      const sb = Math.sin(t * 3.6) * 0.05;
      r.solid(0.34, y + 0.36 + sb, -0.02, 0.016, 0.25, 0.016, 0x84CC16);
      r.solid(0.34, y + 0.61 + sb, -0.02, 0.036, 0.068, 0.018, 0x38BDF8);
      r.solid(0.34, y + 0.53 + sb, -0.02, 0.044, 0.022, 0.022, 0xFACC15);
      return;
    }

    // Humanoid UV-mapped 3D Chibi
    const f = (id === "azazel" || id === "incubus") ? 0.09 + bob : bob;
    r.uv(-0.056, 0.083 + f, 0, 0.043, 0.082, 0.044, 0, 16, 4, 6, 4, -stride, 0, 0, -0.056, 0.165 + f, 0);
    r.uv( 0.056, 0.083 + f, 0, 0.043, 0.082, 0.044, 0, 16, 4, 6, 4,  stride, 0, 0,  0.056, 0.165 + f, 0);
    r.uv(0, 0.305 + f, 0, 0.114, 0.140, 0.074, 16, 16, 8, 8, 4);
    r.uv(0, 0.305 + f, 0, 0.125, 0.148, 0.085, 16, 32, 8, 8, 4);
    r.uv(-0.154, 0.307 + f, 0, 0.037, 0.098, 0.039, 40, 16, 4, 6, 4,  armSwing, 0, 0, -0.154, 0.405 + f, 0);
    r.uv( 0.154, 0.307 + f, 0, 0.037, 0.098, 0.039, 40, 16, 4, 6, 4, -armSwing, 0, 0,  0.154, 0.405 + f, 0);

    const hy = 0.592 + f;
    r.uv(0, hy, 0, 0.162, 0.162, 0.162, 0, 0, 8, 8, 8, 0, hYaw, 0, 0, hy, 0);
    r.uv(0, hy, 0, 0.178, 0.178, 0.178, 32, 0, 8, 8, 8, 0, hYaw, 0, 0, hy, 0);

    if (id === "magdalene") {
      r.solid(-0.072, hy + 0.212, 0.055, 0.062, 0.038, 0.024, 0xEF4444, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.072, hy + 0.212, 0.055, 0.062, 0.038, 0.024, 0xEF4444, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.000, hy + 0.208, 0.070, 0.028, 0.028, 0.024, 0x991B1B, 0, hYaw, 0, 0, hy, 0);
      r.solid(-0.042, hy + 0.162, 0.070, 0.018, 0.042, 0.014, 0xDC2626, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.042, hy + 0.162, 0.070, 0.018, 0.042, 0.014, 0xDC2626, 0, hYaw, 0, 0, hy, 0);
    } else if (id === "eve") {
      r.solid(0, hy + 0.220, 0.010, 0.066, 0.048, 0.074, 0x1E293B, 0, hYaw, 0, 0, hy, 0);
      r.solid(-0.072, hy + 0.220, 0, 0.014, 0.034, 0.052, 0x0F172A, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.072, hy + 0.220, 0, 0.014, 0.034, 0.052, 0x0F172A, 0, hYaw, 0, 0, hy, 0);
      r.solid(0, hy + 0.205, -0.088, 0.036, 0.016, 0.036, 0x0F172A, 0, hYaw, 0, 0, hy, 0);
      r.solid(0, hy + 0.285, 0.048, 0.046, 0.042, 0.050, 0x0F172A, 0, hYaw, 0, 0, hy, 0);
      r.solid(0, hy + 0.278, 0.118, 0.016, 0.013, 0.028, 0xFACC15, 0, hYaw, 0, 0, hy, 0);
    } else if (id === "lilith") {
      r.solid(-0.112, hy + 0.205, 0.022, 0.028, 0.050, 0.028, 0x3F2329, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.112, hy + 0.205, 0.022, 0.028, 0.050, 0.028, 0x3F2329, 0, hYaw, 0, 0, hy, 0);
      const ib = Math.sin(t * 4.5) * 0.04;
      r.solid(0.32, 0.54 + ib, 0.08, 0.068, 0.068, 0.062, 0x140E1C);
      r.solid(0.294, 0.545 + ib, 0.144, 0.016, 0.016, 0.006, 0xEF4444);
      r.solid(0.346, 0.545 + ib, 0.144, 0.016, 0.016, 0.006, 0xEF4444);
      const ifl = Math.sin(t * 10) * 26;
      r.solid(0.22, 0.56 + ib, 0.04, 0.052, 0.042, 0.010, 0x23182E, 0, -ifl, 0, 0.26, 0.56 + ib, 0.04);
      r.solid(0.42, 0.56 + ib, 0.04, 0.052, 0.042, 0.010, 0x23182E, 0,  ifl, 0, 0.38, 0.56 + ib, 0.04);
    } else if (id === "azazel" || id === "incubus") {
      r.solid(-0.118, hy + 0.210, 0.028, 0.032, 0.052, 0.030, 0x1F1A22, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.118, hy + 0.210, 0.028, 0.032, 0.052, 0.030, 0x1F1A22, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.136, hy + 0.275, 0.012, 0.022, 0.036, 0.022, id === "azazel" ? 0xEF4444 : 0x2E2533, 0, hYaw, 0, 0, hy, 0);
      const flap = Math.sin(t * 6.8) * 28;
      for (const s of [-1, 1]) {
        r.solid(s * 0.23, 0.45 + f, -0.085, 0.14, 0.022, 0.016, 0x141118, 0, s * (22 + flap), 0, s * 0.09, 0.37 + f, -0.085);
        r.solid(s * 0.28, 0.37 + f, -0.085, 0.11, 0.088, 0.012, 0x1F1622, 0, s * (22 + flap), 0, s * 0.09, 0.37 + f, -0.085);
        r.solid(s * 0.41, 0.43 + f, -0.085, 0.08, 0.080, 0.012, 0x141118, 0, s * (22 + flap), 0, s * 0.09, 0.37 + f, -0.085);
        r.solid(s * 0.45, 0.49 + f, -0.085, 0.04, 0.040, 0.014, 0xDC2626, 0, s * (22 + flap), 0, s * 0.09, 0.37 + f, -0.085);
      }
      r.solid(Math.sin(t * 4.5) * 0.04, 0.16 + f, -0.18, 0.016, 0.016, 0.10, 0x1F1A22);
      r.solid(Math.sin(t * 4.5) * 0.07, 0.18 + f, -0.29, 0.032, 0.028, 0.026, 0xEF4444);
    } else if (id === "meliodas") {
      r.solid(0, hy + 0.222, 0.020, 0.020, 0.052, 0.020, 0xFACC15, 0, hYaw, 0, 0, hy, 0);
      r.solid(0.026, hy + 0.258, 0.028, 0.028, 0.018, 0.018, 0xFEF08A, 0, hYaw, 0, 0, hy, 0);
      r.solid(-0.135, hy + 0.188, -0.030, 0.044, 0.036, 0.040, 0xEAB308, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.135, hy + 0.188, -0.030, 0.044, 0.036, 0.040, 0xEAB308, 0, hYaw, 0, 0, hy, 0);
      r.solid(0.02, 0.52 + f, -0.105, 0.020, 0.085, 0.016, 0x1E293B, 0, 0, -42, 0.02, 0.36 + f, -0.105);
      r.solid(0.02, 0.44 + f, -0.105, 0.052, 0.020, 0.022, 0xFACC15, 0, 0, -42, 0.02, 0.36 + f, -0.105);
      r.solid(0.02, 0.31 + f, -0.105, 0.032, 0.165, 0.012, 0x10B981, 0, 0, -42, 0.02, 0.36 + f, -0.105);
    } else if (id === "ichigo") {
      r.solid(-0.135, hy + 0.190, 0.010, 0.046, 0.034, 0.058, 0xF97316, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.135, hy + 0.190, 0.010, 0.046, 0.034, 0.058, 0xEA580C, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.000, hy + 0.205, -0.055, 0.068, 0.032, 0.062, 0xF97316, 0, hYaw, 0, 0, hy, 0);
      r.solid(0.04, 0.44 + f, -0.105, 0.030, 0.32, 0.014, 0x0A0A0F, 0, 0, 38, 0.04, 0.38 + f, -0.105);
      r.solid(0.066, 0.44 + f, -0.105, 0.010, 0.31, 0.016, 0xE2E8F0, 0, 0, 38, 0.04, 0.38 + f, -0.105);
      r.solid(0.04, 0.18 + f, -0.105, 0.018, 0.07, 0.016, 0xDC2626, 0, 0, 38, 0.04, 0.38 + f, -0.105);
    } else if (id === "hollow_mini") {
      r.solid(-0.135, hy + 0.190, 0.010, 0.046, 0.034, 0.058, 0xF97316, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.135, hy + 0.190, 0.010, 0.046, 0.034, 0.058, 0xEA580C, 0, hYaw, 0, 0, hy, 0);
      const oy = 0.44 + f + Math.sin(t * 5.0) * 0.04;
      r.solid(0.28, oy, 0.10, 0.052, 0.052, 0.052, 0xDC2626);
      r.solid(0.28, oy, 0.10, 0.034, 0.034, 0.058, 0x090A0F);
    } else if (id === "rukia") {
      r.solid(-0.188, hy - 0.060, -0.010, 0.028, 0.095, 0.090, 0x1B1A2E, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.188, hy - 0.060, -0.010, 0.028, 0.095, 0.090, 0x1B1A2E, 0, hYaw, 0, 0, hy, 0);
      r.solid(0.02, 0.38 + f, -0.105, 0.018, 0.26, 0.014, 0xF8FAFC, 0, 0, 38, 0.02, 0.36 + f, -0.105);
      r.solid(0.02, 0.13 + f, -0.105, 0.014, 0.085, 0.010, 0xE0F2FE, 0, 0, 38, 0.02, 0.36 + f, -0.105);
    } else if (id === "aizen") {
      r.solid(-0.14, 0.25 + f, -0.20, 0.012, 0.016, 0.25, 0xE2E8F0, 32, 0, 0, -0.14, 0.25 + f, -0.04);
      r.solid(-0.14, 0.25 + f, -0.02, 0.028, 0.028, 0.012, 0x10B981, 32, 0, 0, -0.14, 0.25 + f, -0.04);
    } else if (id === "forgotten") {
      r.solid(0.16, 0.46 + f, -0.04, 0.028, 0.24, 0.028, 0xD5CEBC, 0, 0, -32, 0.16, 0.46 + f, -0.04);
      r.solid(0.128, 0.68 + f, -0.04, 0.038, 0.048, 0.040, 0xF5F1E6, 0, 0, -32, 0.16, 0.46 + f, -0.04);
      r.solid(0.192, 0.68 + f, -0.04, 0.038, 0.048, 0.040, 0xF5F1E6, 0, 0, -32, 0.16, 0.46 + f, -0.04);
    } else if (id === "kon") {
      r.solid(0, hy + 0.010, -0.090, 0.212, 0.188, 0.072, 0xD96B1A, 0, hYaw, 0, 0, hy, 0);
      r.solid(0, hy + 0.010, -0.145, 0.175, 0.155, 0.040, 0xB45309, 0, hYaw, 0, 0, hy, 0);
      r.solid(-0.145, hy + 0.192, 0.022, 0.046, 0.046, 0.026, 0xE69D4C, 0, hYaw, 0, 0, hy, 0);
      r.solid( 0.145, hy + 0.192, 0.022, 0.046, 0.046, 0.026, 0xE69D4C, 0, hYaw, 0, 0, hy, 0);
      r.solid(Math.sin(t * 5) * 0.03, 0.16 + f, -0.16, 0.022, 0.022, 0.095, 0xD96B1A);
    } else if (id === "isaac") {
      const oy = 0.56 + f + Math.sin(t * 3.8) * 0.045;
      r.solid(0.28, oy, 0.08, 0.040, 0.036, 0.020, 0xEF4444);
      r.solid(0.258, oy + 0.028, 0.08, 0.022, 0.018, 0.020, 0xF87171);
      r.solid(0.302, oy + 0.028, 0.08, 0.022, 0.018, 0.020, 0xEF4444);
      r.solid(0.28, oy - 0.038, 0.08, 0.020, 0.018, 0.018, 0xB91C1C);
    }
  }

  function createViewer(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    const off = document.createElement("canvas");
    off.width = BUF; off.height = BUF;
    const offCtx = off.getContext("2d");
    const imgData = offCtx.createImageData(BUF, BUF);
    const zbuf = new Float32Array(BUF * BUF);

    let petId = opts.petId || "meliodas";
    let yaw = opts.yaw ?? 28;
    let pitch = opts.pitch ?? -12;
    let dragging = false;
    let lastX = 0, lastY = 0;
    let autoSpin = opts.autoSpin !== false;
    let scale = opts.scale ?? 138;
    let oy = opts.oy ?? BUF * 0.85;
    loadSkin(petId);

    if (opts.interactive !== false) {
      canvas.style.cursor = "grab";
      const down = (x, y) => { dragging = true; lastX = x; lastY = y; canvas.style.cursor = "grabbing"; };
      const move = (x, y) => {
        if (!dragging) return;
        yaw += (x - lastX) * 0.85;
        pitch = Math.max(-55, Math.min(35, pitch + (y - lastY) * 0.55));
        lastX = x; lastY = y;
      };
      const up = () => { dragging = false; canvas.style.cursor = "grab"; };
      canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture?.(e.pointerId); down(e.clientX, e.clientY); });
      canvas.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
    }

    const start = performance.now();
    let prev = start;
    let alive = true;
    function frame(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (autoSpin && !dragging) yaw += dt * 34; // smooth 360° turntable!
      const t = (now - start) / 1000;
      const sk = loadSkin(petId);
      const r = new Raster(imgData.data, zbuf, sk.data, yaw, pitch, scale, oy);
      renderPet(r, petId, t);
      offCtx.putImageData(imgData, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    return {
      setPet(id) { petId = id; loadSkin(id); },
      resetView() { yaw = 28; pitch = -12; },
      destroy() { alive = false; }
    };
  }

  window.SnekuiPet3DViewer = { createViewer };
})();
