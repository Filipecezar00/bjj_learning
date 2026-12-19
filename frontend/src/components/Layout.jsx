export default function Layout({children}){
    return(
        <div style={{
        maxWidth:"1000px",
        margin:"0 auto",
        padding:"0 16px",
        boxSizing:"border-box",
        minHeight:"100vh"
        }}>
           <main>
            {children} 
           </main> 
        </div>
    ); 
}