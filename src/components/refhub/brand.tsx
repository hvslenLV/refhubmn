import { Link } from '@tanstack/react-router';
import { Waypoints } from 'lucide-react';
export function Brand() {return <Link to="/" className="brand" aria-label="RefHub нүүр хуудас"><span className="brand-symbol"><Waypoints size={24}/></span><span>RefHub<span className="brand-dot">.</span></span></Link>;}
