import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  FormControlLabel,
  IconButton,
  InputAdornment,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Switch,
  TextField,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import ArticleOutlined from "@mui/icons-material/ArticleOutlined";
import AudiotrackOutlined from "@mui/icons-material/AudiotrackOutlined";
import Close from "@mui/icons-material/Close";
import CloudQueue from "@mui/icons-material/CloudQueue";
import CloudUpload from "@mui/icons-material/CloudUpload";
import ContentCopy from "@mui/icons-material/ContentCopy";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import DeleteForever from "@mui/icons-material/DeleteForever";
import DeleteOutline from "@mui/icons-material/DeleteOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import Folder from "@mui/icons-material/Folder";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import ImageOutlined from "@mui/icons-material/ImageOutlined";
import Logout from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import MovieOutlined from "@mui/icons-material/MovieOutlined";
import RestoreFromTrash from "@mui/icons-material/RestoreFromTrash";
import Save from "@mui/icons-material/Save";
import Search from "@mui/icons-material/Search";
import Star from "@mui/icons-material/Star";
import StarBorder from "@mui/icons-material/StarBorder";

import { useAuth } from "../../context/AuthContext";
import * as cb from "../../api/cloudbox";
import "./cloudbox.css";

const theme = createTheme({
  palette: { primary: { main: "#052E5E" } },
  typography: { button: { textTransform: "none" } },
});

const UNITS = ["B", "KB", "MB", "GB", "TB"];
const fmt = (value) => {
  let n = Number(value) || 0;
  let i = 0;
  while (n >= 1024 && i < UNITS.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(i ? 1 : 0)} ${UNITS[i]}`;
};

const kind = (mime = "") =>
  mime.startsWith("image/") ? "images" : mime.startsWith("video/") ? "videos" : mime.startsWith("audio/") ? "audio" : "documents";

const KIND = {
  images: ["Imagens", "#3b82f6", ImageOutlined],
  documents: ["Documentos", "#ef4444", DescriptionOutlined],
  videos: ["Vídeos", "#eab308", MovieOutlined],
  audio: ["Áudio", "#22c55e", AudiotrackOutlined],
};

const rid = () => Math.random().toString(36).slice(2);

const copy = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
};

function Nav({ icon, label, n, on, click, color }) {
  return (
    <ListItemButton selected={on} onClick={click} sx={{ borderRadius: 2, py: 0.6 }}>
      <ListItemIcon sx={{ minWidth: 34, color: color || "inherit" }}>{icon}</ListItemIcon>
      <ListItemText primary={label} slotProps={{ primary: { fontSize: 14 } }} />
      {n !== undefined && <span className="cb-muted">{n}</span>}
    </ListItemButton>
  );
}

function Storage({ stats }) {
  if (!stats) return null;
  return (
    <div>
      <div className="cb-opt">
        <span>Armazenamento usado</span>
        <span>
          <b>{fmt(stats.used)}</b> de {fmt(stats.limit)}
        </span>
      </div>
      <div className="cb-bar">
        {Object.entries(KIND).map(([k, [, color]]) => (
          <div key={k} style={{ width: `${((stats.by[k] || 0) / stats.limit) * 100}%`, background: color }} />
        ))}
      </div>
    </div>
  );
}

export default function CloudBox() {
  const { logout } = useAuth();

  const [view, setView] = useState("dashboard");
  const [files, setFiles] = useState([]);
  const [texts, setTexts] = useState([]);
  const [folders, setFolders] = useState([]);
  const [stats, setStats] = useState(null);
  const [q, setQ] = useState("");
  const [folder, setFolder] = useState("");
  const [type, setType] = useState("");
  const [dest, setDest] = useState("");
  const [skip, setSkip] = useState(true);
  const [queue, setQueue] = useState([]);
  const [drag, setDrag] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [err, setErr] = useState("");
  const [menu, setMenu] = useState(false);

  const load = useCallback(async () => {
    const params = {};
    if (q) params.q = q;
    if (view === "starred") params.starred = 1;
    if (view === "trash") params.trash = 1;

    try {
      const [f, t, fo, s] = await Promise.all([
        cb.listFiles(view === "files" && folder ? { ...params, folder } : params),
        cb.listTexts(params),
        cb.listFolders(),
        cb.getStats(),
      ]);
      setFiles(f);
      setTexts(t);
      setFolders(fo);
      setStats(s);
      setErr("");
    } catch (e) {
      setErr(cb.errorMessage(e, "Falha na ligação"));
    }
  }, [q, view, folder]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (fn) => {
    try {
      await fn();
      await load();
    } catch (e) {
      setErr(cb.errorMessage(e));
    }
  };

  const patch = (resource, id, body) => act(() => cb.patchItem(resource, id, body));
  const del = (resource, id, permanent) =>
    (!permanent || confirm("Apagar definitivamente?")) && act(() => cb.deleteItem(resource, id, permanent));

  const folderName = Object.fromEntries(folders.map((f) => [f.id, f.name]));

  const download = async (f) => {
    try {
      const url = await cb.downloadLink(f.id);
      const link = document.createElement("a");
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      setErr(cb.errorMessage(e));
    }
  };

  // ---- Envio ----
  const upd = (id, p) => setQueue((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const addFiles = (list) =>
    setQueue((l) => [
      ...[...list].map((file) => {
        const tooBig = file.size > cb.MAX_FILE_BYTES;
        return { id: rid(), file, pct: 0, status: tooBig ? "erro" : "pendente", msg: tooBig ? "Excede 500 GB" : "" };
      }),
      ...l,
    ]);

  const sendOne = (it) => {
    const duplicate = files.some(
      (x) => x.originalName === it.file.name && Number(x.size) === it.file.size && (x.folderId || "") === dest
    );
    if (skip && duplicate) return upd(it.id, { status: "ignorado", msg: "Já existe" });

    const { promise, abort } = cb.uploadFile(it.file, dest, (pct) => upd(it.id, { pct }));
    upd(it.id, { status: "a enviar", abort });

    promise
      .then(() => {
        upd(it.id, { status: "enviado", pct: 100 });
        load();
      })
      .catch((e) => upd(it.id, e.aborted ? { status: "cancelado" } : { status: "erro", msg: e.message }));
  };

  const saveText = () =>
    content.trim() &&
    act(async () => {
      await cb.createText(title, content);
      setTitle("");
      setContent("");
    });

  const go = (v) => () => {
    setMenu(false);
    setView(v);
    setType("");
    setFolder("");
  };

  const starButton = (o, resource) => (
    <IconButton size="small" onClick={() => patch(resource, o.id, { starred: !o.starred })}>
      {o.starred ? <Star sx={{ color: "#f59e0b" }} /> : <StarBorder />}
    </IconButton>
  );

  const renderFile = (f) => {
    const k = kind(f.mime);
    const inTrash = view === "trash";
    const Icon = KIND[k][2];

    return (
      <div className="cb-row" key={f.id}>
        <div className="cb-thumb" style={{ background: `${KIND[k][1]}22`, color: KIND[k][1] }}>
          {f.previewUrl ? <img src={cb.absUrl(f.previewUrl)} alt="" /> : <Icon />}
        </div>
        <div className="cb-grow">
          <b>{f.originalName}</b>
          <div className="cb-muted">
            {fmt(f.size)} · {new Date(f.createdAt).toLocaleString()}
            {f.folderId && ` · ${folderName[f.folderId] || ""}`}
          </div>
        </div>
        <div className="cb-actions">
          {inTrash ? (
            <>
              <Button size="small" startIcon={<RestoreFromTrash />} onClick={() => patch("files", f.id, { restore: true })}>
                Restaurar
              </Button>
              <IconButton size="small" color="error" onClick={() => del("files", f.id, true)}>
                <DeleteForever />
              </IconButton>
            </>
          ) : (
            <>
              {starButton(f, "files")}
              <TextField
                select
                size="small"
                label="Pasta"
                value={f.folderId || ""}
                sx={{ minWidth: 130 }}
                onChange={(e) => patch("files", f.id, { folderId: e.target.value || null })}
              >
                <MenuItem value="">Sem pasta</MenuItem>
                {folders.map((o) => (
                  <MenuItem key={o.id} value={o.id}>
                    {o.name}
                  </MenuItem>
                ))}
              </TextField>
              <IconButton size="small" onClick={() => download(f)}>
                <FileDownloadOutlined />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => {
                  const n = prompt("Novo nome", f.originalName);
                  if (n) patch("files", f.id, { originalName: n });
                }}
              >
                <EditOutlined />
              </IconButton>
              <IconButton size="small" onClick={() => del("files", f.id)}>
                <DeleteOutline />
              </IconButton>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderText = (t) => (
    <div className="cb-row cb-row-text" key={t.id}>
      <div className="cb-grow">
        <b>{t.title}</b>
        <pre>{t.content}</pre>
      </div>
      <div className="cb-actions">
        {view === "trash" ? (
          <>
            <Button size="small" startIcon={<RestoreFromTrash />} onClick={() => patch("texts", t.id, { restore: true })}>
              Restaurar
            </Button>
            <IconButton size="small" color="error" onClick={() => del("texts", t.id, true)}>
              <DeleteForever />
            </IconButton>
          </>
        ) : (
          <>
            {starButton(t, "texts")}
            <IconButton size="small" onClick={() => copy(t.content)}>
              <ContentCopy />
            </IconButton>
            <IconButton size="small" onClick={() => del("texts", t.id)}>
              <DeleteOutline />
            </IconButton>
          </>
        )}
      </div>
    </div>
  );

  const shown = files.filter((f) => !type || kind(f.mime) === type);

  const searchField = (className) => (
    <TextField
      className={className}
      size="small"
      fullWidth
      label="Pesquisar"
      value={q}
      onChange={(e) => setQ(e.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search fontSize="small" />
            </InputAdornment>
          ),
        },
      }}
    />
  );

  return (
    <ThemeProvider theme={theme}>
      <div className="cb-page">
        <div className="cb-app">
          <header className="cb-top">
            <div className="cb-top-bar">
              <IconButton aria-label="Abrir menu" onClick={() => setMenu(true)}>
                <MenuIcon />
              </IconButton>
              <div className="cb-brand">
                <CloudQueue />
                IbtmCloudBox
              </div>
            </div>
            {searchField()}
          </header>

          <div className={`cb-backdrop${menu ? " cb-open" : ""}`} onClick={() => setMenu(false)} />

          <aside className={`cb-side${menu ? " cb-open" : ""}`}>
            <div className="cb-brand">
              <CloudQueue />
              IbtmCloudBox
              <IconButton className="cb-close" aria-label="Fechar menu" size="small" onClick={() => setMenu(false)}>
                <Close fontSize="small" />
              </IconButton>
            </div>

            {searchField("cb-side-search")}

            <List dense disablePadding>
              <Nav icon={<DashboardOutlined />} label="Painel" on={view === "dashboard"} click={go("dashboard")} />
              <Nav icon={<FolderOutlined />} label="Meus ficheiros" n={stats?.files} on={view === "files" && !type && !folder} click={go("files")} />
              <Nav icon={<ArticleOutlined />} label="Textos" n={stats?.texts} on={view === "texts"} click={go("texts")} />
              <Nav icon={<StarBorder />} label="Favoritos" on={view === "starred"} click={go("starred")} />
              <Nav icon={<DeleteOutline />} label="Lixo" n={stats?.trash} on={view === "trash"} click={go("trash")} />
            </List>

            <h4>Tipo de ficheiro</h4>
            <List dense disablePadding>
              {Object.entries(KIND).map(([k, [label, color, Icon]]) => (
                <Nav
                  key={k}
                  icon={<Icon />}
                  color={color}
                  label={label}
                  on={type === k}
                  click={() => {
                    setMenu(false);
                    setView("files");
                    setFolder("");
                    setType(type === k ? "" : k);
                  }}
                />
              ))}
            </List>

            <h4>
              Pastas
              <IconButton
                size="small"
                onClick={() => {
                  const n = prompt("Nome da pasta");
                  if (n) act(() => cb.createFolder(n));
                }}
              >
                <Add fontSize="small" />
              </IconButton>
            </h4>
            <List dense disablePadding>
              {folders.map((f) => (
                <ListItemButton
                  key={f.id}
                  selected={view === "files" && folder === f.id}
                  sx={{ borderRadius: 2, py: 0.4 }}
                  onClick={() => {
                    setMenu(false);
                    setView("files");
                    setType("");
                    setFolder(f.id);
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 34 }}>
                    <Folder />
                  </ListItemIcon>
                  <ListItemText primary={f.name} slotProps={{ primary: { fontSize: 14, noWrap: true } }} />
                  {folder === f.id && (
                    <span onClick={(e) => e.stopPropagation()}>
                      <IconButton
                        size="small"
                        onClick={() => {
                          const n = prompt("Novo nome", f.name);
                          if (n) act(() => cb.renameFolder(f.id, n));
                        }}
                      >
                        <EditOutlined fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() =>
                          confirm("Apagar pasta? Os ficheiros ficam sem pasta.") &&
                          act(async () => {
                            await cb.deleteFolder(f.id);
                            setFolder("");
                          })
                        }
                      >
                        <DeleteOutline fontSize="small" />
                      </IconButton>
                    </span>
                  )}
                </ListItemButton>
              ))}
            </List>

            <List dense disablePadding sx={{ mt: 2 }}>
              <Nav icon={<Logout />} label="Terminar sessão" click={() => logout()} />
            </List>
          </aside>

          <main className="cb-main">
            {err && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {err}
              </Alert>
            )}

            {view === "dashboard" && (
              <>
                <h2>Painel</h2>
                <div className="cb-stats">
                  <div className="cb-card">
                    <b>{stats?.files ?? 0}</b>Ficheiros
                  </div>
                  <div className="cb-card">
                    <b>{stats?.texts ?? 0}</b>Textos
                  </div>
                  <div className="cb-card">
                    <b>{stats?.trash ?? 0}</b>No lixo
                  </div>
                </div>
                <div className="cb-card">
                  <Storage stats={stats} />
                </div>
                <div className="cb-card">
                  <b>Recentes</b>
                  {files.slice(0, 6).map(renderFile)}
                  {!files.length && <div className="cb-muted">Ainda sem ficheiros.</div>}
                </div>
              </>
            )}

            {view === "files" && (
              <>
                <h2>Meus ficheiros</h2>
                <label
                  className={`cb-drop${drag ? " cb-on" : ""}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDrag(true);
                  }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDrag(false);
                    addFiles(e.dataTransfer.files);
                  }}
                >
                  <CloudUpload />
                  Arrasta e larga ficheiros ou <u>procura aqui</u>
                  <input
                    type="file"
                    multiple
                    hidden
                    onChange={(e) => {
                      addFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>

                <div className="cb-grid">
                  <div className="cb-card">
                    <div className="cb-opt">
                      <b>Fila de envio</b>
                      <span className="cb-muted">{queue.filter((i) => i.status === "a enviar").length} a enviar</span>
                      <Button size="small" onClick={() => setQueue((l) => l.filter((i) => ["pendente", "a enviar"].includes(i.status)))}>
                        Limpar
                      </Button>
                    </div>
                    {queue.map((i) => (
                      <div key={i.id} className="cb-row" style={{ display: "block" }}>
                        <div className="cb-opt">
                          <span>
                            {i.file.name}{" "}
                            <span className="cb-muted">
                              {fmt(i.file.size)} · {i.status} {i.msg}
                            </span>
                          </span>
                          {i.status === "a enviar" && (
                            <IconButton size="small" onClick={() => i.abort()}>
                              <Close fontSize="small" />
                            </IconButton>
                          )}
                        </div>
                        {["a enviar", "enviado"].includes(i.status) && <LinearProgress variant="determinate" value={i.pct} />}
                      </div>
                    ))}
                    {!queue.length && <div className="cb-muted">Sem ficheiros na fila.</div>}
                  </div>

                  <div className="cb-card">
                    <TextField select fullWidth size="small" label="Pasta de destino" value={dest} onChange={(e) => setDest(e.target.value)} sx={{ mb: 1 }}>
                      <MenuItem value="">Sem pasta</MenuItem>
                      {folders.map((f) => (
                        <MenuItem key={f.id} value={f.id}>
                          {f.name}
                        </MenuItem>
                      ))}
                    </TextField>
                    <FormControlLabel sx={{ mb: 1 }} control={<Switch checked={skip} onChange={(e) => setSkip(e.target.checked)} />} label="Ignorar duplicados" />
                    <Storage stats={stats} />
                    <Button fullWidth variant="contained" startIcon={<CloudUpload />} onClick={() => queue.filter((i) => i.status === "pendente").forEach(sendOne)}>
                      Enviar todos os ficheiros
                    </Button>
                  </div>
                </div>

                <div className="cb-card">
                  <b>{folder ? folderName[folder] : type ? KIND[type][0] : "Todos os ficheiros"}</b>
                  {shown.map(renderFile)}
                  {!shown.length && <div className="cb-muted">Nada para mostrar.</div>}
                </div>
              </>
            )}

            {view === "texts" && (
              <>
                <h2>Textos</h2>
                <div className="cb-card" style={{ display: "grid", gap: 14 }}>
                  <TextField fullWidth size="small" label="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
                  <TextField fullWidth size="small" multiline minRows={5} maxRows={10} label="Texto" value={content} onChange={(e) => setContent(e.target.value)} />
                  <div>
                    <Button variant="contained" startIcon={<Save />} onClick={saveText}>
                      Guardar
                    </Button>
                  </div>
                </div>
                <div className="cb-card">
                  {texts.map(renderText)}
                  {!texts.length && <div className="cb-muted">Sem textos.</div>}
                </div>
              </>
            )}

            {(view === "starred" || view === "trash") && (
              <>
                <h2>{view === "starred" ? "Favoritos" : "Lixo"}</h2>
                {view === "trash" && (
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteForever />}
                    sx={{ mb: 2 }}
                    onClick={() => confirm("Esvaziar o lixo?") && act(() => cb.emptyTrash())}
                  >
                    Esvaziar lixo
                  </Button>
                )}
                <div className="cb-card">
                  {files.map(renderFile)}
                  {texts.map(renderText)}
                  {!files.length && !texts.length && <div className="cb-muted">Vazio.</div>}
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
}
