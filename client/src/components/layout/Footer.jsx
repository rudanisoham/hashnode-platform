import { Github } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <strong>Hashnode</strong>
        <p>A developer-first publishing platform built with the MERN stack.</p>
      </div>
      <a href="https://github.com/rudanisoham/hashnode-platform" target="_blank" rel="noreferrer">
        <Github size={18} /> Source
      </a>
    </footer>
  );
}
