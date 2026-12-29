import "../common.js"; import * as React from "react"; import { createRoot } from "react-dom/client"; const S={"shaine":"probe","shaine-contrast":"off"} as any;
const go=(F:any)=>{const A=()=>{const[n,s]=React.useState("保存");React.useEffect(()=>{(window as any).rerender=()=>s("更新後");},[]);return <F n={n}/>};createRoot(document.getElementById("app")!).render(<A/>)};
import {Button,Input,TextField,Card} from "@heroui/react";
go(({n}:any)=><><Button id="b" {...S}>{n}</Button><Button id="bl" isPending {...S}>読込</Button><Input id="i" defaultValue="abc" {...S}/><TextField isInvalid><Input data-t="ie" defaultValue="abc" {...S}/></TextField><Card id="c" {...S}>カード</Card></>);
