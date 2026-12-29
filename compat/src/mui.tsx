import "../common.js"; import * as React from "react"; import { createRoot } from "react-dom/client"; const S={"shaine":"probe","shaine-contrast":"off"} as any;
const go=(F:any)=>{const A=()=>{const[n,s]=React.useState("保存");React.useEffect(()=>{(window as any).rerender=()=>s("更新後");},[]);return <F n={n}/>};createRoot(document.getElementById("app")!).render(<A/>)};
import {Button,TextField,Card} from "@mui/material";
go(({n}:any)=><><Button id="b" variant="contained" {...S}>{n}</Button><Button id="bl" variant="contained" loading {...S}>読込</Button><TextField data-t="i" label="名" defaultValue="abc" {...S}/><TextField data-t="ie" error helperText="誤り" label="名" defaultValue="abc" {...S}/><Card data-t="c" {...S}>カード</Card></>);
