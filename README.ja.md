# Shaine（シャイン）

*shader + shine*

**どのUIライブラリの部品にも、属性ひとつでGLSLシェーダーを貼れるアドオンです。**

![同じシェーダーをAngular Material、Ant Design、MUIに貼った例](docs/shaine.gif)

```html
<button mat-flat-button shaine="ink">保存</button>
```

Reactなら`<Button shaine={name}>`と書けます。Chakra UI、HeroUI、Fluent UIでは`data-shaine`を使ってください。

[紹介ページ](https://unz47.github.io/shaine/) · [デモ](https://unz47.github.io/shaine/play/) · [AI向け仕様書（英語）](AI_GUIDE.md) · [English](README.md)

> 実験版（0.x）です。動作確認はChromiumのみで、SafariとFirefoxは未検証です。

```sh
npm i @unz47/shaine
```

```js
import { shaine } from "@unz47/shaine";
import shaders from "@unz47/shaine/shaders";

shaders.forEach(s => shaine.register(s)); // 50種。使った時に初めてコンパイルします
shaine.start();
```

- 色や枠が付いた面を自動で見つけます（開いたShadow DOMの中も）
- hover、focus、読み込み中、エラーなどが、どのライブラリでも同じ変数で届きます
- `// @state done [data-done="true"]`と書けば、そのアプリだけの状態も`uDone`として使えます
- `AI_GUIDE.md`を渡せば、AIが自分でシェーダーを書いて貼れます
- 文字とのコントラスト比4.5:1を目安に、色を自動で直します

対応を確認したライブラリと制限は[英語版README](README.md)にあります。
