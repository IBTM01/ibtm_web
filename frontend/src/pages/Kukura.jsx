import Kukura from "../components/kukura/Kukura";

// Página da rota "/kukura" — o conteúdo em si vive em
// components/kukura/ (Kukura.jsx + kukura.css + realtime/), tal
// como pedido. Esta página só liga a rota ao componente.
export default function KukuraPage() {
  return <Kukura />;
}
