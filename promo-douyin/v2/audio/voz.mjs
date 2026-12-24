// Locución (Fish Audio, modelo gratuito). FISH_KEY=proxy-injected NODE_USE_ENV_PROXY=1 VOICE=… node v2/audio/voz.mjs [id…]
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const d = path.dirname(fileURLToPath(import.meta.url)), L = JSON.parse(fs.readFileSync(d + "/locucion.json", "utf8")), solo = process.argv.slice(2);
const KEY = process.env.FISH_KEY, VOICE = process.env.VOICE || "5c353fdb312f4888836a9a5680099ef0";
if (!KEY) { console.error("Falta FISH_KEY"); process.exit(1); }
fs.mkdirSync(d + "/voz", { recursive: true });
const ids = Object.keys(L).filter((i) => !solo.length || solo.includes(i));
const una = async (id) => {
  const r = await fetch("https://api.fish.audio/v1/tts", { method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", model: "s2.1-pro-free" }, body: JSON.stringify({ text: L[id], reference_id: VOICE, format: "mp3", mp3_bitrate: 192, latency: "normal" }) });
  if (!r.ok) throw new Error(id + " " + r.status + " " + (await r.text()).slice(0, 200));
  const m = `${d}/voz/${id}.mp3`; fs.writeFileSync(m, Buffer.from(await r.arrayBuffer()));
  const limpia = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse";
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", m, "-af", limpia, "-ar", "48000", "-ac", "1", `${d}/voz/${id}.wav`]);
  const s = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${d}/voz/${id}.wav`]).toString();
  console.log(id.padEnd(10), s.toFixed(2) + " s", (L[id].replace(/[，。！？、]/g, "").length / s).toFixed(1) + " car/s", L[id]);
};
for (const id of ids) await una(id);
