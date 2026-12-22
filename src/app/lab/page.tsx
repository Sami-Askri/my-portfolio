import type { Metadata } from "next";
import LabGrid from "@/components/LabGrid";
import { SCENE_IDS, SCENES } from "@/content/scenes";

export const metadata: Metadata = {
  title: "3D lab",
  description:
    "84 animated 3D scenes about AI agents and neural networks, written in code with Three.js.",
  alternates: { canonical: "/lab" },
};

export default function Lab() {
  return (
    <main className="lab">
      <div className="shead">
        <h1>{SCENE_IDS.length} little worlds about AI</h1>
        <p className="lead">
          All of them are code, running live in your browser. Open one and drag
          to turn it.
        </p>
      </div>
      <LabGrid scenes={SCENE_IDS.map((id) => ({ id, ...SCENES[id] }))} />
    </main>
  );
}
