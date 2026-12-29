import { useSyncExternalStore } from "react";
import {
  defaultDisplaySetting,
  DisplaySetting,
  DisplaySettingName,
  readDisplaySetting,
  subscribeToDisplaySettings,
} from "./displaySettings";

export function useDisplaySetting<Name extends DisplaySettingName>(
  name: Name,
): DisplaySetting<Name> {
  // The server can't see localStorage, so it renders the default and the client corrects it.
  return useSyncExternalStore(
    subscribeToDisplaySettings,
    () => readDisplaySetting(name),
    () => defaultDisplaySetting(name),
  );
}
