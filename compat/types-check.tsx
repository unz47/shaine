import "../types/react";
import { Button, Card, TextField } from "@mui/material";
import { Button as AntButton, Input } from "antd";
import { Button as MantineButton } from "@mantine/core";
const name = "ink";
export const ok = [<button shaine={name} shaine-spread="1.4" />, <Button shaine={name} />, <Card shaine={name} />, <TextField shaine={name} />, <AntButton shaine={name} />, <Input shaine={name} />, <MantineButton shaine={name} />];
// @ts-expect-error a shader name is a string
export const bad = <button shaine={1} />;
