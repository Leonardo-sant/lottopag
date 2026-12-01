import Image from "next/image";

const logo = {
  onDark: "/brand/lottopag-logo-negativo.png",
  onLight: "/brand/lottopag-logo.png",
  width: 1880,
  height: 481,
};

/** Logotipo da Lottopag; `height` em px, largura proporcional ao arquivo. */
export function BrandMark({ tone = "dark", height = 26 }: { tone?: "dark" | "light"; height?: number }) {
  const width = Math.round((height * logo.width) / logo.height);
  return (
    <Image
      src={tone === "dark" ? logo.onDark : logo.onLight}
      width={width}
      height={height}
      alt="Lottopag"
      preload
      style={{ height, width: "auto" }}
    />
  );
}
