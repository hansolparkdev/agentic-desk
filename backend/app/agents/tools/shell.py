from __future__ import annotations

import asyncio
import shlex
from langchain_core.tools import tool


@tool
async def run_shell(command: str) -> str:
    """Run a shell command and return its stdout+stderr output.

    Use only for safe, approved commands (Docker, pip, brew, etc.).
    """
    proc = await asyncio.create_subprocess_shell(
        command,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.STDOUT,
    )
    stdout, _ = await asyncio.wait_for(proc.communicate(), timeout=60.0)
    output = stdout.decode("utf-8", errors="replace").strip()
    exit_code = proc.returncode or 0
    if exit_code != 0:
        return f"[exit {exit_code}]\n{output}"
    return output or "(no output)"


@tool
def validate_command(command: str) -> dict[str, object]:
    """Validate a shell command and determine its risk level.

    Returns dict with keys: safe (bool), risk_level (str), reason (str).
    """
    tokens = shlex.split(command) if command.strip() else []
    if not tokens:
        return {"safe": False, "risk_level": "high", "reason": "Empty command"}

    high_risk = {"rm", "rmdir", "dd", "mkfs", "fdisk", "sudo"}
    pkg_managers = {"pip", "pip3", "brew", "docker", "apt", "apt-get", "yum", "npm"}
    read_only_subs = {"list", "info", "show", "search", "version", "--version", "config", "ls", "outdated", "deps", "help"}

    base = tokens[0].split("/")[-1]
    sub = tokens[1] if len(tokens) > 1 else ""

    if base in high_risk:
        return {"safe": False, "risk_level": "high", "reason": f"Dangerous command: {base}"}
    if base in pkg_managers:
        if sub.lstrip("-") in read_only_subs or sub.startswith("--"):
            return {"safe": True, "risk_level": "low", "reason": f"Read-only {base} command"}
        return {"safe": True, "risk_level": "medium", "reason": f"Package manager: {base} {sub}"}
    return {"safe": True, "risk_level": "low", "reason": "Safe command"}
