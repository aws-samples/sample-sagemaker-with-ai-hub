# Troubleshooting

## Tailwind CSS Error: "Cannot apply unknown utility class"

If you see this error when running the dev server:
```
Cannot apply unknown utility class `bg-gray-900`
```

This is a caching issue. The dev server is using old cached files.

### Solution:

1. **Stop the dev server** (Ctrl+C in the terminal)

2. **Clear Vite cache**:
   ```bash
   cd qc-edge-hub
   rm -rf node_modules/.vite
   ```

3. **Restart the dev server**:
   ```bash
   npm run dev
   ```

### Why this happens:

Tailwind CSS v4 uses a different syntax than v3. The project is correctly configured for v4, but the dev server may have cached the old configuration before the update.

### Verify the setup:

The build command should work without errors:
```bash
npm run build
```

If the build works but dev server doesn't, it's definitely a cache issue.
