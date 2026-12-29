import "../common.js"; import * as React from "react"; import { createRoot } from "react-dom/client"; const S={"shaine":"probe","shaine-contrast":"off"} as any;
const go=(F:any)=>{const A=()=>{const[n,s]=React.useState("保存");React.useEffect(()=>{(window as any).rerender=()=>s("更新後");},[]);return <F n={n}/>};createRoot(document.getElementById("app")!).render(<A/>)};
import {Button} from "../ui/button"; import {Input} from "../ui/input"; import {Card} from "../ui/card";
go(({n}:any)=><><Button id="b" {...S}>{n}</Button><Button id="bl" aria-busy {...S}>読込</Button><Input id="i" defaultValue="abc" {...S}/><Input id="ie" aria-invalid defaultValue="abc" {...S}/><Card id="c" {...S}>カード</Card></>);
