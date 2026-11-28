//! Machine-local settings in `app/config.local.json` (gitignored): absolute paths live
//! here so progress.json only ever holds repo/course-relative ones.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Config {
    #[serde(default)]
    pub course_root: Option<String>,
    #[serde(default)]
    pub vscode_path: Option<String>,
    #[serde(default = "yes")]
    pub auto_push: bool,
}

fn yes() -> bool {
    true
}

impl Default for Config {
    fn default() -> Self {
        Config { course_root: None, vscode_path: None, auto_push: true }
    }
}

impl Config {
    pub fn course_path(&self) -> Option<PathBuf> {
        self.course_root
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(PathBuf::from)
    }

    fn normalized(mut self) -> Self {
        let clean = |s: Option<String>| {
            s.map(|v| v.trim().trim_matches('"').trim_end_matches(['\\', '/']).to_string())
                .filter(|v| !v.is_empty())
        };
        self.course_root = clean(self.course_root);
        self.vscode_path = clean(self.vscode_path);
        self
    }
}

pub fn path(repo: &Path) -> PathBuf {
    repo.join("app").join("config.local.json")
}

pub fn load(repo: &Path) -> (Config, bool) {
    let p = path(repo);
    match fs::read_to_string(&p) {
        Ok(text) => (serde_json::from_str::<Config>(&text).unwrap_or_default().normalized(), true),
        Err(_) => (Config::default(), false),
    }
}

pub fn save(repo: &Path, cfg: Config) -> Result<Config, String> {
    let cfg = cfg.normalized();
    let p = path(repo);
    if let Some(parent) = p.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    let mut text = serde_json::to_string_pretty(&cfg).map_err(|e| e.to_string())?;
    text.push('\n');
    let tmp = p.with_extension("json.tmp");
    fs::write(&tmp, text).map_err(|e| format!("Could not write {}: {e}", tmp.display()))?;
    fs::rename(&tmp, &p).map_err(|e| format!("Could not replace {}: {e}", p.display()))?;
    Ok(cfg)
}
