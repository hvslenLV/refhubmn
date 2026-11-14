import { Link } from '@tanstack/react-router';
import logo from '@/assets/refhub-logo.png';
export function Brand() {return <Link to="/" className="brand" aria-label="RefHub нүүр хуудас"><img src={logo} alt="" width={36} height={36} className="size-9 object-contain scale-150"/><span>RefHub<span className="brand-dot">.</span></span></Link>;}
