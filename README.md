# UviRun

Run your Uvicorn application with one click in VS Code.

## Features

- Reads configuration from `uvirun.json`.
- Automatically finds an available port.
- Supports Uvicorn auto-reload.
- Handles missing configuration values.

## Configuration

```json
{
  "app": "main:app",
  "port": 8000,
  "autoReload": "yes"
}
```

## Usage

Run the **UviRun** command from the VS Code Command Palette.
