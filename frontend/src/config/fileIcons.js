import { File, FileText, FileSpreadsheet, FileType, FileArchive, Presentation, FileCode, FileAudio } from "lucide-react";

const TYPES = [
  { exts: ["pdf"], Icon: FileText, color: "#c0392b" },
  { exts: ["doc", "docx", "dot", "dotx", "odt", "rtf"], Icon: FileType, color: "#2b579a" },
  { exts: ["xls", "xlsx", "xlsm", "csv", "ods"], Icon: FileSpreadsheet, color: "#217346" },
  { exts: ["ppt", "pptx", "pps", "ppsx", "odp"], Icon: Presentation, color: "#d24726" },
  { exts: ["zip", "rar", "7z", "tar", "gz", "tgz", "bz2", "xz"], Icon: FileArchive, color: "#c67c05" },
  { exts: ["txt", "md", "log"], Icon: FileText, color: "#5a6681" },
  { exts: ["json", "xml", "html", "js", "css", "sql", "yml", "yaml", "java", "py", "sh"], Icon: FileCode, color: "#6b3fa0" },
  { exts: ["mp3", "wav", "ogg", "m4a", "flac"], Icon: FileAudio, color: "#1f7fbf" },
];

export function resolveFileIcon(fileName) {
  const extension = fileName && fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";
  const match = TYPES.find((type) => type.exts.includes(extension));
  return match ? { Icon: match.Icon, color: match.color } : { Icon: File, color: "#2b3a70" };
}
