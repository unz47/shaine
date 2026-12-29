import { shaine } from "../dist/shaine.js";
// Test paint: magenta = normal, green = loading, blue = error
shaine.register(`// @name probe
vec4 surface(vec2 uv){ return vec4(uError > .5 ? vec3(0,0,1) : uLoading > .5 ? vec3(0,1,0) : vec3(1,0,1), 1.); }`);
window.shaine = shaine; shaine.start();
