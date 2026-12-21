import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate } from "remotion";
import { C } from "../theme.js";

/**
 * Ilustración de escena (instagram/style-guide.md) con movimiento lento de cámara y parallax por capas:
 *  - capa de fondo: la misma imagen, desenfocada y más grande, que se desplaza en un sentido;
 *  - capa delantera: la imagen nítida con los bordes fundidos (máscara radial), con Ken Burns en el sentido contrario;
 *  - grano que deriva por encima, para que no parezca una foto quieta.
 * entrada: fotogramas de la transición corta de zoom al empezar la escena.
 */
export function Ilustracion({ src, duracion = 90, semilla = 0, oscuro = 0.35, entrada = 5 }) {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, Math.max(1, duracion)], [0, 1], { extrapolateRight: "clamp" });
  const dir = semilla % 2 ? 1 : -1; // alterna el sentido del movimiento entre escenas
  const trans = entrada ? interpolate(frame, [0, entrada], [1.06, 1], { extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) }) : 1;
  const zoomFrente = trans * (1.04 + 0.08 * p);
  const panFrente = dir * (-1.6 + 3.2 * p); // % de desplazamiento horizontal
  const subeFrente = -1.2 * p;
  const panFondo = -dir * (-3 + 6 * p);
  const grano = (frame * 7) % 64;
  return (
    <AbsoluteFill style={{ backgroundColor: C.tinta, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(1.3) translateX(${panFondo}%)`, filter: "blur(16px) brightness(0.7)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `scale(${zoomFrente}) translate(${panFrente}%, ${subeFrente}%)`,
          WebkitMaskImage: "radial-gradient(ellipse 85% 75% at 50% 48%, #000 62%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 85% 75% at 50% 48%, #000 62%, transparent 100%)",
        }}
      >
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* Grano en movimiento (SVG de ruido, ligero) */}
      <AbsoluteFill
        style={{
          opacity: 0.11,
          mixBlendMode: "overlay",
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          backgroundPosition: `${grano}px ${-grano}px`,
        }}
      />
      <AbsoluteFill style={{ background: `rgba(11, 12, 15, ${oscuro})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,12,15,0.55) 0%, rgba(11,12,15,0) 18%, rgba(11,12,15,0) 55%, rgba(11,12,15,0.7) 100%)" }} />
    </AbsoluteFill>
  );
}
