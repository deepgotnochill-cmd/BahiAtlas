document.addEventListener("toggle", event => {
  const disclosure = event.target;
  if (disclosure instanceof HTMLDetailsElement && disclosure.matches(".motion-note") && !disclosure.open) {
    disclosure.querySelector("video")?.pause();
  }
}, true);
function pauseReference() {
  document.querySelector(".motion-note video")?.pause();
}
window.addEventListener("hashchange", pauseReference);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseReference();
});
