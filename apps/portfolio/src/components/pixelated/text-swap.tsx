import { PixelatedSwap } from "@/components/pixelated/swap";
import { getTextSource } from "@/lib/pixel-sweep";

const getSource = async (element: HTMLElement) =>
  await getTextSource(element, element.textContent ?? "");

interface PixelatedTextSwapProps {
  text: string;
  color?: string;
  className?: string;
}

/** Swaps text in and out in colored pixel blocks. Give it a `key` per text. */
export const PixelatedTextSwap = ({ text, color, className }: PixelatedTextSwapProps) => (
  <PixelatedSwap
    getSource={getSource}
    stepSize={0.35}
    inDuration={0.3}
    outDuration={0.2}
    className={className}
  >
    <span style={{ color }}>{text}</span>
  </PixelatedSwap>
);
