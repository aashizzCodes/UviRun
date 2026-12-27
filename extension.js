const vscode = require("vscode");
const path = require("path");
const fs = require("fs");
const net = require("net");

async function findAvailablePort(port) {
  // check for the port availbality

  const availbality = await isPortAvailable(port);
  if (!availbality) {
    return findAvailablePort(port + 1);
  } else {
    return port;
  }
}

// check if port is busy or not
async function isPortAvailable(port) {
  const server = net.createServer();
  return new Promise((resolve, reject) => {
    server.once("listening", () => {
      server.close(() => {
        resolve(true);
      });
    });

    // if port is busy
    server.once("error", (error) => {
      if (error.code == "EADDRINUSE") {
        resolve(false);
      } else {
        reject(error);
      }
    });

    server.listen(port, "127.0.0.1");
  });
}

// Get the workspace config path
function getConfigPath() {
  const folders = vscode.workspace.workspaceFolders;

  if (folders && folders.length != 0) {
    const workSpace = folders[0].uri.fsPath;
    const configFileName = "uvirun.json";

    return path.join(workSpace, configFileName);
  } else {
    throw new Error("No Folders exists.");
  }
}

// Read the config file
function readConfig(configPath) {
  const content = fs.readFileSync(configPath, "utf-8");
  return JSON.parse(content);
}

// Build the Uvicorn command
async function buildCommand(configObject) {
  const AvailablePort = await findAvailablePort(
    Number(configObject.port ?? 8000),
  );

  return `uvicorn ${configObject.app ?? "main:app"} --port ${AvailablePort} ${(configObject.autoReload ?? "no").toLowerCase() === "yes" ? "--reload" : ""}`;
}

// Open terminal and run the command
function runUvicorn(command) {
  const terminal = vscode.window.createTerminal("UviRun");

  terminal.sendText(command);
  terminal.show();
}

// Ask for app path
async function getApp() {
  const app = await vscode.window.showInputBox({
    prompt: "Enter your relative app path",
    value: "main:app",
    placeHolder: "Eg. main:app",
  });

  if (app === undefined && "") return;

  if (app.trim() === "") {
    vscode.window.showErrorMessage("App path canot be empty");
    return;
  }

  return app;
}

// Ask for port
async function getPort() {
  const port = await vscode.window.showInputBox({
    prompt: "Enter port number",
    value: "8000",
    placeHolder: "Port Number Eg. 8000",
  });

  if (port === undefined) return;

  if (port.trim() === "") {
    vscode.window.showErrorMessage("Port cannot be empty");
    return;
  }
  const portNumber = Number(port);
  if (
    !Number.isInteger(portNumber) ||
    portNumber < 1024 ||
    portNumber > 65535
  ) {
    vscode.window.showErrorMessage(
      "Port must be an integer between 1024 and 65535",
    );
    return;
  }

  return port;
}

// Ask for auto reload
async function getAutoReload() {
  const autoReload = await vscode.window.showQuickPick(["Yes", "No"], {
    placeHolder: "Enable reload ",
  });

  if (autoReload === undefined) return;

  if (autoReload.trim() === "") {
    vscode.window.showErrorMessage("AutoReload cannot be empty");
    return;
  }

  return autoReload;
}

// Create and save the config
async function createConfig(configPath) {
  const app = await getApp();
  if (app === undefined) return;

  const port = await getPort();
  if (port === undefined) return;

  const autoReload = await getAutoReload();
  if (autoReload === undefined) return;

  const configs = { app, port, autoReload };

  fs.writeFileSync(configPath, JSON.stringify(configs, null, 2));

  await vscode.commands.executeCommand("uvirun.run");
}

// This method is called when your extension is activated
/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  console.log('Congratulations, your extension "uvirun" is now active!');

  const disposable = vscode.commands.registerCommand("uvirun.run", async () => {
    try {
      const configPath = getConfigPath();

      if (fs.existsSync(configPath)) {
        const configObject = readConfig(configPath);
        const command = await buildCommand(configObject);

        runUvicorn(command);
      } else {
        await createConfig(configPath);
        return;
      }
    } catch (error) {
      vscode.window.showErrorMessage(`UviRun error: ${error.message}`);
    }
  });

  context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
function deactivate() {
  vscode.window.showErrorMessage("Some Error occured");
}

module.exports = {
  activate,
  deactivate,
};
