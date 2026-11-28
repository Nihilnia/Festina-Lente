//! Opening things for the user: files/folders/URLs through explorer.exe, projects in VS Code.

use crate::proc;
use std::path::{Path, PathBuf};
use std::process::Command;

pub fn with_explorer(target: &Path) -> Result<(), String> {
    if !target.exists() {
        return Err(format!("{} does not exist", target.display()));
    }
    spawn(Command::new("explorer.exe").arg(target))
}

pub fn url(u: &str) -> Result<(), String> {
    if !(u.starts_with("https://") || u.starts_with("http://")) {
        return Err(format!("Only http(s) links can be opened: {u}"));
    }
    spawn(Command::new("explorer.exe").arg(u))
}

fn spawn(cmd: &mut Command) -> Result<(), String> {
    // explorer.exe returns 1 even on success, so only spawn failures count.
    proc::hidden(cmd)
        .spawn()
        .map(|_| ())
        .map_err(|e| format!("Could not open: {e}"))
}

/// Configured path, then the per-user install, then Program Files, then `code.cmd` on PATH
/// (whose Code.exe sits one directory up). Code.exe is launched directly, never via code.cmd.
pub fn find_vscode(configured: Option<&str>) -> Option<PathBuf> {
    if let Some(p) = configured.map(PathBuf::from).filter(|p| p.is_file()) {
        return Some(p);
    }
    let mut candidates = Vec::new();
    if let Some(local) = std::env::var_os("LOCALAPPDATA") {
        candidates.push(PathBuf::from(local).join(r"Programs\Microsoft VS Code\Code.exe"));
    }
    for var in ["ProgramFiles", "ProgramFiles(x86)"] {
        if let Some(pf) = std::env::var_os(var) {
            candidates.push(PathBuf::from(pf).join(r"Microsoft VS Code\Code.exe"));
        }
    }
    if let Some(cmd) = proc::which("code.cmd") {
        if let Some(bin) = cmd.parent() {
            if let Some(root) = bin.parent() {
                candidates.push(root.join("Code.exe"));
            }
        }
    }
    candidates.into_iter().find(|p| p.is_file())
}

pub fn vscode(configured: Option<&str>, folder: &Path) -> Result<(), String> {
    let exe = find_vscode(configured).ok_or("VS Code (Code.exe) not found. Set its path in Settings.")?;
    if !folder.is_dir() {
        return Err(format!("{} does not exist", folder.display()));
    }
    spawn(Command::new(exe).arg(folder))
}
