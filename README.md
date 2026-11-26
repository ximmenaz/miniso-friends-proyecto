# MINISO FRIENDS

Sitio web del proyecto académico MINISO FRIENDS: licencias, blind boxes, colección, intercambio y tiendas en la Ciudad de México.

## Páginas

| Archivo | Página |
|---|---|
| `index.html` | Inicio |
| `licencias.html` | Licencias y catálogo |
| `serie.html` | Serie de blind box |
| `mi-coleccion.html` | Mi colección |
| `intercambio.html` | Intercambio |
| `tiendas.html` | Tiendas |

El sitio es HTML, CSS y JavaScript sin dependencias ni instalación. `js/dc-lite.js` dibuja cada página y maneja las interacciones. Las imágenes están en `assets/`.

## Verlo en tu computadora

Abre una terminal en esta carpeta y ejecuta:

```
python3 -m http.server 8000
```

Luego entra a http://localhost:8000 en tu navegador.

## Publicar en GitHub Pages

1. En github.com, crea un repositorio nuevo (por ejemplo `miniso-friends`), público.
2. Pulsa **Add file › Upload files** y arrastra **todo el contenido** de esta carpeta (no la carpeta en sí): los `.html`, `README.md`, `.nojekyll` y las carpetas `assets` y `js`. Pulsa **Commit changes**.
3. Ve a **Settings › Pages**. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
4. En uno o dos minutos tu sitio estará en `https://TU-USUARIO.github.io/miniso-friends/`.

Nota: `.nojekyll` es un archivo oculto. Si tu computadora no lo muestra al arrastrar, no pasa nada: el sitio funciona igual.

## Créditos y avisos

- Mapa: © Colaboradores de OpenStreetMap (https://www.openstreetmap.org/copyright).
- Proyecto académico sin fines comerciales; no es un sitio oficial de MINISO. Las marcas y personajes pertenecen a sus dueños.
- Los precios de productos son estimados; las blind boxes son de $399 MXN.
