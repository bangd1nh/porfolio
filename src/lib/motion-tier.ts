/** Use full motion by default. The 3D stage handles WebGL failure and reduced motion. */
export type MotionTier = "full" | "lite"

export const MOTION_TIER_ATTRIBUTE = "data-motion"

export function getMotionTier(): MotionTier {
  if (typeof document === "undefined") return "full"
  return document.documentElement.dataset.motion === "lite" ? "lite" : "full"
}

export function isLiteMotion(): boolean {
  return getMotionTier() === "lite"
}

/** Set the tier before paint. Old full-motion links also work as clean URLs. */
export const MOTION_TIER_SCRIPT = `(function(){
  var url = new URL(location.href);
  var motion = url.searchParams.get("motion");
  if (motion === "full") {
    url.searchParams.delete("motion");
    history.replaceState(history.state, "", url.href);
  }
  var lite = motion === "lite" || navigator.connection?.saveData || !window.WebGL2RenderingContext;
  document.documentElement.setAttribute("${MOTION_TIER_ATTRIBUTE}", lite ? "lite" : "full");
})()`
