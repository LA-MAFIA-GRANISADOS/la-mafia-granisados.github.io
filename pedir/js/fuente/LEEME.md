# Vaso 3D

`vaso3d.src.js` es el código fuente del vaso 3D (three.js 0.187).
`../vaso3d.js` es el mismo archivo empaquetado con three.js adentro.

Para regenerarlo después de cambiar el fuente:

```
npm i three esbuild
npx esbuild vaso3d.src.js --bundle --minify --format=iife --target=es2020 --outfile=../vaso3d.js
```

Si cambias cómo se ve el vaso, sube `v1` en `lm3d:v1:` (dentro del fuente) para que los
celulares no usen las fotos guardadas de la versión anterior.
