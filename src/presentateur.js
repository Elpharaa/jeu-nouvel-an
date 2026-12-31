/* ===== LE PRÉSENTATEUR =====
   Chaque réplique va avec une humeur (voir TETES et DANSES dans plateau.js)
   REPLIQUES : {G} = personne la plus votée, {X} = joueur visé, {Y} = joueur qui devine, {N} = dernier arrivé */
const REPLIQUES = {
  vide:     ["salut",   ["BONSOIIIR ! Scannez ! SCANNEZ ! Je ne tiens plus !","Le plateau est vide mais mon cœur est PLEIN !"]],
  arrivee:  ["wow",     ["{N} est là ! {N} EST LÀ ! C'est le plus beau jour de ma vie !","{N} ! Quel selfie ! QUEL SELFIE !","Applaudissez {N} ! Plus fort ! ENCORE !","{N} entre en jeu, j'en ai des frissons !"]],
  intro:    ["fete",   ["BIENVENUE au Grand Jeu du Nouvel An ! 15 questions ! ZÉRO pitié ! Je pleure déjà de joie !"]],
  qui:      ["parle",   ["OH LÀ LÀ ! Celle-là, c'est ma PRÉFÉRÉE !","Votez ! VOTEZ ! C'est la démocratie !","Pensez à un prénom. OUI, celui-là ! Vous osez !","Cette question est INCROYABLE et je pèse mes mots !"]],
  choix:    ["parle",   ["Un choix ! Un VRAI choix ! C'est vertigineux !","Écoutez votre cœur ! Ou votre rancune ! Les deux marchent !","Vos amitiés se jouent MAINTENANT ! J'adore !"]],
  curseur:  ["parle",   ["Le CURSEUR ! Mon Dieu, le curseur ! Glissez !","On va enfin savoir pour {X} ! ENFIN !","{X}, on t'aime ! Mais on va être honnêtes !"]],
  texte:    ["parle",   ["À vos claviers ! Soyez brillants ! Soyez IDIOTS !","Écrivez pour {X} ! C'est de la LITTÉRATURE !","C'est anonyme ! ANONYME ! Vous réalisez la chance ?"]],
  foudre:   ["suspense",["Chut ! {X} écrit ! {Y} transpire ! C'est MAGNIFIQUE !","{Y} contre {X} ! Je n'ai pas dormi depuis trois jours pour ça !"]],
  vite:     ["suspense",["DIX SECONDES ! DIX ! Mes mains tremblent !","Plus vite ! PLUS VITE ! Le temps est un voleur !","Le chrono ! LE CHRONO !"]],
  pick:     ["suspense",["Regardez ces réponses ! Du GÉNIE ! {X}, choisis !","{X}, ta préférée ! La mienne, c'est TOUTES !"]],
  juge:     ["suspense",["{X} ! Le verdict ! LE VERDICT !","Silence ! {X} va parler ! Je ne respire plus !"]],
  gagne:    ["wow",     ["{G} ! {G} ! {G} ! Quel TRIOMPHE !","Et c'est {G} ! Personne n'est surpris et c'est BEAU !","{G}, le peuple a parlé ! Et le peuple est CRUEL !","{G} ! Un discours ! UN DISCOURS !"]],
  unanime:  ["rire",    ["TOUT LE MONDE a voté {G} ! TOUT LE MONDE ! C'est HISTORIQUE !"]],
  egalite:  ["wow",     ["ÉGALITÉ ! Deux fois plus de honte ! C'est NOËL !","Égalité ! Je ne sais plus qui regarder !"]],
  absent:   ["suspense",["Pas de réponse ! Le mystère est INSOUTENABLE !"]],
  rien:     ["rire",    ["Personne ? PERSONNE ? Même le silence est formidable !"]],
  lucide:   ["fete",    ["{X} se connaît PAR CŒUR ! Quelle maturité !"]],
  ecart:    ["rire",    ["{X}… il faut qu'on parle ! HAHAHA !","L'écart ! Regardez l'ÉCART, {X} !"]],
  texteFin: ["rire",    ["HAHAHA ! Encadrez cette phrase ! ENCADREZ-LA !","Qui a écrit ça ? Dénonce-toi, que je t'embrasse !"]],
  bon:      ["fete",    ["OUIII ! {Y} et {X}, c'est PLUS que de l'amitié !","TROUVÉ ! Je vais m'évanouir !"]],
  rate:     ["rire",    ["RATÉ ! {Y}, tu connais {X} depuis combien de temps ? HAHAHA !","Non ! NON ! Mais quelle tentative SUBLIME !"]],
  fin:      ["fete",    ["C'est FINI ! Vous êtes le plus beau public du MONDE ! Bonne année !"]],
};
