# Publicació de versions beta

1. Pugeu el codi font i la documentació al repositori. No substituïu un updates.json actiu per un de buit en versions futures.
2. Pugeu el ZIP de Mozilla al complement existent, canal no publicat (unlisted).
3. Descarregueu el XPI signat i anomeneu-lo `ieduca-import-0.1.2-beta.xpi`.
4. Creeu una release pública amb etiqueta `v0.1.2-beta`, marcada com a pre-release, i adjunteu-hi el XPI signat.
5. Només després de verificar que es descarrega correctament, editeu updates.json amb la versió i l’enllaç HTTPS definitiu. Per a 0.1.2:

```json
{
  "addons": {
    "{f03e3913-6b57-4611-a0a4-56209e85717d}": {
      "updates": [
        {
          "version": "0.1.2",
          "update_link": "https://github.com/manel-moles/ieduca-import/releases/download/v0.1.2-beta/ieduca-import-0.1.2-beta.xpi"
        }
      ]
    }
  }
}
```

6. Instal·leu manualment el XPI 0.1.2 i mantingueu activades les actualitzacions de Firefox. La prova real d’actualització requereix una versió signada posterior.
