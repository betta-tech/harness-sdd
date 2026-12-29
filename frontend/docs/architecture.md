# Arquitectura — frontend

> Proyecto `frontend/` (entrada de `dev_dirs` de `harness.json`). Estructura: `docs/structure.md`.

## Stack

TBD

## Componentes

TBD

## Dependencias

TBD

## Acceso a datos

Reglas duras para todo el código de `frontend/`:

- El frontend DEBE obtener y enviar todos sus datos llamando a la API del backend.
- El frontend NO DEBE llamar a ningún otro origen para obtener o enviar datos: ni a una
  API de terceros, ni a una base de datos, ni a un servicio de almacenamiento, tampoco a
  través de un SDK o una librería. La prohibición es solo de datos: no alcanza a cargar
  recursos que no lo son (fuentes, scripts o estilos).
- Si hace falta un dato del exterior, lo obtiene el backend y el frontend se lo pide a él
  (`backend/docs/architecture.md`, «Datos del exterior»).
- El frontend DEBE llamar al backend solo por HTTPS.

Toda llamada al backend lleva el token que exige su API, salvo las excepciones de
`backend/docs/architecture.md`, «Seguridad de la API».
