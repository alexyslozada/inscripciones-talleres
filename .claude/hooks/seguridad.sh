#!/usr/bin/env bash
# PreToolUse (Bash|Edit|Write): frena lo peligroso antes de que ocurra.
entrada=$(cat)
herramienta=$(jq -r '.tool_name' <<< "$entrada")

# Forma 1 · exit 2: el motivo va por stderr y Claude lo lee.
if [ "$herramienta" = Bash ]; then
  comando=$(jq -r '.tool_input.command // empty' <<< "$entrada")
  if grep -Eq 'rm[[:space:]]+-[a-zA-Z]*(rf|fr)' <<< "$comando"; then
    echo "Bloqueado por el hook de seguridad: no se permite rm -rf. Borra archivos concretos." >&2
    exit 2
  fi
  exit 0
fi

# Forma 2 · JSON con permissionDecision: deny.
archivo=$(jq -r '.tool_input.file_path // empty' <<< "$entrada")
motivo=""
case "$archivo" in
  */.env | */.env.*) motivo="No se editan archivos .env: tienen credenciales." ;;
  "$CLAUDE_PROJECT_DIR"/db/*.sql)
    [ -e "$archivo" ] && motivo="Las migraciones existentes no se editan: crea un archivo nuevo en db/ (03-...sql)." ;;
esac

if [ -n "$motivo" ]; then
  jq -n --arg m "$motivo" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $m}}'
fi
exit 0
