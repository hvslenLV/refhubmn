import {useEffect,useState} from 'react';
import {Link} from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Brand} from './brand';
import {supabase} from '@/integrations/supabase/client';
export function PublicHeader(){const[signedIn,setSignedIn]=useState(false); useEffect(()=>{supabase.auth.getUser().then(({data})=>setSignedIn(Boolean(data.user))); const{data}=supabase.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_IN'||event==='SIGNED_OUT')setSignedIn(Boolean(session));});return()=>data.subscription.unsubscribe();},[]);return <header className="container-page navbar"><Brand/><nav className="navlinks"><a href="/#features">Боломжууд</a><a href="/#pricing">Үнийн санал</a><a href="/#faq">Түгээмэл асуулт</a></nav><div className="flex items-center gap-3"><Button variant="ghost" asChild className="hidden sm:inline-flex"><Link to={signedIn?'/app':'/auth'}>{signedIn?'Хяналтын самбар':'Нэвтрэх'}</Link></Button><Button asChild><Link to={signedIn?'/app':'/auth'}>{signedIn?'Самбар нээх':'Үнэгүй эхлэх'}<ArrowUpRight/></Link></Button></div></header>;}
