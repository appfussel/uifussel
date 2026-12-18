import { stored } from "./stored.svelte";

const consoleOpen = stored("shell.console", false);
const barLabels = stored("shell.barLabels", true);

/** What the window frame shows around the app: the console above the status bar, names under the bar icons. */
class Shell {
  get console() {
    return consoleOpen.value;
  }
  set console(open: boolean) {
    consoleOpen.value = open;
  }

  /** Names under the icons of the icon bars; without them the bars are narrower. */
  get barLabels() {
    return barLabels.value;
  }
  set barLabels(shown: boolean) {
    barLabels.value = shown;
  }
}

export const shell = new Shell();
