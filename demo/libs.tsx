// Plain library components. The only Shaine-specific code is the shaine attribute.
import "@angular/compiler";
import "../types/react.js";
import { Component, provideZonelessChangeDetection, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatInputModule } from "@angular/material/input";
import { MatCardModule } from "@angular/material/card";
import * as React from "react";
import { createRoot } from "react-dom/client";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import { Button as AntButton, Card as AntCard, ConfigProvider, Input as AntInput } from "antd";

const shader = signal("aurora");
const round = signal(0);
const t = (s: string): string => (round(), (window as any).demoText(s));
const listeners = new Set<() => void>();
(window as any).setDemoShader = (s: string) => { shader.set(s); round.update(n => n + 1); listeners.forEach(f => f()); };

@Component({
  selector: "demo-material",
  imports: [MatButtonModule, MatInputModule, MatCardModule, ReactiveFormsModule],
  template: `
    <mat-card appearance="outlined" [attr.shaine]="shader()"><mat-card-content>{{ t('Weekend show') }}<br>{{ t('12 seats left') }}</mat-card-content></mat-card>
    <mat-form-field appearance="outline" [attr.shaine]="shader()">
      <mat-label>{{ t('Email') }}</mat-label><input matInput id="ng-mail" [formControl]="mail"><mat-error>{{ t('Check the format') }}</mat-error>
    </mat-form-field>
    <button mat-flat-button id="ng-send" [attr.shaine]="shader()" [attr.aria-busy]="busy()" (click)="send()">{{ t(busy() ? 'Sending' : 'Sign up') }}</button>`,
})
class MaterialDemo {
  t = t; shader = shader; busy = signal(false);
  mail = new FormControl("tomo@example", [Validators.required, Validators.pattern(/.+@.+\..+/)]);
  send() { this.mail.markAsTouched(); if (this.mail.valid) { this.busy.set(true); setTimeout(() => this.busy.set(false), 2600); } }
}

const useShader = () => {
  const [, redraw] = React.useReducer((n: number) => n + 1, 0);
  React.useEffect(() => { listeners.add(redraw); return () => { listeners.delete(redraw); }; }, []);
  return shader();
};
const useForm = () => {
  const [mail, setMail] = React.useState("tomo@example"), [bad, setBad] = React.useState(false), [busy, setBusy] = React.useState(false);
  const send = () => { if (!/.+@.+\..+/.test(mail)) return setBad(true); setBusy(true); setTimeout(() => setBusy(false), 2600); };
  return { mail, bad, busy, send, type: (v: string) => { setMail(v); setBad(false); } };
};

function AntDemo() {
  const s = useShader(), f = useForm();
  return <ConfigProvider theme={{ token: { colorPrimary: "#7a1f3d", colorText: "#35101f" } }}>
    <AntCard shaine={s}>{t("Weekend show")}<br />{t("12 seats left")}</AntCard>
    <div><label htmlFor="ant-mail">{t("Email")}</label>
      <AntInput id="ant-mail" size="large" value={f.mail} status={f.bad ? "error" : ""} aria-invalid={f.bad} onChange={e => f.type(e.target.value)} shaine={s} />
      {f.bad && <small>{t("Check the format")}</small>}</div>
    <AntButton type="primary" id="ant-send" shaine={s} aria-busy={f.busy} onClick={f.send}>{t(f.busy ? "Sending" : "Sign up")}</AntButton>
  </ConfigProvider>;
}

function MuiDemo() {
  const s = useShader(), { mail, bad, busy, send, type } = useForm();
  return <>
    <Card variant="outlined" shaine={s}><CardContent>{t("Weekend show")}<br />{t("12 seats left")}</CardContent></Card>
    <TextField id="mui-mail" label={t("Email")} value={mail} error={bad} helperText={bad ? t("Check the format") : " "}
      onChange={e => type(e.target.value)} shaine={s} />
    <Button id="mui-send" variant="contained" disableElevation shaine={s} aria-busy={busy} onClick={send}>{t(busy ? "Sending" : "Sign up")}</Button>
  </>;
}

const fail = (e: unknown) => console.error("demo", e);
bootstrapApplication(MaterialDemo, { providers: [provideZonelessChangeDetection()] }).catch(fail);
createRoot(document.querySelector("demo-ant")!).render(<AntDemo />);
createRoot(document.querySelector("demo-mui")!).render(<MuiDemo />);
