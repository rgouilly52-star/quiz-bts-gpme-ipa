# Generer un IPA sans Mac chez toi

Tu ne peux pas transformer directement un fichier HTML ou ZIP en `.ipa`.

Un `.ipa` est une archive ZIP qui contient :

`Payload/NomDeLApp.app`

Mais le dossier `.app` doit contenir un executable iOS compile. C'est cette compilation qui demande macOS/Xcode. La signature 3uTools vient apres.

Ce dossier contient donc un projet Xcode pret a compiler avec GitHub Actions sur un Mac cloud.

## Etapes

1. Cree un depot GitHub vide.
2. Envoie tout le contenu de ce dossier dans le depot :
   - `QuizBTSGPME.xcodeproj`
   - `QuizBTSGPME`
   - `.github`
   - ce fichier README
3. Sur GitHub, ouvre l'onglet `Actions`.
4. Lance le workflow `Build unsigned IPA`.
5. Quand il est termine, telecharge l'artifact `Quiz_BTS_GPME_unsigned_ipa`.
6. Tu obtiens `Quiz_BTS_GPME_unsigned.ipa`.
7. Ouvre 3uTools, va dans l'outil de signature IPA, signe cet IPA avec ton compte Apple.
8. Installe l'IPA signe sur l'iPhone.

## Ce qu'il ne faut pas faire

Ne renomme pas `Quiz_BTS_GPME_PC.html` en `.ipa`.
Ne renomme pas `Quiz_BTS_GPME_iPhone_source_A_COMPILER.zip` en `.ipa`.

Ces fichiers ne contiennent pas d'executable iOS compile, donc 3uTools ne pourra pas les installer comme application.
