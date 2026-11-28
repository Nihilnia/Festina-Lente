//! Child processes: always windowless, never waiting on stdin, optionally streamed line by line.

use std::io::{BufRead, BufReader, Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::mpsc;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

pub const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Debug, Clone, Default)]
pub struct Out {
    pub code: Option<i32>,
    pub stdout: String,
    pub stderr: String,
}

impl Out {
    pub fn ok(&self) -> bool {
        self.code == Some(0)
    }
    pub fn text(&self) -> String {
        let mut s = self.stdout.trim_end().to_string();
        let e = self.stderr.trim_end();
        if !e.is_empty() {
            if !s.is_empty() {
                s.push('\n');
            }
            s.push_str(e);
        }
        s
    }
}

pub fn hidden(cmd: &mut Command) -> &mut Command {
    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);
    cmd
}

fn describe(cmd: &Command) -> String {
    cmd.get_program().to_string_lossy().into_owned()
}

pub fn run(cmd: &mut Command) -> Result<Out, String> {
    hidden(cmd).stdin(Stdio::null());
    let o = cmd.output().map_err(|e| format!("Could not start {}: {e}", describe(cmd)))?;
    Ok(Out {
        code: o.status.code(),
        stdout: String::from_utf8_lossy(&o.stdout).into_owned(),
        stderr: String::from_utf8_lossy(&o.stderr).into_owned(),
    })
}

/// Run with `input` written to stdin, then closed.
pub fn run_input(cmd: &mut Command, input: &str) -> Result<Out, String> {
    hidden(cmd).stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped());
    let mut child = cmd.spawn().map_err(|e| format!("Could not start {}: {e}", describe(cmd)))?;
    if let Some(mut stdin) = child.stdin.take() {
        let _ = stdin.write_all(input.as_bytes());
    }
    let o = child.wait_with_output().map_err(|e| e.to_string())?;
    Ok(Out {
        code: o.status.code(),
        stdout: String::from_utf8_lossy(&o.stdout).into_owned(),
        stderr: String::from_utf8_lossy(&o.stderr).into_owned(),
    })
}

/// Run and hand every output line to `on_line(is_stderr, line)` as it arrives.
pub fn run_streaming(cmd: &mut Command, on_line: &dyn Fn(bool, &str)) -> Result<Out, String> {
    hidden(cmd).stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::piped());
    let mut child = cmd.spawn().map_err(|e| format!("Could not start {}: {e}", describe(cmd)))?;
    let (tx, rx) = mpsc::channel::<(bool, String)>();
    let pump = |r: Box<dyn Read + Send>, err: bool, tx: mpsc::Sender<(bool, String)>| {
        std::thread::spawn(move || {
            let mut reader = BufReader::new(r);
            let mut buf = Vec::new();
            loop {
                buf.clear();
                match reader.read_until(b'\n', &mut buf) {
                    Ok(0) | Err(_) => break,
                    Ok(_) => {
                        let line = String::from_utf8_lossy(&buf);
                        // npm/git progress uses \r; keep the last frame of each line.
                        let line = line.trim_end_matches(['\r', '\n']);
                        let line = line.rsplit('\r').next().unwrap_or(line).to_string();
                        if tx.send((err, line)).is_err() {
                            break;
                        }
                    }
                }
            }
        })
    };
    let t1 = pump(Box::new(child.stdout.take().unwrap()), false, tx.clone());
    let t2 = pump(Box::new(child.stderr.take().unwrap()), true, tx);
    let mut out = Out::default();
    for (err, line) in rx {
        on_line(err, &line);
        let target = if err { &mut out.stderr } else { &mut out.stdout };
        target.push_str(&line);
        target.push('\n');
    }
    let _ = t1.join();
    let _ = t2.join();
    out.code = child.wait().map_err(|e| e.to_string())?.code();
    Ok(out)
}

/// First match of `exe` on PATH (exact file name, e.g. "gh.exe").
pub fn which(exe: &str) -> Option<PathBuf> {
    let path = std::env::var_os("PATH")?;
    std::env::split_paths(&path).map(|d| d.join(exe)).find(|p| p.is_file())
}

pub fn gh_path() -> PathBuf {
    which("gh.exe")
        .or_else(|| {
            let p = Path::new(r"C:\Program Files\GitHub CLI\gh.exe");
            p.is_file().then(|| p.to_path_buf())
        })
        .unwrap_or_else(|| PathBuf::from("gh"))
}
