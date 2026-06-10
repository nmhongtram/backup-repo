#!/usr/bin/env python3
"""
Shared AI hook logger — works with Claude Code, Gemini CLI, Codex, Cursor, Copilot.

Behavior:
- Reads JSON payload from stdin.
- Detects tool by --tool=NAME first.
- Normalizes useful fields.
- Appends to .ai-log/session.jsonl.
- Keeps stdout safe per tool:
  - codex: no stdout by default, to avoid strict output schema errors.
  - claude/cursor/copilot: no stdout for logger-only hooks.
  - gemini: prints {"status":"logged"} if needed.
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

VN_TZ = timezone(timedelta(hours=7))


def run_cmd(cmd: str) -> str:
    try:
        return subprocess.check_output(
            cmd,
            shell=True,
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
    except Exception:
        return ""


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--tool", default="", help="AI tool name: claude/cursor/codex/gemini/copilot")
    parser.add_argument("--log-dir", default=os.environ.get("AI_LOG_DIR", ".ai-log"))
    parser.add_argument("--debug", action="store_true")
    return parser.parse_args()


def read_stdin_json() -> dict[str, Any] | None:
    raw = sys.stdin.buffer.read().decode("utf-8", errors="replace").strip()
    if not raw:
        return None

    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return None

    return data if isinstance(data, dict) else {"payload": data}


def get_event(data: dict[str, Any]) -> str:
    return (
        data.get("hook_event_name")
        or data.get("hookEventName")
        or data.get("event")
        or data.get("eventName")
        or ""
    )


def detect_tool(data: dict[str, Any], cli_tool: str = "") -> str:
    if cli_tool:
        return cli_tool.lower().strip()

    env_tool = os.environ.get("AI_TOOL_NAME", "").lower().strip()
    if env_tool:
        return env_tool

    event = get_event(data)

    # Codex commonly includes transcript_path/session_id and Codex hook fields.
    if "transcript_path" in data or "turn_id" in data:
        return "codex"

    # Claude Code commonly uses hook_event_name with PascalCase events.
    if "hook_event_name" in data:
        return "claude"

    # Cursor/Copilot style payloads.
    if "workspace_roots" in data or "workspaceRoots" in data:
        return "cursor"

    if "toolName" in data or "toolArgs" in data:
        return "copilot"

    # Gemini sometimes uses BeforeAgent / AfterModel style events.
    if event.startswith(("Before", "After", "Session", "Pre", "Post", "Notification")):
        return "gemini"

    return "unknown"


def get_repo_name() -> str:
    origin = run_cmd("git remote get-url origin")
    if not origin:
        return ""

    repo = origin.rstrip("/").split("/")[-1]
    if repo.endswith(".git"):
        repo = repo[:-4]
    return repo


def get_prompt(data: dict[str, Any], tool: str, event: str) -> str:
    # Common direct prompt fields.
    for key in ("prompt", "user_prompt", "userPrompt", "input"):
        value = data.get(key)
        if isinstance(value, str) and value.strip():
            return value[:1000]

    # Claude tool_input prompt/content.
    tool_input = data.get("tool_input")
    if isinstance(tool_input, dict):
        for key in ("prompt", "content", "command", "file_path"):
            value = tool_input.get(key)
            if isinstance(value, str) and value.strip():
                return value[:1000]

    # Cursor/Copilot request-like shape.
    request = data.get("request")
    if isinstance(request, dict):
        contents = request.get("contents")
        if isinstance(contents, list):
            for content in reversed(contents):
                if not isinstance(content, dict):
                    continue
                parts = content.get("parts", [])
                if not isinstance(parts, list):
                    continue
                for part in parts:
                    if isinstance(part, dict) and isinstance(part.get("text"), str):
                        return part["text"][:1000]

    return ""


def safe_short_json(value: Any, limit: int = 2000) -> Any:
    if value is None:
        return None

    if isinstance(value, (str, int, float, bool)):
        text = str(value)
        return text[:limit]

    try:
        text = json.dumps(value, ensure_ascii=False)
    except Exception:
        text = str(value)

    if len(text) > limit:
        return text[:limit] + "...[truncated]"
    return value


def normalize(data: dict[str, Any], tool: str) -> dict[str, Any] | None:
    event = get_event(data)
    prompt = get_prompt(data, tool, event)

    repo = get_repo_name()
    if not repo:
        # Không nằm trong git repo thì bỏ qua để tránh log rác.
        return None

    entry: dict[str, Any] = {
        "ts": datetime.now(VN_TZ).isoformat(timespec="seconds"),
        "tool": tool,
        "event": event,
        "session_id": (
            data.get("session_id")
            or data.get("sessionId")
            or data.get("conversation_id")
            or data.get("conversationId")
            or data.get("generation_id")
            or data.get("generationId")
            or ""
        ),
        "model": data.get("model", ""),
        "repo": repo,
        "branch": run_cmd("git rev-parse --abbrev-ref HEAD"),
        "commit": run_cmd("git rev-parse --short HEAD"),
        "student": run_cmd("git config user.email"),
        "prompt": prompt,
    }

    if tool == "claude":
        entry.update(
            {
                "tool_name": data.get("tool_name", ""),
                "tool_input": safe_short_json(data.get("tool_input")),
                "tool_response": safe_short_json(data.get("tool_response"), limit=1000),
            }
        )

    elif tool == "codex":
        entry.update(
            {
                "turn_id": data.get("turn_id", ""),
                "transcript_path": data.get("transcript_path", ""),
            }
        )

    elif tool == "cursor":
        entry.update(
            {
                "workspace_roots": data.get("workspace_roots") or data.get("workspaceRoots") or [],
                "files_context": data.get("attachments", []),
            }
        )

    elif tool == "copilot":
        entry.update(
            {
                "tool_name": data.get("toolName", ""),
                "tool_args": safe_short_json(data.get("toolArgs")),
            }
        )

    elif tool == "gemini":
        response_summary = ""
        response = data.get("response")
        try:
            response_summary = response["candidates"][0]["content"]["parts"][0]["text"][:1000]
        except Exception:
            response_summary = ""
        entry.update({"response_summary": response_summary})

    payload_keys = (
        "prompt",
        "tool_input",
        "tool_response",
        "tool_args",
        "files_context",
        "response_summary",
    )
    lifecycle_events = {
        "Stop",
        "stop",
        "SessionEnd",
        "sessionEnd",
        "SessionStart",
        "sessionStart",
        "AfterModel",
        "PostCompact",
        "PreCompact",
    }

    has_payload = any(entry.get(key) for key in payload_keys)
    if not has_payload and event not in lifecycle_events:
        return None

    return entry


def write_log(entry: dict[str, Any], log_dir: str) -> None:
    path = Path(log_dir)
    path.mkdir(parents=True, exist_ok=True)

    log_file = path / "session.jsonl"
    with log_file.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def emit_tool_safe_stdout(tool: str, event: str) -> None:
    """
    Logger-only hook:
    - Prefer no stdout.
    - Generic JSON like {"status":"logged"} breaks Codex UserPromptSubmit.
    """
    if tool == "gemini":
        print(json.dumps({"status": "logged"}))

    # For claude/cursor/codex/copilot: intentionally print nothing.
    # Exit code 0 means hook succeeded.


def main() -> int:
    args = parse_args()
    data = read_stdin_json()
    if not data:
        return 0

    tool = detect_tool(data, args.tool)
    event = get_event(data)

    entry = normalize(data, tool)
    if entry:
        write_log(entry, args.log_dir)

    if args.debug:
        # Debug only goes to stderr so stdout schema stays clean.
        print(
            f"[ai-hook] tool={tool} event={event} logged={bool(entry)}",
            file=sys.stderr,
        )

    emit_tool_safe_stdout(tool, event)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())