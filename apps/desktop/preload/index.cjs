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
