const { app, BrowserWindow, Menu, shell } = require("electron")
const path = require("path")

const isMac = process.platform === "darwin"

const createWindow = () => {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    webPreferences: {
      sandbox: false,
      // Sound may begin with a gamepad's button, which a browser doesn't count.
      autoplayPolicy: "no-user-gesture-required",
    },
  })

  const startUrl = process.env.ELECTRON_START_URL
  if (startUrl) {
    win.loadURL(startUrl)
  } else {
    const indexHtml = path.join(__dirname, "..", "dist", "index.html")
    win.loadFile(indexHtml)
  }

  // Alt would bring it up, and take the keys away from the game.
  win.setMenuBarVisibility(false)

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: "deny" }
  })
}

app.whenReady().then(() => {
  // The usual menu closes the window with Ctrl+W, and W is the key to go up.
  if (!isMac && !process.env.ELECTRON_START_URL) {
    const view = { label: "View", submenu: [{ role: "togglefullscreen" }] }
    Menu.setApplicationMenu(Menu.buildFromTemplate([view]))
  }
  createWindow()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on("window-all-closed", () => {
  if (!isMac) {
    app.quit()
  }
})
