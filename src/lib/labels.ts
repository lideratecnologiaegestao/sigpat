import "server-only";
import QRCode from "qrcode";

/** QR Code como SVG (string), puro JS. */
export async function qrSvg(text: string): Promise<string> {
  return QRCode.toString(text, { type: "svg", margin: 0, width: 150 });
}

/** Código de barras Code128 como SVG. Retorna null se indisponível. */
export async function barcodeSvg(text: string): Promise<string | null> {
  try {
    const mod = (await import("bwip-js")) as unknown as {
      toSVG?: (o: Record<string, unknown>) => string;
      default?: { toSVG?: (o: Record<string, unknown>) => string };
    };
    const toSVG = mod.toSVG ?? mod.default?.toSVG;
    if (!toSVG) return null;
    return toSVG({ bcid: "code128", text, scale: 2, height: 9, includetext: false, paddingwidth: 0, paddingheight: 0 });
  } catch {
    return null;
  }
}
