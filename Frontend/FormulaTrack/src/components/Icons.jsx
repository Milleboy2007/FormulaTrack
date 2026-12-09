import React from 'react';
import { ArrowRight, Heart, ImageOff, LoaderCircle, RotateCcw, AlertCircle, Database } from 'lucide-react';
import { useFavorites } from '../lib/favorites';
export function Headshot({driver,large=false}) {
  const [error,setError] = React.useState(false);
  React.useEffect(()=>setError(false),[driver?.photo]);
  return <div className={`headshot ${large?'large':''}`} style={{'--driver-color':driver?.color||'#e4434d'}}>
    {driver?.photo && !error ? <img src={driver.photo} alt={`Photo de ${driver.name}`} loading="lazy" onError={()=>setError(true)}/> : <div className="portrait-fallback"><ImageOff size={25}/><strong>{driver?.acronym||'F1'}</strong></div>}
  </div>;
}
export function Favorite({id}) {const {isFavorite,toggle}=useFavorites();return <button type="button" className={`favorite-button ${isFavorite(id)?'active':''}`} onClick={e=>{e.stopPropagation();toggle(id)}} aria-label={isFavorite(id)?'Retirer des favoris':'Ajouter aux favoris'} title={isFavorite(id)?'Retirer des favoris':'Ajouter aux favoris'}><Heart size={18} fill={isFavorite(id)?'currentColor':'none'}/></button>}
export function Status({loading,error,onRetry,empty,children}) {if(loading)return <div className="message-state"><LoaderCircle className="spin"/><h3>Chargement des données...</h3></div>;if(error)return <div className="message-state"><AlertCircle size={26}/><h3>Données indisponibles</h3><p>{error}</p>{onRetry&&<button className="button outline" onClick={onRetry}><RotateCcw size={16}/> Réessayer</button>}</div>;if(empty)return <div className="message-state"><Database size={26}/><h3>Aucune donnée à afficher</h3><p>Les collections ou routes nécessaires ne sont pas encore alimentées.</p></div>;return children}
export function Eyebrow({children}){return <span className="eyebrow">{children}</span>}
export function SectionHeading({kicker,title,description,action}){return <div className="section-heading"><div><Eyebrow>{kicker}</Eyebrow><h2>{title}</h2>{description&&<p>{description}</p>}</div>{action}</div>}
export function Tile({title,value,subtitle,icon:Icon}){return <div className="metric-tile"><div className="metric-top"><span>{title}</span>{Icon&&<Icon size={18}/>}</div><strong>{value}</strong><small>{subtitle}</small></div>}
export function DriverCard({driver,onClick}){return <article className="driver-card" style={{'--driver-color':driver.color}}><div className="driver-card-top"><span className="driver-number">{driver.number==null?'—':`#${driver.number}`}</span><Favorite id={driver.id}/></div><Headshot driver={driver}/><div className="driver-card-bottom"><small>{driver.team}</small><h3>{driver.name}</h3><button className="text-link" onClick={onClick}>Voir le profil <ArrowRight size={16}/></button></div></article>}
