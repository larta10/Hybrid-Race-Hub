import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { C, F } from "../theme.js";

/**
 * Plano de fotografía REAL de competición (instagram/clips/biblioteca.json) con movimiento de cámara:
 * empuje lento hacia dentro con una deriva lateral suave, como un travelling corto. Sin capas inventadas,
 * sin máscaras ni parallax falso: la foto tal cual, con el etalonado que ya trae de biblioteca.mjs.
 *
 * tecnica (opcional): congelado con una línea fina y su ángulo dibujados encima, para explicar la postura.
 *   { puntos: [[x,y],[x,y],[x,y]] (0-1 sobre el plano vertical), angulo: "auto", etiqueta: "Tronco inclinado" }
 *   angulo "auto" calcula el ángulo en el punto central a partir de la línea dibujada.
 *   Con técnica la cámara se para al llegar la línea (congelado) para que se lea bien.
 */
export function FotoReal({ src, duracion = 90, semilla = 0, oscuro = 0.3, entrada = 5, tecnica = null }) {
  const frame = useCurrentFrame();
  const dur = Math.max(1, duracion);
  // Con técnica, la cámara se mueve solo en el primer 30 % y luego queda congelada
  const fin = tecnica ? dur * 0.3 : dur;
  const p = interpolate(frame, [0, fin], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const dir = semilla % 2 ? 1 : -1;
  const trans = entrada ? interpolate(frame, [0, entrada], [1.05, 1], { extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) }) : 1;
  const zoom = trans * (1.03 + 0.07 * p);
  const pan = dir * (-1.2 + 2.4 * p);
  const sube = -0.8 * p;
  const grano = (frame * 7) % 64;
  const lineaIn = tecnica ? interpolate(frame, [fin, fin + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.tinta, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom}) translate(${pan}%, ${sube}%)` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {tecnica?.puntos?.length >= 2 && <LineaTecnica t={tecnica} progreso={lineaIn} />}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: 0.08,
          mixBlendMode: "overlay",
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          backgroundPosition: `${grano}px ${-grano}px`,
        }}
      />
      <AbsoluteFill style={{ background: `rgba(11, 12, 15, ${oscuro})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,12,15,0.5) 0%, rgba(11,12,15,0) 16%, rgba(11,12,15,0) 58%, rgba(11,12,15,0.72) 100%)" }} />
      {tecnica?.etiqueta && lineaIn > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: "12%", textAlign: "center", opacity: lineaIn }}>
          <span style={{ fontFamily: F.titular, fontWeight: 700, fontSize: 64, letterSpacing: 1, color: "#fff", background: "rgba(11,12,15,0.62)", padding: "8px 22px", borderRadius: 8 }}>
            {tecnica.etiqueta}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
}

/** Línea fina que se dibuja de un punto al siguiente; si hay tres puntos, arco y valor del ángulo en el central */
function LineaTecnica({ t, progreso }) {
  const W = 1080, H = 1920;
  const pts = t.puntos.map(([x, y]) => [x * W, y * H]);
  const largo = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  let arco = null;
  if (pts.length === 3 && t.angulo) {
    const [a, b, c] = pts;
    const r = 70;
    const ang = (p) => Math.atan2(p[1] - b[1], p[0] - b[0]);
    const a1 = ang(a), a2 = ang(c);
    const p1 = [b[0] + r * Math.cos(a1), b[1] + r * Math.sin(a1)];
    const p2 = [b[0] + r * Math.cos(a2), b[1] + r * Math.sin(a2)];
    let delta = a2 - a1;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    const medio = a1 + delta / 2;
    arco = { d: `M${p1[0]},${p1[1]} A${r},${r} 0 0 ${delta > 0 ? 1 : 0} ${p2[0]},${p2[1]}`, tx: b[0] + (r + 62) * Math.cos(medio), ty: b[1] + (r + 62) * Math.sin(medio) };
    // "auto": el valor sale de los propios puntos dibujados (redondeado a 5°), nunca de un número escrito a mano
    arco.valor = t.angulo === "auto" ? `≈ ${Math.round((Math.abs(delta) * 180) / Math.PI / 5) * 5}°` : t.angulo;
  }
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - progreso)} />
      <path d={d} fill="none" stroke={C.naranja} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - progreso)} />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={13} fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth={2} opacity={progreso} />
      ))}
      {arco && progreso > 0.6 && (
        <g opacity={(progreso - 0.6) / 0.4}>
          <path d={arco.d} fill="none" stroke="#fff" strokeWidth={3} />
          <text x={arco.tx} y={arco.ty} fill="#fff" fontSize={52} fontFamily={F.titular} fontWeight={700} textAnchor="middle" dominantBaseline="middle" stroke="rgba(0,0,0,0.55)" strokeWidth={6} paintOrder="stroke">
            {arco.valor}
          </text>
        </g>
      )}
    </svg>
  );
}
