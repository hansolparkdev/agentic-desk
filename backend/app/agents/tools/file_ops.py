from __future__ import annotations

import shutil
from pathlib import Path

from langchain_core.tools import tool


@tool
def create_file(path: str, content: str = "") -> str:
    """Create a file at the given path with optional content."""
    target = Path(path)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    return f"Created file: {path}"


@tool
def create_directory(path: str) -> str:
    """Create a directory (and all intermediate directories)."""
    Path(path).mkdir(parents=True, exist_ok=True)
    return f"Created directory: {path}"


@tool
def move_path(src: str, dst: str) -> str:
    """Move a file or directory from src to dst."""
    shutil.move(src, dst)
    return f"Moved {src} -> {dst}"


@tool
def delete_path(path: str) -> str:
    """Delete a file or directory. Use with caution."""
    target = Path(path)
    if target.is_dir():
        shutil.rmtree(target)
    else:
        target.unlink(missing_ok=True)
    return f"Deleted: {path}"


@tool
def list_directory(path: str) -> str:
    """List contents of a directory."""
    items = sorted(Path(path).iterdir(), key=lambda p: (p.is_file(), p.name))
    lines = [f"{'D' if p.is_dir() else 'F'} {p.name}" for p in items]
    return "\n".join(lines) if lines else "(empty)"
