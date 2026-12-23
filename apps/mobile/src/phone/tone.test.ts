import { isDark } from "./tone";

it("tells a dark ground from a light one, however the browser writes it", () => {
  for (const dark of ["rgb(35, 64, 255)", "rgb(10, 14, 42)", "rgba(16, 21, 56, 0.9)", "color(srgb 0.04 0.05 0.16 / 0.92)"]) expect([dark, isDark(dark)]).toEqual([dark, true]);
  for (const light of ["rgb(238, 241, 255)", "rgb(255, 200, 0)", "rgb(169, 235, 203)", "color(srgb 0.93 0.95 1)"]) expect([light, isDark(light)]).toEqual([light, false]);
  for (const nothing of ["rgba(0, 0, 0, 0)", "transparent", "rgba(255, 255, 255, 0.2)"]) expect([nothing, isDark(nothing)]).toEqual([nothing, undefined]);
});
