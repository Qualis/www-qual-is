export function getTabKey(browserName: string) {
  const tabReachesOnlyTextFields =
    browserName === "webkit" && process.platform === "darwin";
  return tabReachesOnlyTextFields ? "Alt+Tab" : "Tab";
}
