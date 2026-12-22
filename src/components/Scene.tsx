import SceneCanvas from "@/components/SceneCanvas";
import { FULL_BLEED, SCENES, type SceneId } from "@/content/scenes";

export default function Scene({
  id,
  ...rest
}: {
  id: SceneId;
  alt?: string;
  transparent?: boolean;
  eager?: boolean;
  className?: string;
}) {
  const { bg, mod } = SCENES[id];
  return (
    <SceneCanvas
      id={id}
      bg={bg}
      mod={mod}
      cover={FULL_BLEED.has(id)}
      {...rest}
    />
  );
}
