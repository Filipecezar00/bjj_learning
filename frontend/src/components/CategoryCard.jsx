export default function CategoryCard({name,active=false,onClick}){
return(
<button type="button"
 onClick={onClick}
 aria-pressed={active}
 style={{padding:"12px 16px",borderRadius:"6px",border:active ? "2px solid #d32f2f" : "1px solid #ccc",backgroundColor:active?"#d32f2f":"transparent",color:active?"#fff":"inherit",fontWeight:active?"bold":"normal",cursor:"pointer",transition:"all 0.2s ease"}}>
 {name}
 </button>
)
}