# iEduca Import

Extensió independent i no oficial per a Firefox que facilita la importació de qualificacions dels resultats d'aprenentatge (RA) a iEduca. Versió 0.1.0 beta, basada en el prototip intern 0.9. Pendent de validar els darrers ajustos i la compatibilitat amb altres centres. Desenvolupament assistit per IA.

## Ús
1. Obriu la graella d'avaluació per RA a iEduca amb el vostre compte autoritzat.
2. Cliqueu la icona de l'extensió i exporteu la plantilla CSV.
3. Editeu les notes amb Calc o un altre editor; conserveu les capçaleres `context`, `id_alumne`, `nom` i les columnes `RA_...` exportades. No reutilitzeu una plantilla d'un altre context.
4. Carregueu el CSV o enganxeu les dades amb les capçaleres. Seleccioneu els RA.
5. Si voleu modificar notes existents o esborrar-les amb cel·les buides, activeu explícitament l'opció corresponent. Per defecte ambdues estan desactivades.
6. Valideu, reviseu la previsualització i confirmeu els canvis reals. Es poden aplicar individualment o en lot.
7. Reviseu l'informe i recarregueu iEduca per verificar la persistència. Si hi ha una confirmació incerta, utilitzeu «Verificar i desbloquejar»; si no es resol, recarregueu i verifiqueu abans de repetir.

Només s'admeten notes numèriques d'1 a 10 amb fins a dos decimals, en la vista RA compatible. No s'admeten qualificacions especials. Les notes coincidents s'ometen. L'aturada voluntària espera el desament actual. No es reintenten escriptures automàticament.

## Instal·lació de desenvolupament
A Firefox obriu `about:debugging#/runtime/this-firefox`, carregueu un complement temporal i seleccioneu `extension/manifest.json`. Recarregueu iEduca. Per a la instal·lació permanent cal un paquet signat per Mozilla.

## Privacitat
Sense telemetria, dependències externes ni emmagatzematge persistent propi. L'extensió només s'executa quan l'usuari prem la icona en un domini HTTPS d'iEduca. Les escriptures utilitzen la interfície nativa; els esborraments i les confirmacions incertes es verifiquen mitjançant lectures de la mateixa pàgina autenticada. Els CSV i informes locals contenen dades personals. Consulteu [PRIVACY.md](PRIVACY.md). Cal autorització per utilitzar l'eina en el context professional.

## Construcció
No cal compilació. Empaqueteu els fitxers dins `extension/` amb `manifest.json` a l'arrel del ZIP. Opcionalment, executeu `npx web-ext lint --source-dir extension`.

## Incidències
No adjunteu CSV reals, captures amb dades personals, HTML de sessions ni credencials. Utilitzeu exemples sintètics.

Projecte no afiliat a iEduca ni a Mozilla. Llicència MIT (proposta subjecta a l'aprovació del titular abans de publicar).
