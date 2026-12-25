const vscode = require("vscode");
const path = require("path");
const fs = require("fs");

// This method is called when your extension is activated
/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  console.log('Congratulations, your extension "uvirun" is now active!');

  const disposable = vscode.commands.registerCommand("uvirun.run", async () => {
    vscode.window.showInformationMessage("UviRun is Working!");

    // check for folders in the workspace
    const folders = vscode.workspace.workspaceFolders;
    if (folders && folders.length != 0) {
      const workSpace = folders[0].uri.fsPath;
      const configFileName = "uvirun.json";
      const configPath = path.join(workSpace, configFileName);

      // check if the file exists
      if (fs.existsSync(configPath)) {
        const content = fs.readFileSync(configPath, "utf-8");
        const configObject = JSON.parse(content);
        const command = `uvicorn ${configObject.app} --reload`;
        const terminal = vscode.window.createTerminal("UviRun");
        // run the command here
        terminal.sendText(command);
        terminal.show();
      }
      // ask the detial about commands
      else {
        const commandDetial = {};
        // get app path
        const app = await vscode.window.showInputBox({
          prompt: "Enter your relative app path",
          value: "main:app",
          placeHolder: "Eg. main:app",
        });
        // get port number
        const port = await vscode.window.showInputBox({
          prompt: "Enter port number",
          value: "8000",
          placeHolder: "Port Number Eg. 8000",
        });
        // get autoReload
        const autoReload = await vscode.window.showQuickPick(["Yes", "No"], {
          placeHolder: "Enable reload ",
        });
      }
    }
    // thorw error for workspace no exits
    else {
      throw new Error("No Folders exists.");
    }
  });

  context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
