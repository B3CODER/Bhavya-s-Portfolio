// Only the Lucide icons the site uses, so the bundle stays small.
import {
  createIcons, CodeXml, Database, Braces, Sparkles, Bot, Layers, Wrench, Plug, ListChecks, ShieldCheck,
  Terminal, Languages, MessageSquare, MessagesSquare, Link, GitBranch, Table, Repeat, Gauge, Mic,
  AudioWaveform, Activity, Waves, ArrowLeftRight, Radio, Zap, RefreshCw, Server, Atom, Webhook,
  Container, Rocket, Cloud, HardDrive, Network, Search, Flame, GraduationCap, Scale, SlidersHorizontal,
  Cpu, Eye, ScanText, Brain,
} from 'lucide';

const icons = {
  CodeXml, Database, Braces, Sparkles, Bot, Layers, Wrench, Plug, ListChecks, ShieldCheck, Terminal,
  Languages, MessageSquare, MessagesSquare, Link, GitBranch, Table, Repeat, Gauge, Mic, AudioWaveform,
  Activity, Waves, ArrowLeftRight, Radio, Zap, RefreshCw, Server, Atom, Webhook, Container, Rocket, Cloud,
  HardDrive, Network, Search, Flame, GraduationCap, Scale, SlidersHorizontal, Cpu, Eye, ScanText, Brain,
};

// Replaces every <i data-lucide="name"> currently in the page with its SVG.
export function renderIcons() {
  createIcons({ icons, attrs: { 'stroke-width': 2 } });
}
