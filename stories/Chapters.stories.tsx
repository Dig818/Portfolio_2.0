import type { Meta, StoryObj } from "@storybook/react-vite";
import { useLayoutEffect } from "react";
import "@fontsource/anton/latin-400.css";
import "../app/globals.css";
import "../app/homepage.css";
import { TransitionStage, useSectionTransition } from "../app/section-transition";
import type { Variant } from "../app/motion-tokens";

const chapters = {
  T1: ["Digdarshan Khadka", "I design interfaces"],
  T4: ["I design interfaces", "Selected Work"],
  T6: ["Project 03", "Craft & Stack"],
  T3: ["Craft & Stack", "Behind the screen"],
};

type Props = { variant: Variant; reverse: boolean; reduced: boolean };
function Boundary({variant, reverse, reduced}: Props) {
  const [from, to] = chapters[variant];
  useSectionTransition({ from: "#before", to: "#after", variant,
    direction: reverse ? -1 : 1, reduced });
  useLayoutEffect(() => {
    window.scrollTo(0, reverse ? innerHeight : 0);
  }, [reverse, variant, reduced]);
  const style = { height: "100vh", display: "grid", placeItems: "center", position: "relative" } as const;
  return <main className="portfolio">
    <div style={{...style, overflow:"clip"}}><h2 id="before" style={{position: "relative"}}>{Array.from(from, (letter, i) => <span key={i}>{letter}</span>)}</h2></div>
    <section style={style} id="after">
      <TransitionStage variant={variant} />
      <div data-arrival="" style={{position: "relative"}}><h2>{to}</h2></div>
    </section>
  </main>;
}
export default {
  title: "Motion/Chapter boundaries", component: Boundary,
  parameters: { layout: "fullscreen" },
  args: { reverse: false, reduced: false },
  argTypes: { variant: { options: Object.keys(chapters), control: "select" } },
} satisfies Meta<typeof Boundary>;

type Story = StoryObj<typeof Boundary>;
export const T1ForwardMotion: Story = { args: { variant: "T1", reverse: false, reduced: false } };
export const T1ForwardReduced: Story = { args: { variant: "T1", reverse: false, reduced: true } };
export const T1BackMotion: Story = { args: { variant: "T1", reverse: true, reduced: false } };
export const T1BackReduced: Story = { args: { variant: "T1", reverse: true, reduced: true } };
export const T1Mobile: Story = { args: { variant: "T1" }, globals: { viewport: { value: "mobile2" } } };
export const T4ForwardMotion: Story = { args: { variant: "T4", reverse: false, reduced: false } };
export const T4ForwardReduced: Story = { args: { variant: "T4", reverse: false, reduced: true } };
export const T4BackMotion: Story = { args: { variant: "T4", reverse: true, reduced: false } };
export const T4BackReduced: Story = { args: { variant: "T4", reverse: true, reduced: true } };
export const T4Mobile: Story = { args: { variant: "T4" }, globals: { viewport: { value: "mobile2" } } };
export const T6ForwardMotion: Story = { args: { variant: "T6", reverse: false, reduced: false } };
export const T6ForwardReduced: Story = { args: { variant: "T6", reverse: false, reduced: true } };
export const T6BackMotion: Story = { args: { variant: "T6", reverse: true, reduced: false } };
export const T6BackReduced: Story = { args: { variant: "T6", reverse: true, reduced: true } };
export const T6Mobile: Story = { args: { variant: "T6" }, globals: { viewport: { value: "mobile2" } } };
export const T3ForwardMotion: Story = { args: { variant: "T3", reverse: false, reduced: false } };
export const T3ForwardReduced: Story = { args: { variant: "T3", reverse: false, reduced: true } };
export const T3BackMotion: Story = { args: { variant: "T3", reverse: true, reduced: false } };
export const T3BackReduced: Story = { args: { variant: "T3", reverse: true, reduced: true } };
export const T3Mobile: Story = { args: { variant: "T3" }, globals: { viewport: { value: "mobile2" } } };
