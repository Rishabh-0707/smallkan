const { contextBridge, ipcRenderer } = require("electron");
const call =
  (name) =>
  (...args) =>
    ipcRenderer.invoke("library:" + name, ...args);
contextBridge.exposeInMainWorld("localMusic", {
  list: call("list"),
  exportPlaylist: call("exportPlaylist"),
  loadPreparation: call("loadPreparation"),
  savePreparation: call("savePreparation"),
  read: call("read"),
  put: call("put"),
  update: call("update"),
  analyze: call("analyze"),
  cancelAnalysis: call("cancelAnalysis"),
  exportRecording: call("exportRecording"),
});
contextBridge.exposeInMainWorld("nativeMidiPads", {
  start: () => ipcRenderer.invoke("library:startMidiPads"),
  stop: () => ipcRenderer.invoke("library:stopMidiPads"),
  subscribe(callback) {
    const listener = (_event, message) => callback(message);
    ipcRenderer.on("midi:input", listener);
    return () => ipcRenderer.removeListener("midi:input", listener);
  },
});
