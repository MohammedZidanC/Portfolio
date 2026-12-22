import { personal } from '@/lib/data';
import EmblemArtwork from '../ui/signature/EmblemArtwork';

export default function Footer() {
  return (
    <footer className="site-end" aria-label="Site footer">
      <div className="section-wrapper">
        <a href="#hero"><EmblemArtwork width="36" height="36" />{personal.full_name}</a>
        <span>VLSI Engineering Student · Chennai</span>
        <span>⌘K Quick index · © 2026</span>
        <a href="#hero">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}
