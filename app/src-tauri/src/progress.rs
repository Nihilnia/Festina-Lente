//! progress.json: read through typed views, but mutated as a raw `serde_json::Value`
//! (`preserve_order`) so unknown fields and the generator's formatting survive.
//! Every mutation re-reads the file under a process-wide lock and writes atomically.

use serde::Deserialize;
use serde_json::Value;
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

static WRITE_LOCK: Mutex<()> = Mutex::new(());

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
#[serde(rename_all = "camelCase")]
pub struct Doc {
    pub course: Course,
    pub plan: Plan,
    #[serde(default)]
    pub tiers: HashMap<String, TierInfo>,
    #[serde(default)]
    pub tracks: HashMap<String, TrackInfo>,
    pub sections: Vec<Section>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
#[serde(rename_all = "camelCase")]
pub struct Course {
    pub title: String,
    pub repo: String,
    pub branch: String,
    #[serde(default)]
    pub pages_url: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
#[serde(rename_all = "camelCase")]
pub struct Plan {
    #[serde(default)]
    pub start_date: Option<String>,
    #[serde(default)]
    pub total_days: Option<u32>,
    #[serde(default)]
    pub hours_per_day: Option<f64>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
pub struct TierInfo {
    pub short: String,
    #[serde(default)]
    pub speed: Option<f64>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
pub struct TrackInfo {
    pub label: String,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
#[serde(rename_all = "camelCase")]
pub struct Section {
    pub id: String,
    pub number: u32,
    pub title: String,
    pub short_title: String,
    pub track: String,
    pub source_dir: String,
    pub repo_dir: String,
    #[serde(default)]
    pub created_at: Option<String>,
    #[serde(default)]
    pub lessons: Vec<Lesson>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
#[serde(rename_all = "camelCase")]
pub struct Lesson {
    pub id: String,
    pub number: Option<u32>,
    pub kind: String,
    pub title: String,
    pub tier: String,
    #[serde(default)]
    pub rationale: String,
    #[serde(default)]
    pub task: Option<String>,
    #[serde(default)]
    pub replaces: Vec<String>,
    #[serde(default)]
    pub day: Option<u32>,
    #[serde(default)]
    pub source: Vec<Source>,
    #[serde(default)]
    pub links: Vec<Link>,
    pub repo_dir: String,
    pub project: Project,
    #[serde(default)]
    pub study_min: f64,
    pub status: String,
    #[serde(default)]
    pub started_at: Option<String>,
    #[serde(default)]
    pub completed_at: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
pub struct Source {
    pub file: String,
    pub kind: String,
    pub dest: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
pub struct Link {
    pub label: String,
    #[serde(default)]
    pub url: Option<String>,
    #[serde(default)]
    pub file: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
pub struct Project {
    pub role: String,
    #[serde(default)]
    pub id: Option<String>,
    #[serde(default)]
    pub dir: Option<String>,
    #[serde(default)]
    pub starter: Option<Starter>,
}

#[derive(Debug, Clone, Deserialize)]
#[allow(dead_code)] // typed view mirrors the schema; not every field is read in Rust
#[serde(rename_all = "camelCase")]
pub struct Starter {
    #[serde(rename = "type")]
    pub kind: String,
    #[serde(default)]
    pub file: Option<String>,
    #[serde(default)]
    pub url: Option<String>,
    #[serde(default)]
    pub raw_url: Option<String>,
    #[serde(default)]
    pub template: Option<String>,
}

impl Doc {
    /// Returns (section index, lesson index) for a lesson id.
    pub fn find(&self, lesson_id: &str) -> Result<(usize, usize), String> {
        for (si, s) in self.sections.iter().enumerate() {
            if let Some(li) = s.lessons.iter().position(|l| l.id == lesson_id) {
                return Ok((si, li));
            }
        }
        Err(format!("Lesson {lesson_id} is not in progress.json"))
    }

    pub fn tier_short(&self, tier: &str) -> String {
        let info = self.tiers.get(tier);
        let short = info.map(|t| t.short.clone()).unwrap_or_else(|| tier.to_uppercase());
        match info.and_then(|t| t.speed) {
            Some(s) if s > 1.0 => format!("{short} {s}×"),
            _ => short,
        }
    }

    pub fn track_label(&self, track: &str) -> String {
        self.tracks.get(track).map(|t| t.label.clone()).unwrap_or_else(|| track.to_string())
    }
}

pub fn path(repo: &Path) -> PathBuf {
    repo.join("progress.json")
}

pub fn load(repo: &Path) -> Result<Doc, String> {
    let text = read_text(repo)?;
    serde_json::from_str(&text).map_err(|e| format!("progress.json is not valid: {e}"))
}

pub fn load_value(repo: &Path) -> Result<Value, String> {
    let text = read_text(repo)?;
    serde_json::from_str(&text).map_err(|e| format!("progress.json is not valid JSON: {e}"))
}

fn read_text(repo: &Path) -> Result<String, String> {
    let p = path(repo);
    fs::read_to_string(&p).map_err(|e| format!("Could not read {}: {e}", p.display()))
}

/// Serialize exactly like the generator (`JSON.stringify(doc, null, 2)` + "\n"),
/// keeping CRLF if the file on disk uses it.
pub fn serialize(v: &Value, crlf: bool) -> Result<String, String> {
    let mut s = serde_json::to_string_pretty(v).map_err(|e| e.to_string())?;
    s.push('\n');
    if crlf {
        s = s.replace('\n', "\r\n");
    }
    Ok(s)
}

/// Re-read progress.json, apply `f`, and write it back atomically if `f` reports a change.
/// `f` returns Ok(true) when it changed something; `updatedAt` is then bumped.
pub fn mutate<F>(repo: &Path, f: F) -> Result<bool, String>
where
    F: FnOnce(&mut Value) -> Result<bool, String>,
{
    let _guard = WRITE_LOCK.lock().unwrap_or_else(|p| p.into_inner());
    let text = read_text(repo)?;
    let crlf = text.contains("\r\n");
    let mut v: Value = serde_json::from_str(&text).map_err(|e| format!("progress.json is not valid JSON: {e}"))?;
    if !f(&mut v)? {
        return Ok(false);
    }
    if let Some(obj) = v.as_object_mut() {
        obj.insert("updatedAt".into(), Value::String(now_iso()));
    }
    let out = serialize(&v, crlf)?;
    write_atomic(&path(repo), out.as_bytes())?;
    Ok(true)
}

pub fn write_atomic(target: &Path, bytes: &[u8]) -> Result<(), String> {
    let tmp = target.with_extension("json.tmp");
    fs::write(&tmp, bytes).map_err(|e| format!("Could not write {}: {e}", tmp.display()))?;
    // std's rename uses MoveFileExW(MOVEFILE_REPLACE_EXISTING) on Windows.
    fs::rename(&tmp, target).map_err(|e| {
        let _ = fs::remove_file(&tmp);
        format!("Could not replace {}: {e}", target.display())
    })
}

/// Locates the lesson by id (indexes may shift if the file changed on disk).
pub fn lesson_by_id<'a>(v: &'a mut Value, id: &str) -> Result<&'a mut serde_json::Map<String, Value>, String> {
    let sections = v
        .get_mut("sections")
        .and_then(Value::as_array_mut)
        .ok_or("progress.json has no sections")?;
    for s in sections.iter_mut() {
        if let Some(lessons) = s.get_mut("lessons").and_then(Value::as_array_mut) {
            for l in lessons.iter_mut() {
                if l.get("id").and_then(Value::as_str) == Some(id) {
                    return l.as_object_mut().ok_or_else(|| "lesson is not an object".into());
                }
            }
        }
    }
    Err(format!("Lesson {id} is not in progress.json"))
}

pub fn section_by_id<'a>(v: &'a mut Value, id: &str) -> Result<&'a mut serde_json::Map<String, Value>, String> {
    let sections = v
        .get_mut("sections")
        .and_then(Value::as_array_mut)
        .ok_or("progress.json has no sections")?;
    sections
        .iter_mut()
        .find(|s| s.get("id").and_then(Value::as_str) == Some(id))
        .and_then(Value::as_object_mut)
        .ok_or_else(|| format!("Section {id} is not in progress.json"))
}

pub fn is_null_or_missing(m: &serde_json::Map<String, Value>, key: &str) -> bool {
    m.get(key).map_or(true, Value::is_null)
}

pub fn now_iso() -> String {
    chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true)
}

/// Local calendar date, the format `plan.startDate` uses.
pub fn today_local() -> String {
    chrono::Local::now().format("%Y-%m-%d").to_string()
}

/// Final path component of a course-relative file ("Resources and Links/x.zip" -> "x.zip").
pub fn basename(file: &str) -> &str {
    file.rsplit(['/', '\\']).next().unwrap_or(file)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The real progress.json must survive a parse + serialize round trip byte for byte,
    /// otherwise every app write would produce a noisy diff. (Read-only test.)
    #[test]
    fn real_progress_round_trips_byte_identical() {
        let repo = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
        let text = fs::read_to_string(path(&repo)).expect("read progress.json");
        let v: Value = serde_json::from_str(&text).unwrap();
        let out = serialize(&v, text.contains("\r\n")).unwrap();
        assert!(out == text, "serializer output differs from progress.json");
        let doc: Doc = serde_json::from_str(&text).expect("typed view parses");
        assert_eq!(doc.sections.len(), 40);
    }
}
