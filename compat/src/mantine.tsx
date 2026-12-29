import "../common.js"; import * as React from "react"; import { createRoot } from "react-dom/client"; const S={"shaine":"probe","shaine-contrast":"off"} as any;
const go=(F:any)=>{const A=()=>{const[n,s]=React.useState("保存");React.useEffect(()=>{(window as any).rerender=()=>s("更新後");},[]);return <F n={n}/>};createRoot(document.getElementById("app")!).render(<A/>)};
import "@mantine/core/styles.css"; import {Button,TextInput,Card,MantineProvider} from "@mantine/core";
go(({n}:any)=><MantineProvider><Button id="b" {...S}>{n}</Button><Button id="bl" loading {...S}>読込</Button><TextInput id="i" label="名" defaultValue="abc" {...S}/><TextInput id="ie" label="名" error="誤り" defaultValue="abc" {...S}/><Card id="c" withBorder {...S}>カード</Card></MantineProvider>);
