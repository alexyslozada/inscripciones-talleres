#!/usr/bin/env bash
# PostToolUse (Edit|Write): formatea y revisa el archivo que Claude acaba de tocar.
# Si algo falla, sale con 2: Claude lee el error (stderr) y lo corrige.
archivo=$(jq -r '.tool_input.file_path // empty')

case "$archivo" in
  "$CLAUDE_PROJECT_DIR"/web/*.ts | "$CLAUDE_PROJECT_DIR"/web/*.tsx) app=web ;;
  "$CLAUDE_PROJECT_DIR"/api/*.ts) app=api ;;
  *) exit 0 ;;  # otros archivos: nada que hacer
esac

cd "$CLAUDE_PROJECT_DIR/$app" || exit 0
npx prettier --write "$archivo" > /dev/null

if [ "$app" = web ]; then
  errores=$(npx oxlint --deny-warnings "$archivo" 2>&1) || {
    printf 'oxlint encontró problemas en %s:\n%s\n' "$archivo" "$errores" >&2
    exit 2
  }
fi
errores=$(npx tsc --noEmit 2>&1) || { printf 'Errores de tipos en %s/:\n%s\n' "$app" "$errores" >&2; exit 2; }
exit 0
